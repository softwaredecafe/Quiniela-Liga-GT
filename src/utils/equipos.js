export const EQUIPOS_GT = [
  { nombre: 'Municipal', escudo: '/images/municipal.png' },
  { nombre: 'Antigua GFC', escudo: '/images/antigua.png' },
  { nombre: 'Guastatoya', escudo: '/images/guastatoya.png' },
  { nombre: 'Xelajú MC', escudo: '/images/xelaju.png' },
  { nombre: 'Deportivo San Pedro', escudo: '/images/sanpedro.png' },
  { nombre: 'Deportivo Mixco', escudo: '/images/mixco.png' },
];

export function obtenerEscudo(nombreEquipo) {
  if (!nombreEquipo) return '/images/default.png';
  const encontrado = EQUIPOS_GT.find(
    (e) => e.nombre.toLowerCase() === nombreEquipo.toLowerCase()
  );
  return encontrado ? encontrado.escudo : '/images/default.png';
}