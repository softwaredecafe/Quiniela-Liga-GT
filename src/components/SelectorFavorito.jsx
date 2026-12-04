import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { EQUIPOS_GT } from '../utils/equipos';
import { Star } from 'lucide-react';

export default function SelectorFavorito({ perfil, onGuardado }) {
  const [seleccionado, setSeleccionado] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardarFavorito = async () => {
    if (!seleccionado) return;
    setGuardando(true);
    const { error } = await supabase
      .from('perfiles')
      .update({ equipo_favorito: seleccionado })
      .eq('id', perfil.id);

    if (!error) onGuardado();
    setGuardando(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 max-w-lg w-full text-center">
        <Star className="w-10 h-10 text-amber-400 mx-auto mb-2" />
        <h2 className="text-xl font-bold text-white">¡Bienvenido, {perfil.nombre}!</h2>
        <p className="text-slate-400 text-sm mt-1 mb-6">
          Elige tu <strong>equipo favorito</strong> para toda la fase final. Cada vez que gane su partido recibirás <strong>+1 punto extra</strong>. (No se puede cambiar después).
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {EQUIPOS_GT.map((eq) => (
            <button
              key={eq.nombre}
              onClick={() => setSeleccionado(eq.nombre)}
              className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition ${
                seleccionado === eq.nombre
                  ? 'bg-emerald-500/20 border-emerald-500 text-white'
                  : 'bg-slate-800/60 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <img
                src={eq.escudo}
                alt={eq.nombre}
                onError={(e) => (e.target.src = '/images/rojos.png')}
                className="w-12 h-12 object-contain"
              />
              <span className="text-xs font-medium">{eq.nombre}</span>
            </button>
          ))}
        </div>

        <button
          onClick={guardarFavorito}
          disabled={!seleccionado || guardando}
          className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-slate-950 font-bold py-3 rounded-xl transition"
        >
          {guardando ? 'Guardando...' : `Confirmar a ${seleccionado || 'mi equipo'}`}
        </button>
      </div>
    </div>
  );
}