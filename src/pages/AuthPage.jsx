import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../utils/errors.js";
import "./AuthPage.css";

export default function AuthPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={location.state?.from || "/profile"} replace />;

  const isLogin = mode === "login";
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const switchMode = (next) => { setMode(next); setError(null); };

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.username, form.email, form.password);
      navigate(location.state?.from || "/games", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <section className="auth">
      <div className="auth__card">
        <h1>{isLogin ? "С возвращением!" : "Создать аккаунт"}</h1>
        <p className="muted">{isLogin ? "Войдите, чтобы вести свои коллекции игр." : "Регистрация займёт полминуты."}</p>

        <div className="auth__tabs" role="tablist">
          <button role="tab" aria-selected={isLogin} className={isLogin ? "is-active" : ""} onClick={() => switchMode("login")}>Вход</button>
          <button role="tab" aria-selected={!isLogin} className={!isLogin ? "is-active" : ""} onClick={() => switchMode("register")}>Регистрация</button>
        </div>

        <form onSubmit={submit} className="form">
          {!isLogin && (
            <label>Имя пользователя
              <input value={form.username} onChange={set("username")} maxLength={30} required autoComplete="username" />
            </label>
          )}
          <label>Email
            <input type="email" value={form.email} onChange={set("email")} required autoComplete="email" />
          </label>
          <label>Пароль
            <input type="password" value={form.password} onChange={set("password")} minLength={isLogin ? undefined : 6} required
              autoComplete={isLogin ? "current-password" : "new-password"} />
            {!isLogin && <small className="muted">От 6 символов</small>}
          </label>

          {error && <div className="form-error" role="alert">{error}</div>}

          <button className="btn btn--primary btn--block" disabled={busy}>
            {busy ? "Подождите…" : isLogin ? "Войти" : "Зарегистрироваться"}
          </button>
        </form>
      </div>
    </section>
  );
}
