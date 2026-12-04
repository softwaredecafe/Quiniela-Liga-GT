export function estaBloqueado(fechaHoraStr) {
  if (!fechaHoraStr) return false;
  const fechaPartido = new Date(fechaHoraStr).getTime();
  const limite = fechaPartido - 15 * 60 * 1000;
  return Date.now() >= limite;
}

export function yaInicioPartido(fechaHoraStr) {
  if (!fechaHoraStr) return false;
  const fechaPartido = new Date(fechaHoraStr).getTime();
  return Date.now() >= fechaPartido;
}

export function puedeElegirClasificado(partido, llave, partidoVuelta) {
  if (!llave) return false;
  if (llave.clasificado_hasta_vuelta) {
    if (partido.tipo !== 'Vuelta') return false;
    return partidoVuelta ? !estaBloqueado(partidoVuelta.fecha_hora) : true;
  }
  return partido.tipo === 'Ida' && !estaBloqueado(partido.fecha_hora);
}

export function calcularPuntosPartido({
  predLocal,
  predVisitante,
  realLocal,
  realVisitante,
  equipoLocal,
  equipoVisitante,
  equipoFavorito,
  esVuelta,
  clasificadoPred,
  clasificadoOficial,
}) {
  let puntos = 0;

  // 1. Puntos por marcador 
  if (predLocal >= 0 && predVisitante >= 0) {
    const signoPred = Math.sign(predLocal - predVisitante);
    const signoReal = Math.sign(realLocal - realVisitante);

    if (predLocal === realLocal && predVisitante === realVisitante) {
      // Marcador exacto
      puntos += 3;
    } else {
      // +1 pt por acertar ganador o empate
      if (signoPred === signoReal) {
        puntos += 1;
      }
      // +1 pt por acertar los goles del equipo local
      if (predLocal === realLocal) {
        puntos += 1;
      }
      // +1 pt por acertar los goles del equipo visitante
      if (predVisitante === realVisitante) {
        puntos += 1;
      }
    }
  }

  // 2. Equipo Favorito (+1 pt si su equipo favorito ganó este partido)
  const ganoLocal = realLocal > realVisitante;
  const ganoVisitante = realVisitante > realLocal;

  if (
    equipoFavorito &&
    ((ganoLocal && equipoLocal.toLowerCase() === equipoFavorito.toLowerCase()) ||
      (ganoVisitante && equipoVisitante.toLowerCase() === equipoFavorito.toLowerCase()))
  ) {
    puntos += 1;
  }

  // 3. Equipo Clasificado (+2 pts al terminar la vuelta si acertó el clasificado)
  if (
    esVuelta &&
    clasificadoOficial &&
    clasificadoPred &&
    clasificadoOficial.toLowerCase() === clasificadoPred.toLowerCase()
  ) {
    puntos += 2;
  }

  return puntos;
}