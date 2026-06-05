import { useState, useEffect } from "react";
import { api, tokenStore } from "./lib/api";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";

export default function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    // Ha van localStorage-ban token, próbáljuk meg (Bearer auth)
    if (tokenStore.get()) {
      api.me()
        .then(() => setAuthed(true))
        .catch(() => { tokenStore.clear(); setAuthed(false); });
    } else {
      setAuthed(false);
    }
  }, []);

  if (authed === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!authed) {
    return <LoginPage onLogin={() => setAuthed(true)} />;
  }

  return <Dashboard onLogout={() => setAuthed(false)} />;
}
