//! Native HID bridge for the EVO75 Studio desktop app.
//!
//! The VIA frontend normally talks to keyboards through WebHID.  WebView2 does
//! not expose WebHID reliably, so the desktop build uses this small `hidapi`
//! based bridge instead.  The JS side (`src/shims/tauri-hid.ts`) presents the
//! same surface the VIA shim already expects: enumerate devices, open a path,
//! send a 32 byte report, receive input reports and close.

use hidapi::HidApi;
use serde::Serialize;
use std::collections::HashMap;
use std::ffi::CString;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{mpsc, Arc, Mutex};
use std::thread;
use std::time::Duration;
use tauri::{AppHandle, Emitter, State};

const READ_TIMEOUT_MS: i32 = 2;
const OPEN_TIMEOUT: Duration = Duration::from_secs(5);
const WRITE_TIMEOUT: Duration = Duration::from_secs(3);

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct HidInfo {
    pub path: String,
    pub vendor_id: u16,
    pub product_id: u16,
    pub product_name: Option<String>,
    pub manufacturer: Option<String>,
    pub serial_number: Option<String>,
    pub usage_page: u16,
    pub usage: u16,
    pub interface_number: i32,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct HidInputEvent {
    path: String,
    data: Vec<u8>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
struct HidErrorEvent {
    path: String,
    error: String,
}

struct WriteRequest {
    data: Vec<u8>,
    ack: mpsc::Sender<Result<(), String>>,
}

struct DeviceHandle {
    tx: mpsc::Sender<WriteRequest>,
    stop: Arc<AtomicBool>,
}

pub struct HidState {
    devices: Mutex<HashMap<String, DeviceHandle>>,
}

impl HidState {
    pub fn new() -> Self {
        Self {
            devices: Mutex::new(HashMap::new()),
        }
    }

    fn lock_devices(&self) -> Result<std::sync::MutexGuard<'_, HashMap<String, DeviceHandle>>, String> {
        self.devices
            .lock()
            .map_err(|_| "HID state lock poisoned".to_string())
    }
}

/// Enumerate every HID device visible to the OS.  The JS shim filters for the
/// VIA raw-HID collection (usage page 0xff60 / usage 0x61) just like WebHID did.
#[tauri::command]
pub fn hid_list() -> Result<Vec<HidInfo>, String> {
    let api = HidApi::new().map_err(|e| format!("hidapi init failed: {e}"))?;
    let mut result = Vec::new();
    for info in api.device_list() {
        result.push(HidInfo {
            path: info.path().to_string_lossy().into_owned(),
            vendor_id: info.vendor_id(),
            product_id: info.product_id(),
            product_name: info.product_string().map(|s| s.to_string()),
            manufacturer: info.manufacturer_string().map(|s| s.to_string()),
            serial_number: info.serial_number().map(|s| s.to_string()),
            usage_page: info.usage_page(),
            usage: info.usage(),
            interface_number: info.interface_number(),
        });
    }
    Ok(result)
}

/// Open a device path on a dedicated reader thread.  The command only returns
/// after the OS open succeeded, so the JS side can immediately write to it.
#[tauri::command]
pub fn hid_open(
    path: String,
    app: AppHandle,
    state: State<'_, HidState>,
) -> Result<(), String> {
    {
        let devices = state.lock_devices()?;
        if devices.contains_key(&path) {
            return Ok(());
        }
    }

    let c_path = CString::new(path.clone()).map_err(|_| "Device path contains a NUL byte".to_string())?;
    let (ready_tx, ready_rx) = mpsc::channel::<Result<(), String>>();
    let (write_tx, write_rx) = mpsc::channel::<WriteRequest>();
    let stop = Arc::new(AtomicBool::new(false));
    let stop_thread = stop.clone();
    let event_path = path.clone();

    thread::Builder::new()
        .name(format!("hid-reader-{}", event_path))
        .spawn(move || {
            let api = match HidApi::new() {
                Ok(api) => api,
                Err(err) => {
                    let _ = ready_tx.send(Err(format!("hidapi init failed: {err}")));
                    return;
                }
            };
            let device = match api.open_path(&c_path) {
                Ok(device) => device,
                Err(err) => {
                    let _ = ready_tx.send(Err(format!("open failed: {err}")));
                    return;
                }
            };
            if ready_tx.send(Ok(())).is_err() {
                return;
            }

            let mut buf = [0u8; 1024];
            loop {
                if stop_thread.load(Ordering::SeqCst) {
                    break;
                }

                let mut write_failed = false;
                while let Ok(request) = write_rx.try_recv() {
                    let result = device
                        .write(&request.data)
                        .map(|_| ())
                        .map_err(|e| e.to_string());
                    let failed = result.is_err();
                    let _ = request.ack.send(result);
                    if failed {
                        write_failed = true;
                        break;
                    }
                }
                if write_failed {
                    let _ = app.emit(
                        "hid-error",
                        HidErrorEvent {
                            path: event_path.clone(),
                            error: "write failed".to_string(),
                        },
                    );
                    break;
                }

                match device.read_timeout(&mut buf, READ_TIMEOUT_MS) {
                    Ok(0) => {}
                    Ok(n) => {
                        // hidapi on Windows may include the report ID (0x00) in
                        // the returned buffer.  WebHID reports do not, and VIA
                        // compares the response byte-for-byte, so strip a leading
                        // zero when it is clearly a report ID.
                        let data = if n == 33 && buf[0] == 0 {
                            buf[1..n].to_vec()
                        } else if n > 32 && buf[0] == 0 {
                            buf[1..n].to_vec()
                        } else {
                            buf[..n].to_vec()
                        };
                        let _ = app.emit(
                            "hid-input",
                            HidInputEvent {
                                path: event_path.clone(),
                                data,
                            },
                        );
                    }
                    Err(err) => {
                        let _ = app.emit(
                            "hid-error",
                            HidErrorEvent {
                                path: event_path.clone(),
                                error: err.to_string(),
                            },
                        );
                        break;
                    }
                }
            }
        })
        .map_err(|e| format!("failed to start HID reader thread: {e}"))?;

    match ready_rx.recv_timeout(OPEN_TIMEOUT) {
        Ok(Ok(())) => {}
        Ok(Err(err)) => return Err(err),
        Err(_) => return Err("Timed out while opening the HID device".to_string()),
    }

    state
        .lock_devices()?
        .insert(path, DeviceHandle { tx: write_tx, stop });
    Ok(())
}

/// Queue a report for the reader thread and wait until hidapi accepted it.
#[tauri::command]
pub fn hid_write(path: String, data: Vec<u8>, state: State<'_, HidState>) -> Result<(), String> {
    let tx = {
        let devices = state.lock_devices()?;
        devices
            .get(&path)
            .ok_or_else(|| "Device is not open".to_string())?
            .tx
            .clone()
    };

    let mut report = Vec::with_capacity(data.len() + 1);
    report.push(0u8); // hidapi expects the report ID as the first byte.
    report.extend_from_slice(&data);

    let (ack_tx, ack_rx) = mpsc::channel();
    tx.send(WriteRequest {
        data: report,
        ack: ack_tx,
    })
    .map_err(|_| "Device reader thread is gone".to_string())?;

    match ack_rx.recv_timeout(WRITE_TIMEOUT) {
        Ok(result) => result,
        Err(_) => Err("Timed out while writing to the HID device".to_string()),
    }
}

/// Close a device.  The reader thread observes `stop` and drops the hidapi
/// handle, which releases the OS handle.
#[tauri::command]
pub fn hid_close(path: String, state: State<'_, HidState>) -> Result<(), String> {
    let handle = state.lock_devices()?.remove(&path);
    if let Some(handle) = handle {
        handle.stop.store(true, Ordering::SeqCst);
    }
    Ok(())
}

/// WebHID's `forget()` only drops the user grant.  In the desktop bridge there
/// is no grant, so the equivalent is closing the handle.
#[tauri::command]
pub fn hid_forget(path: String, state: State<'_, HidState>) -> Result<(), String> {
    hid_close(path, state)
}

impl Drop for HidState {
    fn drop(&mut self) {
        if let Ok(devices) = self.devices.lock() {
            for handle in devices.values() {
                handle.stop.store(true, Ordering::SeqCst);
            }
        }
    }
}
