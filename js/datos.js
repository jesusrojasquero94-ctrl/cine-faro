// Cine Faro · datos de la demo. Películas, precios y combos inventados.
// Para un cliente real se cambia este archivo (o se conecta a su sistema de taquilla).

export const SALA = {
  nombre: 'Cine Faro',
  ciudad: 'Lechería, Anzoátegui',
  direccion: 'Av. Principal de Lechería, nivel Cine',
  whatsapp: '584248831167', // número de QIU para la demo; en cada cliente va el suyo
  horario: 'Todos los días de 12:00 m. a 11:30 p. m.',
};

// Precios por tipo de entrada y recargo por formato (USD)
export const ENTRADAS = [
  { id: 'general', nombre: 'General', precio: 5 },
  { id: 'nino', nombre: 'Niño (2 a 11)', precio: 4 },
  { id: 'mayor', nombre: '3.ª edad', precio: 3.5 },
];

export const FORMATOS = {
  '2D': { nombre: '2D', recargo: 0, sala: 'Sala 2' },
  '3D': { nombre: '3D', recargo: 1.5, sala: 'Sala 3' },
  MAX: { nombre: 'FARO MAX', recargo: 3, sala: 'Sala MAX' },
  '4D': { nombre: 'FARO 4D', recargo: 4, sala: 'Sala 4D' },
  VIP: { nombre: 'VIP', recargo: 5, sala: 'Sala VIP' },
};

export const PELICULAS = [
  {
    id: 'marea-alta',
    titulo: 'Marea Alta',
    genero: 'Suspenso',
    duracion: 124,
    clasif: '+14',
    idioma: 'Español',
    sinopsis: 'Una tormenta deja incomunicada la isla de La Borracha. Cuatro pescadores descubren que no están solos en el faro.',
    formatos: ['2D', 'MAX'],
    horas: ['2:10 p. m.', '4:50 p. m.', '7:30 p. m.', '10:05 p. m.'],
    paleta: ['#0d2b45', '#2e6f8e', '#e6c88a'],
    estreno: true,
  },
  {
    id: 'orbita-cero',
    titulo: 'Órbita Cero',
    genero: 'Ciencia ficción',
    duracion: 138,
    clasif: '+12',
    idioma: 'Subtitulada',
    sinopsis: 'La última tripulación de una estación orbital tiene once minutos para decidir quién vuelve a la Tierra.',
    formatos: ['MAX', '4D', '2D'],
    horas: ['1:30 p. m.', '4:20 p. m.', '7:10 p. m.', '9:55 p. m.'],
    paleta: ['#0a0a1f', '#3b2a8c', '#ff7a3d'],
    estreno: true,
  },
  {
    id: 'guardianes-del-morro',
    titulo: 'Los Guardianes del Morro',
    genero: 'Animación · Familiar',
    duracion: 98,
    clasif: 'TP',
    idioma: 'Doblada',
    sinopsis: 'Un pelícano curioso y una tortuga sin miedo tienen que salvar la bahía antes de la Feria del Mar.',
    formatos: ['3D', '2D'],
    horas: ['12:20 p. m.', '2:30 p. m.', '4:40 p. m.', '6:50 p. m.'],
    paleta: ['#0f6e7a', '#f2b84b', '#f26b5b'],
  },
  {
    id: 'ruta-9',
    titulo: 'Ruta 9',
    genero: 'Acción',
    duracion: 116,
    clasif: '+16',
    idioma: 'Subtitulada',
    sinopsis: 'Un transportista acepta un último viaje por la carretera de oriente. La carga no es lo que le dijeron.',
    formatos: ['2D', '4D'],
    horas: ['3:00 p. m.', '5:40 p. m.', '8:20 p. m.', '10:45 p. m.'],
    paleta: ['#1a1a1a', '#b3261e', '#f5d76e'],
  },
  {
    id: 'noches-de-bolero',
    titulo: 'Noches de Bolero',
    genero: 'Romance · Música',
    duracion: 109,
    clasif: '+12',
    idioma: 'Español',
    sinopsis: 'Una cantante de hotel en Puerto La Cruz recibe una carta de 1975 que cambia la historia de su familia.',
    formatos: ['2D', 'VIP'],
    horas: ['3:30 p. m.', '6:15 p. m.', '9:00 p. m.'],
    paleta: ['#3a0d1f', '#a8324a', '#f0c987'],
  },
  {
    id: 'el-ultimo-verano',
    titulo: 'El Último Verano',
    genero: 'Comedia',
    duracion: 102,
    clasif: '+12',
    idioma: 'Español',
    sinopsis: 'Tres amigos de toda la vida alquilan la misma casa de playa en Lechería. Ninguno sabe que los otros dos la vendieron.',
    formatos: ['2D', 'VIP'],
    horas: ['1:00 p. m.', '5:10 p. m.', '7:40 p. m.', '10:20 p. m.'],
    paleta: ['#0b5394', '#f6b26b', '#fff2cc'],
  },
];

