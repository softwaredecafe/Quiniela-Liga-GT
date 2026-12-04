import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { EQUIPOS_GT } from '../utils/equipos';
import { calcularPuntosPartido } from '../utils/puntaje';
import { PlusCircle, Save, Calculator } from 'lucide-react';

export default function PanelAdmin({ llaves, partidos, perfiles, pronosticos, onActualizado }) {
  const [ronda, setRonda] = useState('Semifinal');
  const [equipoA, setEquipoA] = useState('Municipal');
  const [equipoB, setEquipoB] = useState('Xelajú MC');
  const [creando, setCreando] = useState(false);

  const [ediciones, setEdiciones] = useState({});
  const [clasificadosOficiales, setClasificadosOficiales] = useState({});

  const crearLlave = async (e) => {
    e.preventDefault();
    if (equipoA === equipoB) return alert('Los equipos deben ser distintos');
    setCreando(true);

    const { data: nuevaLlave, error } = await supabase
      .from('llaves')
      .insert({ ronda, equipo_a: equipoA, equipo_b: equipoB, clasificado_hasta_vuelta: false })
      .select()
      .single();

    if (!error && nuevaLlave) {
      await supabase.from('partidos').insert([
        { llave_id: nuevaLlave.id, tipo: 'Ida', equipo_local: equipoB, equipo_visitante: equipoA },
        { llave_id: nuevaLlave.id, tipo: 'Vuelta', equipo_local: equipoA, equipo_visitante: equipoB },
      ]);
      onActualizado();
    }
    setCreando(false);
  };

  const handleCambioPartido = (id, campo, valor) => {
    setEdiciones((prev) => ({
      ...prev,
      [id]: { ...prev[id], [campo]: valor },
    }));
  };

  const guardarFechaHora = async (partido) => {
    const nuevaFecha = ediciones[partido.id]?.fecha_hora;
    if (!nuevaFecha) return;
    const isoGuat = `${nuevaFecha}:00-06:00`;
    await supabase.from('partidos').update({ fecha_hora: isoGuat }).eq('id', partido.id);
    alert('Fecha y hora actualizadas');
    onActualizado();
  };

  const finalizarYCalcularPuntos = async (partido) => {
    const edit = ediciones[partido.id] || {};
    const realLocal = edit.goles_local !== undefined ? parseInt(edit.goles_local, 10) : partido.goles_local_oficial;
    const realVisitante = edit.goles_visitante !== undefined ? parseInt(edit.goles_visitante, 10) : partido.goles_visitante_oficial;

    if (realLocal === null || realLocal === undefined || isNaN(realLocal) || isNaN(realVisitante)) {
      return alert('Ingresa ambos marcadores oficiales');
    }

    const llave = llaves.find((l) => l.id === partido.llave_id);
    const clasificadoOficial = clasificadosOficiales[llave.id] || llave.clasificado_oficial;

    if (partido.tipo === 'Vuelta' && !clasificadoOficial) {
      return alert('Selecciona qué equipo clasificó en esta llave antes de finalizar la Vuelta');
    }

    if (partido.tipo === 'Vuelta' && clasificadoOficial) {
      await supabase.from('llaves').update({ clasificado_oficial: clasificadoOficial }).eq('id', llave.id);
    }

    await supabase
      .from('partidos')
      .update({
        goles_local_oficial: realLocal,
        goles_visitante_oficial: realVisitante,
        estado: 'finalizado',
      })
      .eq('id', partido.id);

    const partidoIda = partidos.find((p) => p.llave_id === llave.id && p.tipo === 'Ida');

    for (const jugador of perfiles) {
      const pred = pronosticos.find((p) => p.partido_id === partido.id && p.usuario_id === jugador.id);
      const predIda = pronosticos.find((p) => p.partido_id === partidoIda?.id && p.usuario_id === jugador.id);

      if (pred) {
        const pts = calcularPuntosPartido({
          predLocal: pred.goles_local_pred,
          predVisitante: pred.goles_visitante_pred,
          realLocal,
          realVisitante,
          equipoLocal: partido.equipo_local,
          equipoVisitante: partido.equipo_visitante,
          equipoFavorito: jugador.equipo_favorito,
          esVuelta: partido.tipo === 'Vuelta',
          clasificadoPred: predIda?.clasificado_pred,
          clasificadoOficial,
        });

        await supabase.from('pronosticos').update({ puntos_ganados: pts }).eq('id', pred.id);
      }
    }

    const { data: todosPronosticos } = await supabase.from('pronosticos').select('*');
    for (const jugador of perfiles) {
      const total = (todosPronosticos || [])
        .filter((p) => p.usuario_id === jugador.id)
        .reduce((acc, item) => acc + (item.puntos_ganados || 0), 0);

      await supabase.from('perfiles').update({ puntos_totales: total }).eq('id', jugador.id);
    }

    alert('¡Resultado guardado y puntos calculados automáticamente!');
    onActualizado();
  };

  return (
    <div className="space-y-8">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-4">
          <PlusCircle className="w-5 h-5 text-emerald-400" /> Crear Nueva Llave (Semifinal / Final)
        </h3>
        <form onSubmit={crearLlave} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <select
            value={ronda}
            onChange={(e) => setRonda(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            <option value="Semifinal">Semifinal</option>
            <option value="Final">Final</option>
          </select>
          <select
            value={equipoA}
            onChange={(e) => setEquipoA(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            {EQUIPOS_GT.map((e) => (
              <option key={e.nombre} value={e.nombre}>{e.nombre} (Cierra Local)</option>
            ))}
          </select>
          <select
            value={equipoB}
            onChange={(e) => setEquipoB(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm"
          >
            {EQUIPOS_GT.map((e) => (
              <option key={e.nombre} value={e.nombre}>{e.nombre} (Abre Local)</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={creando}
            className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-lg py-2 text-sm"
          >
            {creando ? 'Creando...' : 'Crear Ida y Vuelta'}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-white">Gestionar Fechas y Resultados Oficiales</h3>
        {partidos.map((p) => {
          const llave = llaves.find((l) => l.id === p.llave_id);
          return (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex justify-between text-xs text-slate-400">
                <span className="text-emerald-400 font-bold">{llave?.ronda} · {p.tipo}</span>
                <span>Estado: {p.estado.toUpperCase()}</span>
              </div>
              <p className="font-bold text-white">{p.equipo_local} vs {p.equipo_visitante}</p>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="datetime-local"
                  onChange={(e) => handleCambioPartido(p.id, 'fecha_hora', e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                />
                <button
                  onClick={() => guardarFechaHora(p)}
                  className="bg-slate-700 hover:bg-slate-600 text-white px-3 py-1.5 rounded-lg text-xs flex items-center gap-1"
                >
                  <Save className="w-3.5 h-3.5" /> Actualizar Horario
                </button>
              </div>

              <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center gap-3">
                <input
                  type="number"
                  placeholder="Local"
                  defaultValue={p.goles_local_oficial ?? ''}
                  onChange={(e) => handleCambioPartido(p.id, 'goles_local', e.target.value)}
                  className="w-20 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-white"
                />
                <span className="text-slate-400">-</span>
                <input
                  type="number"
                  placeholder="Visita"
                  defaultValue={p.goles_visitante_oficial ?? ''}
                  onChange={(e) => handleCambioPartido(p.id, 'goles_visitante', e.target.value)}
                  className="w-20 bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-sm text-white"
                />

                {p.tipo === 'Vuelta' && (
                  <select
                    defaultValue={llave?.clasificado_oficial || ''}
                    onChange={(e) =>
                      setClasificadosOficiales((prev) => ({ ...prev, [llave.id]: e.target.value }))
                    }
                    className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
                  >
                    <option value="">-- Clasificado Oficial --</option>
                    <option value={llave?.equipo_a}>{llave?.equipo_a}</option>
                    <option value={llave?.equipo_b}>{llave?.equipo_b}</option>
                  </select>
                )}

                <button
                  onClick={() => finalizarYCalcularPuntos(p)}
                  className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-4 py-1.5 rounded-lg text-xs flex items-center gap-1.5"
                >
                  <Calculator className="w-3.5 h-3.5" /> Guardar Resultado y Sumar Puntos
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}