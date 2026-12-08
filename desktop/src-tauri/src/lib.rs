use futures_util::StreamExt;
use serde::Deserialize;
use serde_json::{json, Value};
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager, State};

#[derive(Default)]
struct EventState(Mutex<Option<tauri::async_runtime::JoinHandle<()>>>);

#[derive(Deserialize)]
struct ServiceFile {
    password: String,
}

fn base_url() -> String {
    std::env::var("OPENCODE_URL").unwrap_or_else(|_| "http://127.0.0.1:28894".to_string())
}

fn service_path() -> Result<PathBuf, String> {
    let home = dirs::home_dir().ok_or("Cannot find home directory")?;
    Ok(home.join(".config").join("opencode").join("service.json"))
}

fn read_password() -> Result<String, String> {
    let path = service_path()?;
    let text = std::fs::read_to_string(&path)
        .map_err(|_| format!("No OpenCode service registration at {}", path.display()))?;
    let service: ServiceFile = serde_json::from_str(&text).map_err(|e| format!("Invalid service.json: {e}"))?;
    Ok(service.password)
}

fn lab_dir_path() -> PathBuf {
    std::env::temp_dir().join("opencode-api-lab")
}

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(30))
        .build()
        .map_err(|e| e.to_string())
}

#[tauri::command]
fn lab_dir() -> Result<String, String> {
    let path = lab_dir_path();
    std::fs::create_dir_all(&path).map_err(|e| e.to_string())?;
    Ok(path.to_string_lossy().to_string())
}

#[tauri::command]
async fn service_info() -> Result<Value, String> {
    let base = base_url();
    let password = read_password()?;
    let response = client()?
        .get(format!("{base}/api/info"))
        .basic_auth("opencode", Some(password))
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !response.status().is_success() {
        return Err(format!("GET /api/info -> {}", response.status()));
    }
    let body: Value = response.json().await.map_err(|e| e.to_string())?;
    Ok(json!({
        "ok": true,
        "version": body.get("version").cloned().unwrap_or(Value::Null),
        "baseUrl": base,
        "labDir": lab_dir_path().to_string_lossy(),
        "docs": "bundled"
    }))
}

#[tauri::command]
async fn oc_request(
    method: String,
    path: String,
    body: Option<Value>,
    authenticated: Option<bool>,
) -> Result<Value, String> {
    if !path.starts_with("/api/") {
        return Err("Only /api/* routes are proxied".to_string());
    }
    let base = base_url();
    let password = read_password()?;
    let verb = method
        .parse::<reqwest::Method>()
        .map_err(|e| format!("Invalid method: {e}"))?;
    let mut request = client()?.request(verb, format!("{base}{path}"));
    if authenticated.unwrap_or(true) {
        request = request.basic_auth("opencode", Some(password));
    }
    if let Some(value) = body {
        request = request.json(&value);
    }
    let response = request.send().await.map_err(|e| e.to_string())?;
    let status = response.status().as_u16();
    let content_type = response
        .headers()
        .get(reqwest::header::CONTENT_TYPE)
        .and_then(|v| v.to_str().ok())
        .map(|v| v.to_string());
    let text = response.text().await.map_err(|e| e.to_string())?;
    Ok(json!({ "status": status, "text": text, "contentType": content_type }))
}

fn default_progress() -> Value {
    json!({ "completed": [], "manual": [], "runs": [], "steps": {} })
}

#[tauri::command]
fn progress_read(app: AppHandle) -> Result<Value, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let file = dir.join("progress.json");
    let Ok(text) = std::fs::read_to_string(&file) else {
        return Ok(default_progress());
    };
    Ok(match serde_json::from_str::<Value>(&text) {
        Ok(value) if value.is_object() => value,
        _ => default_progress(),
    })
}

#[tauri::command]
fn progress_write(app: AppHandle, value: Value) -> Result<(), String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    std::fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    let text = serde_json::to_string_pretty(&value).map_err(|e| e.to_string())?;
    let file = dir.join("progress.json");
    let tmp = dir.join("progress.json.tmp");
    std::fs::write(&tmp, text).map_err(|e| e.to_string())?;
    std::fs::rename(&tmp, &file).map_err(|e| e.to_string())
}

