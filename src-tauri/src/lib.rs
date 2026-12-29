use std::{collections::HashMap, sync::Mutex, time::Duration};

use arboard::{Clipboard, ImageData};
use serde_json::Value;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager, State, WindowEvent,
};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, Shortcut, ShortcutState};

const USER_AGENT: &str = "Dex/1.0 (https://github.com/danielcodemoz/dex; desktop launcher)";

pub struct AppState {
    hotkey: Mutex<Option<Shortcut>>,
}

fn toggle_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            let _ = window.unminimize();
            let _ = window.show();
            let _ = window.set_focus();
        }
    }
}

fn normalize_shortcut(shortcut: &str) -> String {
    shortcut
        .replace("Ctrl", "Control")
        .replace("ctrl", "Control")
}

#[tauri::command]
fn register_hotkey(app: AppHandle, state: State<'_, AppState>, shortcut: String) -> Result<(), String> {
    if let Ok(guard) = state.hotkey.lock() {
        if let Some(old_shortcut) = guard.as_ref() {
            let _ = app.global_shortcut().unregister(old_shortcut.clone());
        }
    }

    let parsed: Shortcut = normalize_shortcut(&shortcut)
        .parse()
        .map_err(|e| format!("Atalho inválido: {e}"))?;

    let app_clone = app.clone();
    app.global_shortcut()
        .on_shortcut(parsed.clone(), move |_, _, event| {
            if event.state == ShortcutState::Pressed {
                toggle_main_window(&app_clone);
            }
        })
        .map_err(|_| format!("Atalho já está em uso por outro aplicativo: {shortcut}"))?;

    if let Ok(mut guard) = state.hotkey.lock() {
        *guard = Some(parsed);
    }

    Ok(())
}

fn http_client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .user_agent(USER_AGENT)
        .timeout(Duration::from_secs(25))
        .build()
        .map_err(|e| format!("Falha ao criar cliente HTTP: {e}"))
}

#[tauri::command]
async fn http_json(
    url: String,
    method: String,
    headers: HashMap<String, String>,
    body: Option<Value>,
) -> Result<Value, String> {
    let client = http_client()?;
    let mut request = if method.eq_ignore_ascii_case("POST") {
        client.post(&url)
    } else {
        client.get(&url)
    };

    request = request.header("Accept", "application/json");
    for (key, value) in headers {
        request = request.header(key, value);
    }
    if let Some(payload) = body {
        request = request.json(&payload);
    }

    let response = request
        .send()
        .await
        .map_err(|e| format!("Pedido falhou: {e}"))?;
    let status = response.status();
    let text = response
        .text()
        .await
        .map_err(|e| format!("Resposta inválida: {e}"))?;

    let parsed: Value = if text.trim().is_empty() {
        Value::Null
    } else {
        serde_json::from_str(&text).unwrap_or(Value::String(text.clone()))
    };

    if !status.is_success() {
        return Err(format!("HTTP {status}: {}", text.chars().take(220).collect::<String>()));
    }

    Ok(parsed)
}

#[tauri::command]
async fn http_bytes(url: String) -> Result<Vec<u8>, String> {
    let client = http_client()?;
    let response = client
        .get(&url)
        .send()
        .await
        .map_err(|e| format!("Falha ao descarregar: {e}"))?;
    if !response.status().is_success() {
        return Err(format!("Falha ao descarregar ({})", response.status()));
    }
    let bytes = response
        .bytes()
        .await
        .map_err(|e| format!("Falha ao ler bytes: {e}"))?;
    Ok(bytes.to_vec())
}

#[tauri::command]
async fn copy_image_to_clipboard(url: String) -> Result<(), String> {
    let bytes = http_bytes(url).await?;
    let image = image::load_from_memory(&bytes).map_err(|e| format!("Imagem inválida: {e}"))?;
    let rgba = image.to_rgba8();
    let (width, height) = rgba.dimensions();

    let mut clipboard = Clipboard::new().map_err(|e| format!("Clipboard indisponível: {e}"))?;
    clipboard
        .set_image(ImageData {
            width: width as usize,
            height: height as usize,
            bytes: rgba.into_raw().into(),
        })
        .map_err(|e| format!("Falha ao copiar imagem: {e}"))?;
    Ok(())
}

#[tauri::command]
fn copy_text(text: String) -> Result<(), String> {
    let mut clipboard = Clipboard::new().map_err(|e| format!("Clipboard indisponível: {e}"))?;
    clipboard
        .set_text(text)
        .map_err(|e| format!("Falha ao copiar texto: {e}"))
}

#[tauri::command]
fn read_clipboard_text() -> Result<String, String> {
    let mut clipboard = Clipboard::new().map_err(|e| format!("Clipboard indisponível: {e}"))?;
    clipboard
        .get_text()
        .map_err(|e| format!("Falha ao ler clipboard: {e}"))
}

pub fn run() {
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
            http_json,
            http_bytes,
            copy_image_to_clipboard,
            copy_text,
            read_clipboard_text
        ])
        .setup(|app| {
            let show = MenuItem::with_id(app, "show", "Mostrar Dex", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Sair", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &quit])?;

            let _tray = TrayIconBuilder::new()
                .icon(app.default_window_icon().unwrap().clone())
                .tooltip("Dex")
                .menu(&menu)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => toggle_main_window(app),
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_main_window(tray.app_handle());
                    }
                })
                .build(app)?;

            if let Some(window) = app.get_webview_window("main") {
                let window_clone = window.clone();
                window.on_window_event(move |event| {
                    if let WindowEvent::CloseRequested { api, .. } = event {
                        api.prevent_close();
                        let _ = window_clone.hide();
                    }
                });
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
