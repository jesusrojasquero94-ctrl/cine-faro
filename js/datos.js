// Cine Faro · datos de la demo. Películas, precios y combos inventados.
// Para un cliente real se cambia este archivo (o se conecta a su sistema de taquilla).

// Imágenes generadas con Higgsfield (Nano Banana Pro). Se sirven redimensionadas en WebP.
const HF = 'https://d8j0ntlcm91z4.cloudfront.net/user_3KKbbKCHoIoKVE878Rigng0b1Wf/';
// Las fotos propias (prefijo «f:») viven en img/fotos/ dentro del sitio, en dos tamaños.
export const img = (archivo, ancho = 900) => {
  if (!archivo) return '';
  if (archivo.startsWith('f:')) return `img/fotos/${archivo.slice(2)}${ancho <= 800 ? '-800' : ''}.webp`;
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(HF + archivo + '.png')}&w=${ancho}&q=80`;
};

export const FOTOS = {
  pantalla: 'hf_20261207_214035_83960d45-1ed9-4ce2-b64d-9006674c3bf6',
  sala: 'hf_20261207_213937_52091dd4-c49e-4ac7-87bd-e28131171842',
  fachada: 'f:entrada',
  lobby: 'f:lobby',
  salaMax: 'f:sala-max',
  vip: 'f:vip',
  exterior: 'hf_20261207_213337_176ae6b3-5f02-4434-a090-180ae6cfd4d1',
  pareja: 'hf_20261207_213941_40f5e6a0-9cb7-4403-a857-aeedbc8e886c',
  terraza: 'hf_20261207_213946_1b8843cd-9138-4d79-9ff3-a2c1d5b9c067',
  cotufas: 'f:combo',
  confiteria: 'f:combo',
  tequenos: 'hf_20261208_142554_069674e4-516c-46df-ac23-4d654fdadcae',
};

export const SALA = {
  nombre: 'Cine Faro',
  ciudad: 'Lechería, Anzoátegui',
  direccion: 'Av. Principal de Lechería, nivel Cine',
  whatsapp: '584248831167', // número de QIU para la demo; en cada cliente va el suyo
  horario: 'Todos los días de 12:00 m. a 11:30 p. m.',
  telefono: '0281 000 0000',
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
    id: 'marea-alta', titulo: 'Marea Alta', genero: 'Suspenso', duracion: 124, clasif: '+14', idioma: 'Español',
    direccion: 'Valeria Sotillo', reparto: 'Andrea Lugo, Tomás Rivero, Inés Marcano',
    sinopsis: 'Una tormenta deja incomunicada la isla de La Borracha. Cuatro pescadores descubren que no están solos en el faro.',
    detalle: 'Rodada entre Lechería y el Parque Nacional Mochima, Marea Alta mezcla el suspenso psicológico con la leyenda del farero que nunca dejó la isla. Cada noche la marea sube un poco más, y con ella, los secretos del pueblo.',
    formatos: ['2D', 'MAX'], horas: ['2:10 p. m.', '4:50 p. m.', '7:30 p. m.', '10:05 p. m.'],
    paleta: ['#0d2b45', '#2e6f8e', '#e6c88a'], estreno: true,
    foto: 'hf_20261207_214048_1013f940-5197-4c8b-b04b-281384c633d0',
  },
  {
    id: 'orbita-cero', titulo: 'Órbita Cero', genero: 'Ciencia ficción', duracion: 138, clasif: '+12', idioma: 'Subtitulada',
    direccion: 'Marcos Ibarra', reparto: 'Elena Duarte, Kenji Aoki, Samuel Pérez',
    sinopsis: 'La última tripulación de una estación orbital tiene once minutos para decidir quién vuelve a la Tierra.',
    detalle: 'Un thriller en tiempo casi real, pensado para verse en pantalla gigante. En FARO MAX y FARO 4D la butaca se mueve con cada maniobra de la estación.',
    formatos: ['MAX', '4D', '2D'], horas: ['1:30 p. m.', '4:20 p. m.', '7:10 p. m.', '9:55 p. m.'],
    paleta: ['#0a0a1f', '#3b2a8c', '#ff7a3d'], estreno: true,
    foto: 'hf_20261208_141033_ea34ce47-9139-4790-8b5a-cc64ae9dbc1c',
  },
  {
    id: 'guardianes-del-morro', titulo: 'Los Guardianes del Morro', genero: 'Animación · Familiar', duracion: 98, clasif: 'TP', idioma: 'Doblada',
    direccion: 'Estudio Cayena', reparto: 'Voces de Lucía Fermín, Pablo Rondón',
    sinopsis: 'Una niña pescadora y un banco de peces luminosos tienen que salvar la bahía antes de la Feria del Mar.',
    detalle: 'Una aventura animada inspirada en la bahía de Pozuelos y el Cerro El Morro, con canciones originales y un mensaje sobre cuidar el mar.',
    formatos: ['3D', '2D'], horas: ['12:20 p. m.', '2:30 p. m.', '4:40 p. m.', '6:50 p. m.'],
    paleta: ['#0f6e7a', '#f2b84b', '#f26b5b'],
    foto: 'hf_20261207_215106_c2b224ef-6b16-4b0c-8904-88ce0d033b4a',
  },
  {
    id: 'ruta-9', titulo: 'Ruta 9', genero: 'Acción', duracion: 116, clasif: '+16', idioma: 'Subtitulada',
    direccion: 'Diego Albornoz', reparto: 'Rafael Medina, Carla Ugueto',
    sinopsis: 'Un transportista acepta un último viaje por la carretera de oriente. La carga no es lo que le dijeron.',
    detalle: 'Persecuciones nocturnas, lluvia y neón en una carretera costera. En FARO 4D sentirás cada curva.',
    formatos: ['2D', '4D'], horas: ['3:00 p. m.', '5:40 p. m.', '8:20 p. m.', '10:45 p. m.'],
    paleta: ['#1a1a1a', '#b3261e', '#f5d76e'],
    foto: 'hf_20261207_214052_b8ef9727-a940-4fd8-bf40-c0fd97b7eebf',
  },
  {
    id: 'noches-de-bolero', titulo: 'Noches de Bolero', genero: 'Romance · Música', duracion: 109, clasif: '+12', idioma: 'Español',
    direccion: 'Gabriela Torrealba', reparto: 'Mariana Ochoa, Luis Fernández',
    sinopsis: 'Una cantante de hotel en Puerto La Cruz recibe una carta de 1975 que cambia la historia de su familia.',
    detalle: 'Big band, pistas de baile y boleros clásicos reinterpretados. Ideal para la Sala VIP, con servicio en la butaca.',
    formatos: ['2D', 'VIP'], horas: ['3:30 p. m.', '6:15 p. m.', '9:00 p. m.'],
    paleta: ['#3a0d1f', '#a8324a', '#f0c987'],
    foto: 'hf_20261207_214137_f0427ba2-33de-4c70-bf90-17b02b833d64',
  },
  {
    id: 'el-ultimo-verano', titulo: 'El Último Verano', genero: 'Comedia', duracion: 102, clasif: '+12', idioma: 'Español',
    direccion: 'Andrés Pacheco', reparto: 'Jorge Silva, Verónica Arias, Beto Marín',
    sinopsis: 'Tres amigos de toda la vida alquilan la misma casa de playa en Lechería. Ninguno sabe que los otros dos la vendieron.',
    detalle: 'Una comedia de enredos con el atardecer de la bahía como cuarto protagonista.',
    formatos: ['2D', 'VIP'], horas: ['1:00 p. m.', '5:10 p. m.', '7:40 p. m.', '10:20 p. m.'],
    paleta: ['#0b5394', '#f6b26b', '#fff2cc'],
    foto: 'hf_20261207_214035_83960d45-1ed9-4ce2-b64d-9006674c3bf6',
  },
];

export const PROXIMAMENTE = [
  { id: 'cielo-de-cobre', titulo: 'Cielo de Cobre', fecha: '18 de diciembre', genero: 'Aventura', paleta: ['#2b1406', '#b8642d', '#f7d08a'], preventa: true, foto: 'hf_20261207_214110_34c11d08-9b00-468d-842e-ae1e10fcbf60' },
  { id: 'la-casa-del-cerro', titulo: 'La Casa del Cerro', fecha: '25 de diciembre', genero: 'Terror', paleta: ['#050505', '#3d3d3d', '#c7c7c7'], preventa: true, foto: 'hf_20261207_214106_5880e919-7e99-41b4-b81f-0e78640f3e2d' },
];

// Confitería por categorías
export const COMBOS = [
  { id: 'combo-faro', cat: 'Combos', nombre: 'Combo Faro', detalle: 'Cotufa gigante + 2 refrescos grandes', precio: 9, destacado: true },
  { id: 'combo-pareja', cat: 'Combos', nombre: 'Combo Pareja', detalle: 'Cotufa grande + 2 refrescos + 2 chocolates', precio: 11 },
  { id: 'combo-nino', cat: 'Combos', nombre: 'Combo Peque', detalle: 'Cotufa pequeña + jugo + sorpresa', precio: 5 },
  { id: 'combo-familia', cat: 'Combos', nombre: 'Combo Familia', detalle: '2 cotufas grandes + 4 refrescos + tequeños', precio: 18 },
  { id: 'cotufa-salada', cat: 'Cotufas', nombre: 'Cotufa salada', detalle: 'Pequeña, mediana o gigante', precio: 3 },
  { id: 'cotufa-caramelo', cat: 'Cotufas', nombre: 'Cotufa de caramelo', detalle: 'Grande, recién hecha', precio: 4.5 },
  { id: 'cotufa-mixta', cat: 'Cotufas', nombre: 'Cotufa mixta', detalle: 'Mitad salada, mitad caramelo', precio: 4.5 },
  { id: 'tequenos', cat: 'Antojos', nombre: 'Tequeños', detalle: '6 unidades con salsa de la casa', precio: 4 },
  { id: 'nachos', cat: 'Antojos', nombre: 'Nachos con queso', detalle: 'Con jalapeños aparte', precio: 4 },
  { id: 'perro-caliente', cat: 'Antojos', nombre: 'Perro caliente', detalle: 'Con papitas, salsas y queso', precio: 3.5 },
  { id: 'refresco', cat: 'Bebidas', nombre: 'Refresco grande', detalle: 'Recarga gratis en la sala', precio: 2.5 },
  { id: 'malta', cat: 'Bebidas', nombre: 'Malta', detalle: 'Bien fría', precio: 1.5 },
  { id: 'agua', cat: 'Bebidas', nombre: 'Agua mineral', detalle: '600 ml', precio: 1.5 },
  { id: 'chocolate', cat: 'Dulces', nombre: 'Chocolate', detalle: 'Barra de cacao venezolano', precio: 2 },
  { id: 'gomitas', cat: 'Dulces', nombre: 'Gomitas', detalle: 'Bolsa surtida', precio: 2 },
];
export const EMOJI = { Combos: '🍿', Cotufas: '🍿', Antojos: '🧀', Bebidas: '🥤', Dulces: '🍫' };

export const SALAS = [
  { id: 'max', nombre: 'FARO MAX', detalle: 'Pantalla de pared a pared, sonido envolvente de 64 canales y butacas en estadio.', datos: ['Pantalla de 18 m', '220 butacas', '+$3 por entrada'], foto: 'f:sala-max' },
  { id: '4d', nombre: 'FARO 4D', detalle: 'Butacas con movimiento, viento, agua y aromas sincronizados con la película.', datos: ['12 efectos', '96 butacas', '+$4 por entrada'], foto: 'hf_20261208_141255_d4c6c37d-da99-4835-b3fe-10c0507ba2fb' },
  { id: 'vip', nombre: 'Sala VIP', detalle: 'Butacas reclinables de cuero, mantas y servicio de confitería en tu asiento.', datos: ['24 butacas', 'Mesero en sala', '+$5 por entrada'], foto: 'f:vip' },
  { id: 'peques', nombre: 'Sala Peques', detalle: 'Luz tenue, volumen moderado y puffs de colores para los más pequeños.', datos: ['Funciones de 12 a 6 p. m.', 'Área de juego', 'Sin recargo'], foto: 'hf_20261208_141438_a02c7723-9da5-4e01-a25a-0cf3142a0d6b' },
];

export const PROMOS = [
  { titulo: 'Martes de 2 × 1', detalle: 'Todas las entradas 2D al 2 × 1, todo el día.', dia: 'Martes' },
  { titulo: 'Miércoles de combo', detalle: 'Combo Faro a $6 con cualquier entrada.', dia: 'Miércoles' },
  { titulo: 'Matiné en familia', detalle: 'Funciones antes de las 3 p. m.: niños a $3.', dia: 'Fines de semana' },
  { titulo: 'Tu cumpleaños en el cine', detalle: 'Cotufa gratis el día de tu cumpleaños con Faro Club.', dia: 'Todo el año' },
  { titulo: 'Estudiantes', detalle: '20 % con carnet vigente de lunes a jueves.', dia: 'Lunes a jueves' },
  { titulo: 'Empresas', detalle: 'Entradas corporativas y funciones privadas con factura.', dia: 'Bajo pedido' },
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
