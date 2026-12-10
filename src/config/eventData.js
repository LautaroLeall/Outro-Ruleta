import { ENV } from './env';

export const EVENT_DATA = {
  name: "OUTRO · New Year's Eve",
  presenters: 'RECORCHOLIS & PANORAMA GROUP PRESENTAN',
  dateShort: '31.12.2026',
  dateLabel: '31.12',
  hours: '23:45 a 06:00',
  countdownTarget: '2027-01-01T00:00:00-03:00',
  venue: 'La Cañada',
  address: 'Camino de Sirga & San Martín, Yerba Buena',
  city: 'Yerba Buena, Tucumán',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=La+Ca%C3%B1ada+Camino+de+Sirga+y+San+Martin+Yerba+Buena+Tucuman',
  ticketsUrl: ENV.ticketsUrl || 'https://centralticket.net/OUTRO',
  whatsappChannelUrl: 'https://www.whatsapp.com/channel/0029Vb9BJ6xFnSzBJgHHNx2h',
  whatsappProduccion: ENV.whatsappProduccion || '5493816436944',
  instagramHandle: ENV.instagramHandle || 'outro.nye',
  instagramUrl: ENV.instagramUrl || 'https://www.instagram.com/outro.nye/',
  ruletaUrl: ENV.ruletaUrl || '/ruleta',
  marqueeText: 'LA CAÑADA · YERBA BUENA · 31.12 · A NEW ERA BEGINS',
};

export const STAGE_CAMS = [
  {
    id: 'show',
    label: 'Show',
    camCode: 'LIVE CAM 01',
    zoneTag: 'CAMPO · EL ANILLO 360°',
    accent: '#F3D899',
  },
  {
    id: 'living',
    label: 'Living VIP',
    camCode: 'LIVE CAM 02',
    zoneTag: 'TERRAZA SERNOVA · VISTA DIAGONAL',
    accent: '#22D3EE',
  },
  {
    id: 'cabina',
    label: 'Cabina',
    camCode: 'LIVE CAM 03',
    zoneTag: 'DJ BOOTH · VISTA AL CAMPO',
    accent: '#EC4899',
  },
];

export const LINEUP = [
  {
    name: 'Facuu Juarez',
    handle: '@facuujuarezdj',
    url: 'https://www.instagram.com/facuujuarezdj/',
    role: 'DJ SET · 31.12',
  },
  {
    name: 'Maxi Medina',
    handle: '@djmaximedina',
    url: 'https://www.instagram.com/djmaximedina/',
    role: 'DJ SET · 31.12',
  },
  {
    name: 'Maicol Iñigo',
    handle: '@djmaicolinigo',
    url: 'https://www.instagram.com/djmaicolinigo/',
    role: 'DJ SET · 31.12',
  },
];

export const TICKETS = [
  {
    id: 'tanda-2',
    name: 'Tanda 2',
    price: '$17.000',
    subtitle: 'Ingreso general · Hasta 5 por compra',
    badge: 'Disponible',
    status: 'available',
    url: EVENT_DATA.ticketsUrl,
  },
  {
    id: 'pack-x3',
    name: 'Pack x3 Ingresos',
    price: '$30.000',
    subtitle: '3 entradas al precio de 2 · Hasta 5 por compra',
    badge: 'Destacado',
    status: 'featured',
    url: EVENT_DATA.ticketsUrl,
  },
  {
    id: 'tanda-2-vip',
    name: 'Tanda 2 VIP',
    price: '$26.000',
    subtitle: 'Acceso sector VIP',
    badge: 'Agotada',
    status: 'soldout',
    url: EVENT_DATA.ticketsUrl,
  },
];

