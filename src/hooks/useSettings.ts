import { useState, useEffect } from "react";
import { appStore } from "../lib/store";
import { Settings } from "../types";

const defaultSettings: Settings = {
  hotkey: "Ctrl+Alt+Space",
  theme: "dark",
  enabledProviders: {
    openverse: true,
    wikimedia: true,
    pixabay: true,
    pexels: true,
    unsplash: true,
    google: true,
  },
};

export function useSettings() {
  const [settings, setSettingsState] = useState<Settings>(defaultSettings);

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const saved = await appStore.get<Settings>("settings");
        if (saved) {
          setSettingsState({
            ...defaultSettings,
            ...saved,
            enabledProviders: {
              ...defaultSettings.enabledProviders,
              ...(saved.enabledProviders || {}),
            },
          });
        }
      } catch (error) {
        console.error("Failed to load settings:", error);
      }
    };
    void loadSettings();
  }, []);

  const updateSettings = async (updates: Partial<Settings>) => {
    const newSettings = { ...settings, ...updates };
    setSettingsState(newSettings);
    try {
      await appStore.set("settings", newSettings);
      await appStore.save();
    } catch (error) {
      console.error("Failed to save settings:", error);
    }
  };

  return { settings, updateSettings };
}
