import { useState } from 'react';

const initialRegister = { name: '', email: '', password: '' };
const initialLogin = { email: '', password: '' };

export default function AuthCard({ mode, onSubmit, loading, error, onToggleMode }) {
  const [registerForm, setRegisterForm] = useState(initialRegister);
  const [loginForm, setLoginForm] = useState(initialLogin);

  const isLogin = mode === 'login';
  const form = isLogin ? loginForm : registerForm;
  const setForm = isLogin ? setLoginForm : setRegisterForm;

  return (
    <div className="w-full max-w-md rounded-[32px] border border-white/70 bg-white/75 p-8 shadow-soft backdrop-blur-xl">
      <div className="mb-6 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-candy/80">CoquetteChat</p>
        <h1 className="mt-3 text-3xl font-bold text-ink">Tu chat interno, delicado y pro ✨</h1>
        <p className="mt-2 text-sm text-ink/70">Mensajes, grupos, archivos y fotos en una app de escritorio.</p>
      </div>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit(form);
        }}
      >
        {!isLogin && (
          <input
            className="input"
            placeholder="Nombre"
            value={registerForm.name}
            onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
          />
        )}

        <input
          className="input"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          className="input"
          type="password"
          placeholder="Contraseña"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {error && <div className="rounded-2xl bg-rose-100 px-4 py-3 text-sm text-rose-700">{error}</div>}

        <button className="btn btn-primary w-full" disabled={loading}>
          {loading ? 'Cargando...' : isLogin ? 'Iniciar sesión' : 'Crear cuenta'}
        </button>
      </form>

      <button className="mt-4 w-full text-sm font-medium text-plum" onClick={onToggleMode}>
        {isLogin ? '¿No tenés cuenta? Registrate' : '¿Ya tenés cuenta? Ingresá'}
      </button>
    </div>
  );
}
