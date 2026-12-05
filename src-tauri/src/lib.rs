mod hid;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .manage(hid::HidState::new())
    .invoke_handler(tauri::generate_handler![
      hid::hid_list,
      hid::hid_open,
      hid::hid_write,
      hid::hid_close,
      hid::hid_forget
    ])
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while building tauri application");
}
