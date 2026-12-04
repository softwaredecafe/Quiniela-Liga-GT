import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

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
      setCargando(false);
    } else {
      if (recordar) {
        localStorage.setItem('quiniela_usuario', usuario.trim());
        localStorage.setItem('quiniela_pass', password);
      } else {
        localStorage.removeItem('quiniela_usuario');
        localStorage.removeItem('quiniela_pass');
      }
    }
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
            className={`btn-quiniela ${cargando ? 'is-active' : ''}`}
          >
            <span className="btn-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="33" viewBox="0 0 60 60" height="33">
                <g fillRule="evenodd" fill="none">
                  <path fill="#020617" d="m30 60c16.5685433 0 30-13.4314567 30-30s-13.4314567-30-30-30-30 13.4314567-30 30 13.4314567 30 30 30z"></path>
                  <path fill="#34d399" d="m41.0521385 18.4366943c-1.2089539-1.3744928-2.9316-2.2502302-4.838077-2.2819633-3.6604615-.0609279-6.6284077 3.0321924-6.6284077 6.908385 0 .5501252.0586385 1.0865774.1717154 1.6015572-5.5087846-.3573206-10.3929-3.2259026-13.6619538-7.5499514-.5705539 1.0361399-.8975077 2.2471609-.8975077 3.5444286 0 2.455838 1.1701846 4.6353768 2.9487231 5.922267-1.0865077-.0479675-2.1085616-.3768796-3.0021923-.9164654-.0006462.029493-.0006462.0589929-.0006462.0890105 0 3.4295872 2.2848 6.3067451 5.3170385 6.9769758-.556177.1575997-1.1417539.240078-1.7462308.2360697-.4271077-.0028322-.8424231-.0501962-1.2470769-.13524.8433923 2.8126097 3.2911846 4.8649983 6.1917692 4.93286-2.2684846 1.8830683-5.1264231 3.0045653-8.232 2.998159-.5350154-.0011037-1.0626-.035675-1.5811385-.1021874 2.933377 2.0127143 6.4174385 3.1845715 10.1606077 3.1855535 12.1917923.0031987 18.8589693-10.6066422 18.8589693-19.8093844 0-.3019324-.0066231-.6022496-.0192231-.9011167 1.2950538-.9649855 2.4187154-2.1748628 3.3073385-3.556433-1.1886.5357972-2.4662077.8916496-3.8068154 1.0409189 1.3683923-.8421727 2.419523-2.1900418 2.9143154-3.8063795-1.2808385.7767339-2.6993077 1.3337545-4.2092077 1.6229359z"></path>
                </g>
              </svg>
            </span>
            <span className="btn-front-text">Iniciar Sesión</span>
            <span className="btn-back-text">Entrando...</span>
          </button>
        </form>
      </div>
    </div>
  );
}