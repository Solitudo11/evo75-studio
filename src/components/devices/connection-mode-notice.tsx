import {useEffect, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {useAppSelector} from 'src/store/hooks';
import {
  getConnectedDevices,
  getSelectedDevicePath,
} from 'src/store/devicesSlice';
import {MessageDialog} from 'src/components/inputs/message-dialog';
import {isTauri, tauriHidList} from 'src/shims/tauri-hid';

const EVO75_VENDOR_ID = 0x36b0;
const EVO75_24G_PRODUCT_ID = 0x3002;
const POLL_INTERVAL_MS = 2000;

// Temporary visual-check switch; must stay false in shipped builds.
const FORCE_PREVIEW = false;

/**
 * Desktop-only guard: the 2.4 GHz receiver exposes a raw-HID interface, but it
 * does not answer the VIA protocol. Explain that before the user waits on a
 * device that can be detected but cannot be configured.
 */
export const ConnectionModeNotice = () => {
  const {t} = useTranslation();
  const selectedDevicePath = useAppSelector(getSelectedDevicePath);
  const connectedDevices = useAppSelector(getConnectedDevices);
  const [has24GReceiver, setHas24GReceiver] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!isTauri()) return;
    let cancelled = false;

    const check = async () => {
      try {
        const devices = await tauriHidList();
        if (cancelled) return;
        const found = devices.some(
          (device) =>
            device.vendorId === EVO75_VENDOR_ID &&
            device.productId === EVO75_24G_PRODUCT_ID,
        );
        setHas24GReceiver(found);
        if (!found) setDismissed(false);
      } catch {
        if (!cancelled) setHas24GReceiver(false);
      }
    };

    check();
    const timer = window.setInterval(check, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  const hasConfigurableDevice =
    Boolean(selectedDevicePath) || Object.keys(connectedDevices).length > 0;

  if (
    !isTauri() ||
    (!has24GReceiver && !FORCE_PREVIEW) ||
    (hasConfigurableDevice && !FORCE_PREVIEW) ||
    dismissed
  ) {
    return null;
  }

  return (
    <MessageDialog
      isOpen
      confirmLabel="Got it"
      onConfirm={() => setDismissed(true)}
    >
      {t(
        '2.4G connection only supports normal typing. Remapping, macros, lighting and profiles require a USB cable.',
      )}
    </MessageDialog>
  );
};
