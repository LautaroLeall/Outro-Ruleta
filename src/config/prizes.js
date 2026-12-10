export const PRIZE_CATALOG = {
  ENTRADA_10K: {
    id: 'ENTRADA_10K',
    label: ['ENTRADA A', '$10.000'],
    title: 'ENTRADA A $10.000',
    description: 'Precio promocional exclusivo para tu acceso a OUTRO · 31.12.',
    variant: 'midnight',
    isWin: true,
    weight: 25,
    mockStock: 60,
  },
  ENTRADA_FREE: {
    id: 'ENTRADA_FREE',
    label: ['ENTRADA', 'FREE'],
    title: '¡ENTRADA FREE!',
    description: 'Acceso sin cargo para recibir el 2027 en La Cañada.',
    variant: 'gold',
    isWin: true,
    weight: 3,
    mockStock: 10,
  },
  DESCUENTO_50: {
    id: 'DESCUENTO_50',
    label: ['DESCUENTO', '50% OFF'],
    title: '50% OFF EN TU ENTRADA',
    description: 'Mitad de precio en tu entrada general presentando tu código.',
    variant: 'midnight',
    isWin: true,
    weight: 30,
    mockStock: 80,
  },
  GRACIAS: {
    id: 'GRACIAS',
    label: ['GRACIAS', '31.12'],
    title: 'GRACIAS POR PARTICIPAR',
    description: 'Esta vez el reloj pasó de largo, pero te esperamos el 31.12 en La Cañada.',
    variant: 'void',
    isWin: false,
    weight: 20,
    mockStock: 9999,
  },
  PULSERA_VIP: {
    id: 'PULSERA_VIP',
    label: ['PULSERA', 'VIP'],
    title: '¡PULSERA VIP!',
    description: 'Acceso al sector VIP durante toda la noche del 31.12.',
    variant: 'gold',
    isWin: true,
    weight: 2,
    mockStock: 20,
  },
  ENTRADAS_2X1: {
    id: 'ENTRADAS_2X1',
    label: ['ENTRADAS', '2X1'],
    title: 'ENTRADAS 2X1',
    description: 'Venís con quien quieras pagando una sola entrada.',
    variant: 'midnight',
    isWin: true,
    weight: 20,
    mockStock: 70,
  },
};

const ORDER = [
  'ENTRADA_10K',
  'ENTRADA_FREE',
  'DESCUENTO_50',
  'GRACIAS',
  'PULSERA_VIP',
  'ENTRADAS_2X1',
];

export const WHEEL_SEGMENTS = [...ORDER, ...ORDER].map((prizeId, index) => ({
  index,
  ...PRIZE_CATALOG[prizeId],
}));

export const ROMAN_HOURS = [
  null,
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
  'VII',
  'VIII',
  'IX',
  'X',
  'XI',
];

export function getSegmentIndicesForPrize(prizeId) {
  const matches = WHEEL_SEGMENTS.filter((s) => s.id === prizeId).map((s) => s.index);
  return matches.length > 0 ? matches : [3, 9];
}
