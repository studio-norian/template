mod product;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_opener::init());
    #[cfg(feature = "sqlite")]
    let builder = builder.plugin(tauri_plugin_sql::Builder::default().build());
    product::configure(builder)
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
