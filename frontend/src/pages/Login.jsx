import { useState } from "react";
import { Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { apiPost } from "../api";
import Button from "../components/ui/Button";
import { Notice } from "../components/UI";

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await apiPost("/auth/login", form);
      onLogin(user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <div className="login-brand-icon">
            <img
              src="/engrane_logo-64.png"
              alt="GEARDGOLD"
              className="login-brand-icon-image"
              width="64"
              height="64"
            />
          </div>
          <strong>
            GEARD<span>GOLD</span>
          </strong>
        </div>

        <div className="login-heading">
          <p>ADMINISTRACIÓN</p>
          <h1 id="login-title">Bienvenido</h1>
          <span>Inicia sesión para acceder a tu panel.</span>
        </div>

        <Notice onClose={() => setError("")}>{error}</Notice>

        <form className="login-form" onSubmit={submit}>
          <label className="login-field">
            <span>Usuario</span>
            <div className="login-control">
              <UserRound size={18} aria-hidden="true" />
              <input
                name="username"
                type="text"
                autoComplete="username"
                required
                autoFocus
                value={form.username}
                onChange={(event) =>
                  setForm({ ...form, username: event.target.value })
                }
                placeholder="Tu usuario"
              />
            </div>
          </label>

          <label className="login-field">
            <span>Contraseña</span>
            <div className="login-control">
              <LockKeyhole size={18} aria-hidden="true" />
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={form.password}
                onChange={(event) =>
                  setForm({ ...form, password: event.target.value })
                }
                placeholder="Tu contraseña"
              />
              <button
                type="button"
                className="login-password-toggle"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>

          <Button type="submit" className="login-submit" disabled={loading}>
            {loading ? "Iniciando sesión..." : "Iniciar sesión"}
          </Button>
        </form>

        <p className="login-footer">Acceso restringido al personal autorizado.</p>
      </section>
    </main>
  );
}
