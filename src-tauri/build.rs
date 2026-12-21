fn main() {
    #[cfg(feature = "notifications")]
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("android") {
        let config = std::path::Path::new("gen/android/app/google-services.json");
        println!("cargo:rerun-if-changed=gen/android/app/google-services.json");
        if config.is_file() {
            println!("cargo:rustc-env=PUSH_ANDROID_CONFIGURED=true");
        }
    }
    tauri_build::build()
}