export const VIP_SECTORS = [
  {
    id: 'sernova',
    shortName: 'Sernova',
    name: 'Sector Sernova',
    location: 'Terrazas laterales · Mesas 13 a 36',
    status: 'available',
    color: '#22D3EE',
    summary: 'Ubicación lateral elevada con vista directa al anillo y pantallas gigantes.',
    options: [
      {
        id: 'A',
        label: 'Opción A',
        capacity: '10 personas',
        perks: [
          '10 entradas',
          '2 promos Sernova',
          '2 champagne',
          'Energizantes',
          'Seguridad privada',
          'Ingreso prioritario',
          'VIP exclusivo',
        ],
      },
      {
        id: 'B',
        label: 'Opción B',
        capacity: '10 personas',
        perks: [
          '10 entradas',
          '3 promos Sernova',
          'Cervezas',
          'Aguas',
          '2 champagne',
          '6 energizantes extra',
          'Servicio de mozo',
          'Seguridad privada',
        ],
      },
    ],
  },
  {
    id: 'absolut',
    shortName: 'Absolut',
    name: 'Sector Absolut',
    location: 'Backstage elevado · Mesas 3 a 12',
    status: 'available',
    color: '#F3D899',
    summary: 'Experiencia backstage con living premium detrás del escenario principal.',
    options: [
      {
        id: 'A',
        label: 'Opción A',
        capacity: '10 personas',
        perks: [
          '10 entradas + pulseras con botón',
          'Promos Absolut + Ciroc',
          '10 aguas',
          '8 energizantes extra',
          'Living premium',
          'Golosinas',
          'Servicio de mozo',
          'Seguridad privada',
        ],
      },
      {
        id: 'B',
        label: 'Opción B',
        capacity: '12 personas',
        perks: [
          '12 entradas + pulseras con botón',
          '5 promos Absolut + Ciroc',
          '12 aguas',
          '12 energizantes extra',
          'Living premium',
          'Golosinas',
          'Servicio de mozo',
          'Seguridad privada',
        ],
      },
    ],
  },
  {
    id: 'outro',
    shortName: 'OUTRO',
    name: 'Sector OUTRO',
    location: '2 boxes privados a los lados de la cabina',
    status: 'soldout',
    color: '#EC4899',
    summary: 'Solo existían dos boxes privados junto a la cabina y se vendieron en menos de 24 hs.',
    options: [],
  },
];

export const RESERVATION_STEPS = [
  { step: '01', title: 'Elegí sector y mesa', detail: 'Sernova (13–36) o Absolut (3–12).' },
  { step: '02', title: 'Opción A o B', detail: 'Definí el combo ideal para tu grupo.' },
  { step: '03', title: 'Seña 50% + titular', detail: 'Confirmás la reserva con producción.' },
  { step: '04', title: 'Saldo hasta 24h antes', detail: '50% restante antes del 30.12.' },
];

export const FAQS = [
  {
    q: '¿Desde qué hora abren las puertas y hasta qué hora es OUTRO?',
    a: 'Las puertas de La Cañada abren el 31.12.2026 a las 23:45 y la fiesta continúa hasta las 06:00 del 01.01.2027.',
  },
  {
    q: '¿Cuál es el requisito de edad y documentación?',
    a: 'Evento exclusivo para mayores de 18 años. Es obligatorio presentar DNI físico o Mi Argentina vigente en el ingreso.',
  },
  {
    q: '¿Cómo compro entradas oficiales?',
    a: 'Todas las entradas oficiales se adquieren online únicamente a través de CentralTicket (centralticket.net/OUTRO).',
  },
  {
    q: '¿Cómo reservo una mesa en Sector Sernova o Absolut?',
    a: 'Elegís sector, mesa y Opción A o B, coordinás por WhatsApp con producción y reservás con el 50% de seña + datos del titular. El 50% restante se abona hasta 24 horas antes del evento.',
  },
  {
    q: '¿Puedo girar la Ruleta OUTRO si ya compré mi entrada?',
    a: 'Sí, podés participar una vez con tus datos reales por beneficios como pulseras VIP, 2x1 o descuentos para tu grupo.',
  },
];

export const SPONSORS = [
  {
    id: 'recorcholis',
    name: 'Re Corcholis',
    handle: 'recorcholis_tuc',
    url: 'https://www.instagram.com/recorcholis_tuc/',
  },
  {
    id: 'panorama',
    name: 'Panorama Group',
    handle: 'pnrmgroup.ar',
    url: 'https://www.instagram.com/pnrmgroup.ar/',
  },
  {
    id: 'nox',
    name: 'NOX Club',
    handle: 'noxclub.yb',
    url: 'https://www.instagram.com/noxclub.yb/',
  },
  {
    id: 'desorden',
    name: 'El Desorden',
    handle: 'eldesorden.club',
    url: 'https://www.instagram.com/eldesorden.club/',
  },
];
