#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use serde::Serialize;
use std::{env, fs, path::PathBuf, process::Command};
use sysinfo::System;

#[derive(Serialize)]
struct Instance { id: String, name: String, version: String, loader: String, ram_mb: Option<u32> }

// Datos propios de CachoCraft: no toca ningún otro launcher.
fn data_dir() -> Result<PathBuf, String> {
    let base = env::var("APPDATA").map_err(|_| "No se encontró APPDATA".to_string())?;
    Ok(PathBuf::from(base).join("CachoCraft").join("motor"))
}

fn instances_dir() -> Result<PathBuf, String> {
    Ok(data_dir()?.join("instances"))
}

// El motor (Prism Launcher) viaja en la carpeta "prism" junto a CachoCraft.exe.
fn engine() -> Result<Command, String> {
    let exe = env::current_exe().map_err(|e| e.to_string())?;
    let prism = exe.with_file_name("prism").join("prismlauncher.exe");
    if !prism.is_file() {
        return Err("Falta la carpeta del motor. Reinstalá CachoCraft.".into());
    }
    let mut command = Command::new(prism);
    command.arg("--dir").arg(data_dir()?);
    Ok(command)
}

// Solo acepta nombres de carpetas que existen dentro de instances.
fn instance_path(id: &str) -> Result<PathBuf, String> {
    for entry in fs::read_dir(instances_dir()?).map_err(|e| e.to_string())?.flatten() {
        if entry.file_name().to_string_lossy() == id { return Ok(entry.path()); }
    }
    Err("La instancia ya no existe".into())
}

fn read_instance(dir: PathBuf) -> Option<Instance> {
    let cfg = fs::read_to_string(dir.join("instance.cfg")).ok()?;
    let get = |key: &str| cfg.lines().find_map(|l| l.strip_prefix(key)?.strip_prefix('=')).map(|v| v.trim().to_string());
    let id = dir.file_name()?.to_string_lossy().into_owned();
    let (mut version, mut loader) = (String::from("?"), String::from("Vanilla"));
    let pack: serde_json::Value = fs::read_to_string(dir.join("mmc-pack.json")).ok()
        .and_then(|t| serde_json::from_str(&t).ok()).unwrap_or_default();
    for c in pack["components"].as_array().into_iter().flatten() {
        match c["uid"].as_str().unwrap_or("") {
            "net.minecraft" => version = c["version"].as_str().unwrap_or("?").into(),
            "net.fabricmc.fabric-loader" => loader = "Fabric".into(),
            "net.minecraftforge" => loader = "Forge".into(),
            "net.neoforged" => loader = "NeoForge".into(),
            "org.quiltmc.quilt-loader" => loader = "Quilt".into(),
            _ => {}
        }
    }
    Some(Instance {
        name: get("name").unwrap_or_else(|| id.clone()),
        ram_mb: get("MaxMemAlloc").and_then(|v| v.parse().ok()),
        id, version, loader,
    })
}

#[tauri::command]
fn list_instances() -> Result<Vec<Instance>, String> {
    let entries = fs::read_dir(instances_dir()?)
        .map_err(|_| "Todavía no hay instancias. Usá Instalar modpacks.".to_string())?;
    let mut list: Vec<Instance> = entries.flatten().filter_map(|e| read_instance(e.path())).collect();
    list.sort_by_key(|i| i.name.to_lowercase());
    Ok(list)
}

#[tauri::command]
fn launch(id: String) -> Result<(), String> {
    instance_path(&id)?;
    engine()?.arg("--launch").arg(&id).spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[tauri::command]
fn open_prism() -> Result<(), String> {
    engine()?.spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[tauri::command]
fn open_folder(id: String) -> Result<(), String> {
    Command::new("explorer").arg(instance_path(&id)?).spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[derive(Serialize)]
struct SystemInfo {
    os: String,
    cpu: String,
    threads: usize,
    ram_total_mb: u64,
    ram_available_mb: u64,
}

// Lectura local, bajo demanda: sin procesos en segundo plano ni red.
#[tauri::command]
fn system_info() -> SystemInfo {
    let mut sys = System::new();
    sys.refresh_memory();
    sys.refresh_cpu_all();
    SystemInfo {
        os: System::long_os_version().unwrap_or_default(),
        cpu: sys.cpus().first().map(|c| c.brand().trim().to_string()).unwrap_or_default(),
        threads: sys.cpus().len(),
        ram_total_mb: sys.total_memory() / 1_048_576,
        ram_available_mb: sys.available_memory() / 1_048_576,
    }
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![system_info, list_instances, launch, open_prism, open_folder])
        .run(tauri::generate_context!())
        .expect("No se pudo iniciar CachoCraft");
}
