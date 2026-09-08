// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{
    AppHandle, Manager, State, WebviewUrl, WebviewWindowBuilder,
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};
use std::sync::Mutex;

struct AppState {
    hotkey: Mutex<Option<Shortcut>>,
}

#[tauri::command]
async fn register_hotkey(
    app: AppHandle,
    state: State<'_, AppState>,
    shortcut: String,
) -> Result<(), String> {
    // Unregister previous hotkey if exists
    if let Ok(guard) = state.hotkey.lock() {
        if let Some(old_shortcut) = guard.as_ref() {
            let _ = app.global_shortcut().unregister(old_shortcut.clone());
        }
    }

    // Parse and register new hotkey
    let new_shortcut: Shortcut = shortcut.parse().map_err(|e| format!("Invalid shortcut: {}", e))?;
    
    // Try to register
    let app_clone = app.clone();
    match app.global_shortcut().on_shortcut(new_shortcut.clone(), move |_app, _shortcut, _event| {
        // Toggle window visibility
        if let Some(window) = app_clone.get_webview_window("main") {
            if window.is_visible().unwrap_or(false) {
                let _ = window.hide();
            } else {
                let _ = window.show();
                let _ = window.set_focus();
            }
        }
    }) {
        Ok(_) => {
            // Store the successfully registered shortcut
            if let Ok(mut guard) = state.hotkey.lock() {
                *guard = Some(new_shortcut);
            }
            Ok(())
        }
        Err(e) => Err(format!("Atalho já está em uso por outro aplicativo: {}", shortcut))
    }
}

#[tauri::command]
async fn copy_image_to_clipboard(url: String) -> Result<(), String> {
    // Download image
    let response = reqwest::blocking::get(&url)
        .map_err(|e| format!("Failed to download image: {}", e))?;
    
    let bytes = response.bytes()
        .map_err(|e| format!("Failed to read image: {}", e))?;

    // Save to temp file
    let temp_dir = std::env::temp_dir();
    let temp_file = temp_dir.join(format!("dex_temp_{}.jpg", std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap()
        .as_secs()));
    
    std::fs::write(&temp_file, bytes)
        .map_err(|e| format!("Failed to write temp file: {}", e))?;

    // Copy to clipboard using system command
    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        let script = format!(
            r#"Add-Type -Assembly System.Windows.Forms; [System.Windows.Forms.Clipboard]::SetImage([System.Drawing.Image]::FromFile('{}'))"#,
            temp_file.to_string_lossy().replace("\\", "\\\\")
        );
        Command::new("powershell")
            .args(&["-Command", &script])
            .output()
            .map_err(|e| format!("Failed to copy to clipboard: {}", e))?;
    }

    #[cfg(not(target_os = "windows"))]
    {
        return Err("Clipboard copy not implemented for this platform".to_string());
    }

    // Clean up temp file after a delay
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_secs(2));
        let _ = std::fs::remove_file(temp_file);
    });

    Ok(())
}

fn main() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .manage(AppState {
            hotkey: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![
            register_hotkey,
            copy_image_to_clipboard
        ])
        .setup(|app| {
            // Create tray icon
            let tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Dex")
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            if window.is_visible().unwrap_or(false) {
                                let _ = window.hide();
                            } else {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while running tauri application");

    app.run(|_app_handle, event| {
        if let tauri::RunEvent::ExitRequested { api, .. } = event {
            // Keep app running in system tray
            api.prevent_exit();
        }
    });
}
