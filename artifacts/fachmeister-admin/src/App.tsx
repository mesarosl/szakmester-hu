import { useState, useEffect } from "react";
import { api, tokenStore } from "./lib/api";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";

export interface UserInfo {
  role: "admin" | "moderator";
  name: string;
  permissions: string[];
}

export default function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo>({ role: "admin", name: "Főadmin", permissions: ["all"] });

  useEffect(() => {
    if (tokenStore.get()) {
      api.me()
        .then((me) => {
          setUserInfo({
            role: (me.role ?? "admin") as "admin" | "moderator",
            name: me.name ?? "Főadmin",
            permissions: me.permissions ?? ["all"],
          });
          setAuthed(true);
        })
        .catch(() => { tokenStore.clear(); setAuthed(false); });
    } else {
      api.me()
        .then((me) => {
          setUserInfo({
            role: (me.role ?? "admin") as "admin" | "moderator",
            name: me.name ?? "Főadmin",
            permissions: me.permissions ?? ["all"],
          });
          setAuthed(true);
        })
        .catch(() => setAuthed(false));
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
    return (
      <LoginPage
        onLogin={(role, name, permissions) => {
          setUserInfo({ role, name, permissions });
          setAuthed(true);
        }}
      />
    );
  }

  return <Dashboard userInfo={userInfo} onLogout={() => { setAuthed(false); tokenStore.clear(); }} />;
}