#[tauri::command]
async fn start_events(
    app: AppHandle,
    state: State<'_, EventState>,
    types: Vec<String>,
) -> Result<(), String> {
    let base = base_url();
    let password = read_password()?;
    let mut url = format!("{base}/api/event");
    if !types.is_empty() {
        let query = types
            .iter()
            .map(|t| format!("types={}", urlencoding(t)))
            .collect::<Vec<_>>()
            .join("&");
        url = format!("{url}?{query}");
    }
    if let Some(previous) = state.0.lock().map_err(|e| e.to_string())?.take() {
        previous.abort();
    }
    let handle = tauri::async_runtime::spawn(async move {
        let Ok(http) = client() else { return };
        let response = match http
            .get(url)
            .basic_auth("opencode", Some(password))
            .header(reqwest::header::ACCEPT, "text/event-stream")
            .send()
            .await
        {
            Ok(response) => response,
            Err(_) => return,
        };
        if !response.status().is_success() {
            return;
        }
        let mut stream = response.bytes_stream();
        let mut buffer = String::new();
        while let Some(chunk) = stream.next().await {
            let Ok(bytes) = chunk else { break };
            buffer.push_str(&String::from_utf8_lossy(&bytes));
            while let Some(index) = buffer.find("\n\n") {
                let frame = buffer[..index].to_string();
                buffer = buffer[index + 2..].to_string();
                let data = frame
                    .lines()
                    .filter_map(|line| line.strip_prefix("data: "))
                    .collect::<Vec<_>>()
                    .join("\n");
                if data.is_empty() {
                    continue;
                }
                if let Ok(value) = serde_json::from_str::<Value>(&data) {
                    let _ = app.emit("oc-event", value);
                }
            }
        }
    });
    *state.0.lock().map_err(|e| e.to_string())? = Some(handle);
    Ok(())
}

#[tauri::command]
fn stop_events(state: State<'_, EventState>) -> Result<(), String> {
    if let Some(handle) = state.0.lock().map_err(|e| e.to_string())?.take() {
        handle.abort();
    }
    Ok(())
}

fn urlencoding(value: &str) -> String {
    let mut out = String::new();
    for byte in value.bytes() {
        match byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => out.push(byte as char),
            b' ' => out.push('+'),
            other => out.push_str(&format!("%{other:02X}")),
        }
    }
    out
}

#[tauri::command]
fn app_version() -> String {
    env!("CARGO_PKG_VERSION").to_string()
}

#[tauri::command]
async fn check_update(current: String) -> Result<Option<Value>, String> {
    let repo = option_env!("OPENCODE_LAB_UPDATE_REPO").unwrap_or("");
    if repo.trim().is_empty() {
        return Ok(None);
    }
    let response = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(15))
        .build()
        .map_err(|e| e.to_string())?
        .get(format!("https://api.github.com/repos/{repo}/releases/latest"))
        .header(reqwest::header::USER_AGENT, "opencode-learning-lab")
        .send()
        .await
        .map_err(|e| e.to_string())?;
    if !response.status().is_success() {
        return Err(format!("GitHub releases -> {}", response.status()));
    }
    let release: Value = response.json().await.map_err(|e| e.to_string())?;
    let tag = release.get("tag_name").and_then(|v| v.as_str()).unwrap_or("").trim_start_matches('v');
    if tag.is_empty() || !version_is_newer(&current, tag) {
        return Ok(None);
    }
    Ok(Some(json!({
        "version": tag,
        "url": release.get("html_url").cloned().unwrap_or(Value::Null),
        "notes": release.get("body").cloned().unwrap_or(Value::Null)
    })))
}

fn version_is_newer(current: &str, candidate: &str) -> bool {
    let parse = |value: &str| value.split('.').take(3).map(|part| part.parse::<u64>().unwrap_or(0)).collect::<Vec<_>>();
    let current = parse(current);
    let candidate = parse(candidate);
    for index in 0..3 {
        let a = *current.get(index).unwrap_or(&0);
        let b = *candidate.get(index).unwrap_or(&0);
        if b > a { return true; }
        if b < a { return false; }
    }
    false
}

pub fn run() {
    tauri::Builder::default()
        .manage(EventState::default())
        .invoke_handler(tauri::generate_handler![
            lab_dir,
            service_info,
            oc_request,
            progress_read,
            progress_write,
            start_events,
            stop_events,
            app_version,
            check_update
        ])
        .run(tauri::generate_context!())
        .expect("error while running OpenCode Learning Lab");
}
