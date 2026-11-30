"use client";

import React, { createContext, useContext, useEffect, useState, useMemo } from "react";

type Theme = "light" | "dark" | "system";

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  resolvedTheme: "light" | "dark";
}

const ThemeContext = createContext<ThemeContextType>({
  theme: "system",
  setTheme: () => {},
  resolvedTheme: "dark",
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("dark");

  useEffect(() => {
    const saved = localStorage.getItem("codevista_theme") as Theme | null;
    const initialTheme: Theme = saved && ["light", "dark", "system"].includes(saved) ? saved : "system";
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const updateClass = (currentTheme: Theme) => {
      const isDark = currentTheme === "system" ? mediaQuery.matches : currentTheme === "dark";
      setResolvedTheme(isDark ? "dark" : "light");
      if (isDark) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    };

    updateClass(initialTheme);

    const timer = setTimeout(() => {
      setThemeState(initialTheme);
    }, 0);

    const handleSystemChange = () => {
      const current = (localStorage.getItem("codevista_theme") as Theme) || "system";
      if (current === "system") {
        updateClass("system");
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    return () => {
      clearTimeout(timer);
      mediaQuery.removeEventListener("change", handleSystemChange);
    };
  }, []);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem("codevista_theme", newTheme);
    } catch {
      // ignore
    }

    const isDark =
      newTheme === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
        : newTheme === "dark";

    setResolvedTheme(isDark ? "dark" : "light");
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const contextValue = useMemo(
    () => ({ theme, setTheme, resolvedTheme }),
    [theme, resolvedTheme]
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
