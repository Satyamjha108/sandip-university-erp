import { useState } from "react";
import { Login } from "./components/Login.jsx";
import { Portal } from "./components/Portal.jsx";
import { accounts } from "./data.js";

const SESSION_KEY = "sandip-erp-session";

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

export default function App() {
  const [user, setUser] = useState(loadInitialSession);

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

  if (!user) return <Login onSignIn={handleSignIn} />;
  return <Portal user={user} onSignOut={handleSignOut} />;
}
