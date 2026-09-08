// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::Mutex;

use tauri::{
    AppHandle, Manager, State,
    tray::{MouseButton, MouseButtonState, TrayIconEvent},
};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut};

struct AppState {
    hotkey: Mutex<Option<Shortcut>>,
}

#[tauri::command]
fn register_hotkey(
    app: AppHandle,
    state: State<'_, AppState>,
    shortcut: String,
) -> Result<(), String> {
    if let Ok(guard) = state.hotkey.lock() {
        if let Some(old_shortcut) = guard.as_ref() {
            let _ = app.global_shortcut().unregister(old_shortcut.clone());
        }
    }

    let new_shortcut: Shortcut = shortcut
        .parse()
        .map_err(|e| format!("Atalho inválido: {e}"))?;

    let app_clone = app.clone();
    app.global_shortcut()
        .on_shortcut(new_shortcut.clone(), move |_, _, _| {
            if let Some(window) = app_clone.get_webview_window("main") {
                if window.is_visible().unwrap_or(false) {
                    let _ = window.hide();
                } else {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
        })
        .map_err(|_| {
            format!("Atalho já está em uso por outro aplicativo: {shortcut}")
        })?;

    if let Ok(mut guard) = state.hotkey.lock() {
        *guard = Some(new_shortcut);
    }

    Ok(())
}

#[tauri::command]
fn copy_image_to_clipboard(url: String) -> Result<(), String> {
    let response = reqwest::blocking::get(&url)
        .map_err(|e| format!("Failed to download image: {e}"))?;

    let bytes = response
        .bytes()
        .map_err(|e| format!("Failed to read image: {e}"))?;

    let temp_dir = std::env::temp_dir();
    let temp_file = temp_dir.join(format!(
        "dex_temp_{}.jpg",
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_secs()
    ));

    std::fs::write(&temp_file, &bytes)
        .map_err(|e| format!("Failed to write temp file: {e}"))?;

    #[cfg(target_os = "windows")]
    {
        use std::process::Command;
        let script = format!(
            r#"Add-Type -AssemblyName System.Windows.Forms; Add-Type -AssemblyName System.Drawing; [System.Windows.Forms.Clipboard]::SetImage([System.Drawing.Image]::FromFile('{}'))"#,
            temp_file.to_string_lossy().replace('\\', "\\\\")
        );
        Command::new("powershell")
            .args(["-Command", &script])
            .output()
            .map_err(|e| format!("Failed to copy to clipboard: {e}"))?;

        std::thread::spawn(move || {
            std::thread::sleep(std::time::Duration::from_secs(2));
            let _ = std::fs::remove_file(temp_file);
        });

        Ok(())
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = temp_file;
        Err("Clipboard copy not implemented for this platform".to_string())
    }
}

#[tauri::command]
fn save_file_bytes(path: String, contents: Vec<u8>) -> Result<(), String> {
    std::fs::write(&path, contents).map_err(|e| format!("Failed to save file: {e}"))
}

fn toggle_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            let _ = window.show();
            let _ = window.set_focus();
        }
    }
}

fn main() {
    tauri::Builder::default()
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
            copy_image_to_clipboard,
            save_file_bytes
        ])
        .on_tray_icon_event(|app, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                toggle_main_window(app);
            }
        })
        .build(tauri::generate_context!())
        .expect("error while running tauri application")
        .run(|_app_handle, event| {
            if let tauri::RunEvent::ExitRequested { api, .. } = event {
                api.prevent_exit();
            }
        });
}
