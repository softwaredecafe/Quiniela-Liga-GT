import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { obtenerEscudo } from '../utils/equipos';
import { estaBloqueado, yaInicioPartido, puedeElegirClasificado } from '../utils/puntaje';
import { Lock, CheckCircle2, Clock } from 'lucide-react';

export default function PartidoCard({
  partido,
  llave,
  partidoIda,
  partidoVuelta,
  perfilActual,
  perfiles,
  pronosticos,
  onActualizado,
}) {
  const miPronostico = pronosticos.find(
    (p) => p.partido_id === partido.id && p.usuario_id === perfilActual.id
  );
  const pronosticoIda = pronosticos.find(
    (p) => p.partido_id === partidoIda?.id && p.usuario_id === perfilActual.id
  );

  const golesLInicial =
    miPronostico?.goles_local_pred !== undefined && miPronostico.goles_local_pred >= 0
      ? miPronostico.goles_local_pred
      : '';
  const golesVInicial =
    miPronostico?.goles_visitante_pred !== undefined && miPronostico.goles_visitante_pred >= 0
      ? miPronostico.goles_visitante_pred
      : '';

  const [golesLocal, setGolesLocal] = useState(golesLInicial);
  const [golesVisitante, setGolesVisitante] = useState(golesVInicial);
  const [clasificado, setClasificado] = useState(pronosticoIda?.clasificado_pred ?? '');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    setGolesLocal(
      miPronostico?.goles_local_pred !== undefined && miPronostico.goles_local_pred >= 0
        ? miPronostico.goles_local_pred
        : ''
    );
    setGolesVisitante(
      miPronostico?.goles_visitante_pred !== undefined && miPronostico.goles_visitante_pred >= 0
        ? miPronostico.goles_visitante_pred
        : ''
    );
    setClasificado(pronosticoIda?.clasificado_pred ?? '');
  }, [miPronostico, pronosticoIda]);

  const bloqueado = estaBloqueado(partido.fecha_hora) || partido.estado === 'finalizado';
  const mostrarPronosticosPublicos =
    yaInicioPartido(partido.fecha_hora) || partido.estado === 'finalizado';
  const habilitaClasificado = puedeElegirClasificado(partido, llave, partidoVuelta);

  const mostrarCajaClasificado =
    habilitaClasificado ||
    (partido.tipo === 'Vuelta' && Boolean(pronosticoIda?.clasificado_pred));

  const formatearFecha = (iso) => {
    if (!iso) return 'Fecha y hora por confirmar';
    return new Date(iso).toLocaleString('es-GT', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleCambioClasificado = async (nuevoClasificado) => {
    setClasificado(nuevoClasificado);
    if (!partidoIda) return;

    setGuardando(true);
    setMensaje('');

    const { error } = await supabase.from('pronosticos').upsert(
      {
        usuario_id: perfilActual.id,
        partido_id: partidoIda.id,
        goles_local_pred: pronosticoIda?.goles_local_pred ?? -1,
        goles_visitante_pred: pronosticoIda?.goles_visitante_pred ?? -1,
        clasificado_pred: nuevoClasificado || null,
      },
      { onConflict: 'usuario_id,partido_id' }
    );

    if (!error) {
      setMensaje(nuevoClasificado ? `Clasificado guardado: ${nuevoClasificado}` : 'Clasificado limpiado');
      onActualizado();
      setTimeout(() => setMensaje(''), 2500);
    }
    setGuardando(false);
  };

  const guardarPronostico = async () => {
    if (golesLocal === '' || golesVisitante === '') return;
    setGuardando(true);
    setMensaje('');

    const payload = {
      usuario_id: perfilActual.id,
      partido_id: partido.id,
      goles_local_pred: parseInt(golesLocal, 10),
      goles_visitante_pred: parseInt(golesVisitante, 10),
      clasificado_pred:
        partido.tipo === 'Ida' && clasificado
          ? clasificado
          : pronosticoIda?.clasificado_pred || null,
    };

    const { error } = await supabase
      .from('pronosticos')
      .upsert(payload, { onConflict: 'usuario_id,partido_id' });

    if (!error && clasificado && partidoIda && partido.tipo === 'Vuelta') {
      await supabase.from('pronosticos').upsert(
        {
          usuario_id: perfilActual.id,
          partido_id: partidoIda.id,
          goles_local_pred: pronosticoIda?.goles_local_pred ?? -1,
          goles_visitante_pred: pronosticoIda?.goles_visitante_pred ?? -1,
          clasificado_pred: clasificado,
        },
        { onConflict: 'usuario_id,partido_id' }
      );
    }

    if (!error) {
      setMensaje('¡Pronóstico guardado!');
      onActualizado();
      setTimeout(() => setMensaje(''), 2500);
    }
    setGuardando(false);
  };

  const tieneMarcadorGuardado =
    miPronostico && miPronostico.goles_local_pred >= 0 && miPronostico.goles_visitante_pred >= 0;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
      <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-slate-400 mb-4 pb-3 border-b border-slate-800">
        <span className="font-semibold uppercase tracking-wider text-emerald-400">
          {llave?.ronda} · Partido de {partido.tipo}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {formatearFecha(partido.fecha_hora)}
        </span>
      </div>

      <div className="grid grid-cols-3 items-center gap-2 text-center my-2">
        <div className="flex flex-col items-center">
          <img
            src={obtenerEscudo(partido.equipo_local)}
            alt={partido.equipo_local}
            onError={(e) => (e.target.src = '/images/default.png')}
            className="w-14 h-14 object-contain mb-2"
          />
          <span className="text-sm font-bold text-white leading-tight">{partido.equipo_local}</span>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              disabled={bloqueado}
              value={golesLocal}
              onChange={(e) => setGolesLocal(e.target.value)}
              className="w-12 h-12 text-center text-xl font-bold bg-slate-800 border border-slate-700 rounded-xl text-white disabled:opacity-60"
            />
            <span className="text-slate-500 font-bold">-</span>
            <input
              type="number"
              min="0"
              disabled={bloqueado}
              value={golesVisitante}
              onChange={(e) => setGolesVisitante(e.target.value)}
              className="w-12 h-12 text-center text-xl font-bold bg-slate-800 border border-slate-700 rounded-xl text-white disabled:opacity-60"
            />
          </div>

          {partido.estado === 'finalizado' && (
            <div className="mt-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold">
              Final: {partido.goles_local_oficial} - {partido.goles_visitante_oficial}
            </div>
          )}
        </div>

        <div className="flex flex-col items-center">
          <img
            src={obtenerEscudo(partido.equipo_visitante)}
            alt={partido.equipo_visitante}
            onError={(e) => (e.target.src = '/images/default.png')}
            className="w-14 h-14 object-contain mb-2"
          />
          <span className="text-sm font-bold text-white leading-tight">{partido.equipo_visitante}</span>
        </div>
      </div>

      {mostrarCajaClasificado && (
        <div className="mt-4 bg-slate-800/50 rounded-xl p-3 border border-slate-800">
          <label className="block text-xs text-slate-400 mb-1.5">
            {llave?.ronda === 'Final' ? '¿Quién queda Campeón? (+2 pts)' : '¿Quién clasifica en esta llave? (+2 pts)'}
          </label>
          {habilitaClasificado ? (
            <select
              value={clasificado}
              disabled={guardando}
              onChange={(e) => handleCambioClasificado(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="">-- Selecciona equipo --</option>
              <option value={llave.equipo_a}>{llave.equipo_a}</option>
              <option value={llave.equipo_b}>{llave.equipo_b}</option>
            </select>
          ) : (
            <p className="text-sm font-semibold text-amber-400">
              Tu elección: {pronosticoIda?.clasificado_pred || 'No elegiste'}
            </p>
          )}
        </div>
      )}

      <div className="mt-4">
        {!bloqueado ? (
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={guardarPronostico}
              disabled={guardando || golesLocal === '' || golesVisitante === ''}
              className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-40 text-slate-950 font-bold py-2 rounded-xl text-sm transition"
            >
              {guardando ? 'Guardando...' : tieneMarcadorGuardado ? 'Actualizar Pronóstico' : 'Guardar Pronóstico'}
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-1.5 text-xs text-amber-400 bg-amber-500/10 py-2 rounded-lg">
            <Lock className="w-3.5 h-3.5" />
            {mostrarPronosticosPublicos
              ? 'Pronósticos cerrados'
              : 'Cerrado · Se revelan al iniciar el partido'}
          </div>
        )}
        {mensaje && (
          <p className="text-emerald-400 text-xs text-center mt-2 flex items-center justify-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> {mensaje}
          </p>
        )}
      </div>

      {mostrarPronosticosPublicos && (
        <div className="mt-4 pt-3 border-t border-slate-800 space-y-1.5">
          <p className="text-xs font-semibold text-slate-400">Pronósticos de la jornada:</p>
          {perfiles.map((jug) => {
            const pred = pronosticos.find(
              (p) => p.partido_id === partido.id && p.usuario_id === jug.id
            );
            const predIda = pronosticos.find(
              (p) => p.partido_id === partidoIda?.id && p.usuario_id === jug.id
            );
            const conMarcador = pred && pred.goles_local_pred >= 0 && pred.goles_visitante_pred >= 0;

            return (
              <div key={jug.id} className="flex justify-between items-center text-xs bg-slate-800/40 px-3 py-1.5 rounded-lg">
                <span className="text-slate-300 font-medium">
                  {jug.nombre}{' '}
                  {predIda?.clasificado_pred &&
                  !(llave?.clasificado_hasta_vuelta && partido.tipo === 'Ida')
                    ? `(Pasa: ${predIda.clasificado_pred})`
                    : ''}
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">
                    {conMarcador ? `${pred.goles_local_pred} - ${pred.goles_visitante_pred}` : 'Sin pronóstico'}
                  </span>
                  {partido.estado === 'finalizado' && pred && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold">
                      +{pred.puntos_ganados} pts
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}