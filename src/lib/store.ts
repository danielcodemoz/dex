import { LazyStore } from "@tauri-apps/plugin-store";

/** Single persisted store (Tauri 2 plugin-store; do not use `new Store()`). */
export const appStore = new LazyStore("settings.json");
