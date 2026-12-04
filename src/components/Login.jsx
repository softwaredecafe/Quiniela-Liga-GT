import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Trophy } from 'lucide-react';

const USUARIOS_CORREO = {
  alexander: 'alexanderguzman1936@gmail.com',
  paola: '202102313paolaraguay@gmail.com',
};

export default function Login() {
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    const usuarioGuardado = localStorage.getItem('quiniela_usuario');
    const passGuardada = localStorage.getItem('quiniela_pass');
    if (usuarioGuardado) setUsuario(usuarioGuardado);
    if (passGuardada) setPassword(passGuardada);
    if (usuarioGuardado || passGuardada) setRecordar(true);
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');

    const entradaLimpia = usuario.trim().toLowerCase();
    const emailFinal = USUARIOS_CORREO[entradaLimpia] || entradaLimpia;

    const { error } = await supabase.auth.signInWithPassword({
      email: emailFinal,
      password,
    });

    if (error) {
      setError('Usuario o contraseña incorrectos');
    } else {
      if (recordar) {
        localStorage.setItem('quiniela_usuario', usuario.trim());
        localStorage.setItem('quiniela_pass', password);
      } else {
        localStorage.removeItem('quiniela_usuario');
        localStorage.removeItem('quiniela_pass');
      }
    }
    setCargando(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 w-full max-w-md shadow-xl">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-emerald-500/10 p-3 rounded-full mb-3">
            <img src="/images/logo.png" alt="Liga GT" className="w-10 h-10 object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-white">Quiniela Liga GT</h1>
          <p className="text-slate-400 text-sm">Fase Final · Apertura 2026</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm text-slate-300 mb-1">
              Nombre de usuario
            </label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              required
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
              placeholder="Ej. Alexander o Paola"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm text-slate-300 mb-1">
              Contraseña
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-emerald-500"
              placeholder="••••••••"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={recordar}
                onChange={(e) => setRecordar(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-emerald-500 focus:ring-emerald-500"
              />
              Recordar credenciales en este dispositivo
            </label>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-2.5 rounded-lg transition"
          >
            {cargando ? 'Entrando...' : 'Iniciar Sesión'}
          </button>
        </form>
      </div>
    </div>
  );
}