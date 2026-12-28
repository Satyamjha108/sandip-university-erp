import { useEffect, useState } from "react";
import { Login } from "./components/Login.jsx";
import { Portal } from "./components/Portal.jsx";
import { accounts } from "./data.js";

const SESSION_KEY = "sandip-erp-session";
const THEME_KEY = "satyam-theme-v1";

function loadInitialSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const base = accounts.find((a) => a.username === parsed.username);
    if (!base) return null;
    return { ...base, campus: parsed.campus || base.campus };
  } catch {
    return null;
  }
}

function getStoredThemeMode() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
    const legacy = localStorage.getItem("color-scheme");
    if (legacy === "light" || legacy === "dark") return legacy;
    return "system";
  } catch {
    return "system";
  }
}

function getSystemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function applyTheme(mode) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (mode === "light" || mode === "dark") {
    document.documentElement.dataset.theme = mode;
    if (meta) meta.setAttribute("content", mode);
  } else {
    delete document.documentElement.dataset.theme;
    if (meta) meta.setAttribute("content", "dark light");
  }
  try {
    if (mode === "system") {
      localStorage.removeItem(THEME_KEY);
      localStorage.removeItem("color-scheme");
    } else {
      localStorage.setItem(THEME_KEY, mode);
      localStorage.setItem("color-scheme", mode);
    }
  } catch {
    // ignore storage errors
  }
}

export default function App() {
  const [user, setUser] = useState(loadInitialSession);
  const [themeMode, setThemeMode] = useState(getStoredThemeMode);
  const [systemTheme, setSystemTheme] = useState(getSystemTheme);

  const resolvedTheme = themeMode === "light" || themeMode === "dark" ? themeMode : systemTheme;

  useEffect(() => {
    applyTheme(themeMode);
  }, [themeMode]);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: light)");
    if (!mq) return undefined;
    const onChange = (event) => setSystemTheme(event.matches ? "light" : "dark");
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === THEME_KEY || event.key === "color-scheme") {
        setThemeMode(getStoredThemeMode());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function handleThemeChange(mode) {
    setThemeMode(mode);
  }

  function handleToggleTheme() {
    setThemeMode(resolvedTheme === "dark" ? "light" : "dark");
  }

  function handleSignIn(account) {
    sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ username: account.username, campus: account.campus })
    );
    setUser(account);
  }

  function handleSignOut() {
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }

  if (!user) {
    return (
      <Login
        onSignIn={handleSignIn}
        resolvedTheme={resolvedTheme}
        onToggleTheme={handleToggleTheme}
      />
    );
  }

  return (
    <Portal
      user={user}
      onSignOut={handleSignOut}
      themeMode={themeMode}
      resolvedTheme={resolvedTheme}
      onThemeChange={handleThemeChange}
      onToggleTheme={handleToggleTheme}
    />
  );
}
