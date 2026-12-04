import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { obtenerEscudo } from './utils/equipos';
import Login from './components/Login';
import SelectorFavorito from './components/SelectorFavorito';
import PartidoCard from './components/PartidoCard';
import PanelAdmin from './components/PanelAdmin';
import { Trophy, LogOut, ShieldCheck, Calendar } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [perfiles, setPerfiles] = useState([]);
  const [llaves, setLlaves] = useState([]);
  const [partidos, setPartidos] = useState([]);
  const [pronosticos, setPronosticos] = useState([]);
  const [vista, setVista] = useState('quiniela'); 
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) cargarDatos(session.user.id);
      else setCargando(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) cargarDatos(session.user.id);
      else {
        setPerfil(null);
        setCargando(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const cargarDatos = async (userId) => {
    setCargando(true);
    const [resPerfiles, resLlaves, resPartidos, resPronosticos] = await Promise.all([
      supabase.from('perfiles').select('*').order('puntos_totales', { ascending: false }),
      supabase.from('llaves').select('*').order('id', { ascending: true }),
      supabase.from('partidos').select('*').order('id', { ascending: true }),
      supabase.from('pronosticos').select('*'),
    ]);

    const listaPerfiles = resPerfiles.data || [];
    setPerfiles(listaPerfiles);
    setPerfil(listaPerfiles.find((p) => p.id === userId) || null);
    setLlaves(resLlaves.data || []);
    setPartidos(resPartidos.data || []);
    setPronosticos(resPronosticos.data || []);
    setCargando(false);
  };

  if (cargando) {
    return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">Cargando quiniela...</div>;
  }

  if (!session) return <Login />;
  if (perfil && !perfil.equipo_favorito) {
    return <SelectorFavorito perfil={perfil} onGuardado={() => cargarDatos(session.user.id)} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-12">
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/logo.png"
              alt="Liga GT"
              className="w-8 h-8 object-contain"
            />
            <div>
              <h1 className="font-bold text-white leading-none">Quiniela Liga GT</h1>
              <span className="text-xs text-slate-400">Hola, {perfil?.nombre}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {perfil?.es_admin && (
              <button
                onClick={() => setVista(vista === 'quiniela' ? 'admin' : 'quiniela')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition ${
                  vista === 'admin'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-800 text-amber-400 hover:bg-slate-700'
                }`}
              >
                {vista === 'admin' ? (
                  <img src="/images/partido.png" alt="" className="w-4 h-4 object-contain" />
                ) : (
                  <img src="/images/balon.png" alt="" className="w-4 h-4 object-contain" />
                )}
                {vista === 'admin' ? 'Ver Partidos' : 'Panel Admin'}
              </button>
            )}
            <button
              onClick={() => supabase.auth.signOut()}
              className="p-2 text-slate-400 hover:text-white rounded-lg bg-slate-800/60"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-6 space-y-6">
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">
            Tabla General · Apertura 2026
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {perfiles.map((jug, idx) => (
              <div
                key={jug.id}
                className={`flex items-center justify-between p-3.5 rounded-xl border ${
                  idx === 0
                    ? 'bg-emerald-500/10 border-emerald-500/40'
                    : 'bg-slate-800/50 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg font-black text-slate-500">#{idx + 1}</span>
                  <img
                    src={obtenerEscudo(jug.equipo_favorito)}
                    alt={jug.equipo_favorito}
                    onError={(e) => (e.target.src = '/images/default.png')}
                    className="w-9 h-9 object-contain"
                  />
                  <div>
                    <p className="font-bold text-white text-sm">{jug.nombre}</p>
                    <p className="text-xs text-slate-400">Fav: {jug.equipo_favorito || 'Sin elegir'}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-emerald-400">{jug.puntos_totales}</span>
                  <span className="text-xs text-slate-400 block">pts</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {vista === 'admin' && perfil?.es_admin ? (
          <PanelAdmin
            llaves={llaves}
            partidos={partidos}
            perfiles={perfiles}
            pronosticos={pronosticos}
            onActualizado={() => cargarDatos(session.user.id)}
          />
        ) : (
          <section className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
              Partidos de la Fase Final
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {partidos.map((partido) => {
                const llave = llaves.find((l) => l.id === partido.llave_id);
                const partidoIda = partidos.find((p) => p.llave_id === partido.llave_id && p.tipo === 'Ida');
                const partidoVuelta = partidos.find((p) => p.llave_id === partido.llave_id && p.tipo === 'Vuelta');
                return (
                  <PartidoCard
                    key={partido.id}
                    partido={partido}
                    llave={llave}
                    partidoIda={partidoIda}
                    partidoVuelta={partidoVuelta}
                    perfilActual={perfil}
                    perfiles={perfiles}
                    pronosticos={pronosticos}
                    onActualizado={() => cargarDatos(session.user.id)}
                  />
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}