export const PROXIMAMENTE = [
  { id: 'cielo-de-cobre', titulo: 'Cielo de Cobre', fecha: '18 de diciembre', genero: 'Aventura', paleta: ['#2b1406', '#b8642d', '#f7d08a'], preventa: true },
  { id: 'la-casa-del-cerro', titulo: 'La Casa del Cerro', fecha: '25 de diciembre', genero: 'Terror', paleta: ['#050505', '#3d3d3d', '#c7c7c7'], preventa: true },
  { id: 'kilometro-cero', titulo: 'Kilómetro Cero', fecha: '8 de enero', genero: 'Drama', paleta: ['#13293d', '#006494', '#e8f1f2'] },
];

export const COMBOS = [
  { id: 'combo-faro', nombre: 'Combo Faro', detalle: 'Cotufa gigante + 2 refrescos grandes', precio: 9, img: 'combo-faro', destacado: true },
  { id: 'combo-pareja', nombre: 'Combo Pareja', detalle: 'Cotufa grande + 2 refrescos + 2 chocolates', precio: 11, img: 'combo-pareja' },
  { id: 'combo-nino', nombre: 'Combo Peque', detalle: 'Cotufa pequeña + jugo + sorpresa', precio: 5, img: 'combo-nino' },
  { id: 'cotufa-caramelo', nombre: 'Cotufa de caramelo', detalle: 'Grande, recién hecha', precio: 4.5, img: 'cotufa-caramelo' },
  { id: 'tequenos', nombre: 'Tequeños', detalle: '6 unidades con salsa de la casa', precio: 4, img: 'tequenos' },
  { id: 'nachos', nombre: 'Nachos con queso', detalle: 'Con jalapeños aparte', precio: 4, img: 'nachos' },
  { id: 'refresco', nombre: 'Refresco grande', detalle: 'Recarga gratis en la sala', precio: 2.5, img: 'refresco' },
  { id: 'agua', nombre: 'Agua mineral', detalle: '600 ml', precio: 1.5, img: 'agua' },
];

export const SALAS = [
  { id: 'max', nombre: 'FARO MAX', detalle: 'Pantalla de pared a pared, sonido envolvente y butacas en estadio.', img: 'sala-max' },
  { id: '4d', nombre: 'FARO 4D', detalle: 'Butacas con movimiento, viento, agua y aromas sincronizados con la película.', img: 'sala-4d' },
  { id: 'vip', nombre: 'Sala VIP', detalle: 'Butacas reclinables, mantas y servicio de confitería en tu asiento.', img: 'sala-vip' },
  { id: 'kids', nombre: 'Sala Peques', detalle: 'Luz tenue, volumen moderado y un área de juego para la espera.', img: 'sala-peques' },
];

export const MEMBRESIAS = [
  { nombre: 'Faro Club', precio: 'Gratis', puntos: ['1 punto por cada $1', 'Preventa 24 horas antes', 'Cotufa gratis en tu cumpleaños'] },
  { nombre: 'Faro Plus', precio: '$9 al mes', puntos: ['4 entradas 2D al mes', '20 % en confitería', 'Sin cargo por servicio'], destacado: true },
  { nombre: 'Faro Black', precio: '$19 al mes', puntos: ['4 entradas en cualquier formato', 'Combo Faro en cada visita', 'Acceso a funciones privadas'] },
];

// Plano de la sala: filas A–J, 14 butacas con pasillo después de la 4 y de la 10. La fila J es VIP.
export const PLANO = {
  filas: 'ABCDEFGHIJ'.split(''),
  porFila: 14,
  pasillos: [4, 10],
  vip: ['J'],
  recargoVip: 2,
};
