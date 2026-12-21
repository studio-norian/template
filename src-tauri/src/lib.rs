mod product;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let builder = tauri::Builder::default()
        .plugin(tauri_plugin_log::Builder::new().build())
        .plugin(tauri_plugin_opener::init());
    #[cfg(feature = "notifications")]
    let builder = builder.plugin(tauri_plugin_notifications::init()).plugin(
        tauri::plugin::Builder::<tauri::Wry>::new("push-platform")
            .js_init_script(format!(
                "window.__PUSH_PLATFORM__ = '{}'; window.__PUSH_ANDROID_CONFIGURED__ = {};",
                std::env::consts::OS,
                option_env!("PUSH_ANDROID_CONFIGURED").is_some()
            ))
            .build(),
    );
    #[cfg(feature = "sqlite")]
    let builder = builder.plugin(tauri_plugin_sql::Builder::default().build());
    product::configure(builder)
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
