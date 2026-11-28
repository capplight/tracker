"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="app" style={{ justifyContent: "center" }}>
      <div className="top">
        <div className="date">Трекер сотрудников</div>
        <div className="h"><h1>Вход</h1></div>
      </div>
      <form action={action} className="body" style={{ flex: "none", paddingBottom: 40 }}>
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div className="field">
            <label htmlFor="user">Логин</label>
            <input id="user" name="user" autoComplete="username" autoCapitalize="none" required />
          </div>
          <div className="field">
            <label htmlFor="password">Пароль</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required />
          </div>
          {error && <div className="error" role="alert">{error}</div>}
          <button className="btn primary" disabled={pending}>{pending ? "Входим…" : "Войти"}</button>
        </div>
      </form>
    </main>
  );
}
