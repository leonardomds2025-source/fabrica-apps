// Fábrica de Apps — casca Windows (Tauri v2): abre o painel HTML numa janela própria.
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o app");
}
