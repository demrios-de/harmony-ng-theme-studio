use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct HubApiResponse {
    ok: bool,
    status: u16,
    body_text: String,
}

#[tauri::command]
async fn fetch_hub_api(url: String, token: Option<String>) -> Result<HubApiResponse, String> {
    let client = reqwest::Client::new();
    let mut req = client.get(&url);

    if let Some(t) = token {
        let trimmed = t.trim();
        if !trimmed.is_empty() {
            req = req.header("Authorization", format!("Bearer {}", trimmed));
        }
    }

    let res = req.send().await.map_err(|e| e.to_string())?;
    let status = res.status().as_u16();
    let ok = res.status().is_success();
    let body_text = res.text().await.map_err(|e| e.to_string())?;

    Ok(HubApiResponse {
        ok,
        status,
        body_text,
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .invoke_handler(tauri::generate_handler![fetch_hub_api])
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