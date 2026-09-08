import { useState, useEffect } from "react";
import { appStore } from "../lib/store";

type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await appStore.get<Theme>("theme");
        if (savedTheme === "light" || savedTheme === "dark") {
          setThemeState(savedTheme);
        }
      } catch (error) {
        console.error("Failed to load theme:", error);
      }
    };
    void loadTheme();
  }, []);

  const setTheme = async (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      await appStore.set("theme", newTheme);
      await appStore.save();
    } catch (error) {
      console.error("Failed to save theme:", error);
    }
  };

  const toggleTheme = async () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    await setTheme(newTheme);
  };

  return { theme, setTheme, toggleTheme };
}
