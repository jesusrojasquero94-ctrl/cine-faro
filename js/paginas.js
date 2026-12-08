// Cine Faro · contenido de cada página (según <body data-pagina>)
import { SALA, FORMATOS, PELICULAS, PROXIMAMENTE, COMBOS, EMOJI, SALAS, PROMOS, MEMBRESIAS, FOTOS } from './datos.js';
import { $, $$, esc, usd, wa, foto } from './comun.js';
import { DIAS, minutos, pasada, horasDe } from './taquilla.js';

const pagina = document.body.dataset.pagina;
const params = new URLSearchParams(location.search);
const hm = (h) => h.replace(' p. m.', ' pm').replace(' a. m.', ' am');
const chipFormato = (f) => `<span class="chip-formato ${f === 'MAX' || f === '4D' ? 'max' : ''}">${FORMATOS[f].nombre}</span>`;

// Tarjeta de película para cartelera e inicio
function tarjeta(p, dia = 0, formato = 'todos', conHoras = true) {
  const formatos = formato === 'todos' ? p.formatos : [formato];
  const horas = formatos.flatMap((f) => horasDe(p, f).map((h) => ({ h, f }))).sort((a, b) => minutos(a.h) - minutos(b.h));
  return `<article class="peli">
    <a class="afiche" href="pelicula.html?id=${p.id}" aria-label="${esc(p.titulo)}: ver funciones">
      ${p.estreno ? '<span class="sello">Estreno</span>' : ''}<span class="clasif">${p.clasif}</span>
      ${foto({ archivo: p.foto, ancho: 600, titulo: p.titulo, sub: p.genero, paleta: p.paleta, alt: `Imagen de ${p.titulo}` })}
    </a>
    <div><h3><a href="pelicula.html?id=${p.id}">${esc(p.titulo)}</a></h3>
    <p class="datos">${esc(p.genero)} · ${Math.floor(p.duracion / 60)} h ${p.duracion % 60} min · ${esc(p.idioma)}</p></div>
    <div class="chips">${p.formatos.map(chipFormato).join('')}</div>
    ${conHoras ? `<div class="horas">${horas.map(({ h, f }) => `<button class="hora ${pasada(dia, h) ? 'pasada' : ''}" data-funcion="${p.id}|${dia}|${h}|${f}">${hm(h)}<small>${FORMATOS[f].nombre}</small></button>`).join('')}</div>` : ''}
  </article>`;
}

const PAGINAS = {
  inicio() {
    $('#hoy').innerHTML = PELICULAS.slice(0, 4).map((p) => tarjeta(p)).join('');
    const frases = [...PROMOS.map((p) => p.titulo), ...PELICULAS.filter((p) => p.estreno).map((p) => `Estreno: ${p.titulo}`)];
    $('#cinta').innerHTML = `<div class="cinta-pista">${[...frases, ...frases].map((f) => `<span>${esc(f)}</span>`).join('')}</div>`;
    $('#salas-inicio').innerHTML = SALAS.map((s) => `<a class="sala" href="salas.html#${s.id}">
      ${foto({ archivo: s.foto, ancho: 700, paleta: ['#120a0e', '#5a1424', '#ffb547'], alt: s.nombre })}
      <div class="info"><h3>${esc(s.nombre)}</h3><p>${esc(s.detalle)}</p></div></a>`).join('');
    $('#foto-promo').innerHTML = foto({ archivo: FOTOS.fachada, ancho: 1200, alt: 'Fachada iluminada de Cine Faro al anochecer' });
    $('#foto-confi').innerHTML = foto({ archivo: FOTOS.cotufas, ancho: 1000, alt: 'Cotufas recién hechas en la barra' });
    $('#foto-club').innerHTML = foto({ archivo: FOTOS.pareja, ancho: 1000, alt: 'Pareja compartiendo cotufas en la sala' });
    import('./escena.js').then(({ iniciarRecorrido }) => {
      const estreno = PELICULAS.find((p) => p.estreno);
      return (document.fonts?.ready || Promise.resolve()).then(() => iniciarRecorrido({ seccion: $('#recorrido'), lienzo: $('#escena'), imagenPantalla: estreno && FOTOS.pantalla ? `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent('https://d8j0ntlcm91z4.cloudfront.net/user_3KKbbKCHoIoKVE878Rigng0b1Wf/' + FOTOS.pantalla + '.png')}&w=1600&q=80` : null, tituloPantalla: estreno.titulo }));
    }).catch((e) => { console.warn('Recorrido 3D no disponible', e); document.body.classList.add('sin-3d'); });
  },

  cartelera() {
    const filtro = { dia: 0, formato: FORMATOS[params.get('formato')] ? params.get('formato') : 'todos' };
    const pintar = () => {
      $('#dias').innerHTML = DIAS.map((d) => `<button class="ficha" role="tab" aria-selected="${d.i === filtro.dia}" data-dia="${d.i}">${d.corto}<small>${d.num}</small></button>`).join('');
      $('#filtro-formatos').innerHTML = ['todos', ...Object.keys(FORMATOS)].map((f) => `<button class="ficha" aria-pressed="${f === filtro.formato}" data-formato="${f}">${f === 'todos' ? 'Todos' : FORMATOS[f].nombre}</button>`).join('');
      const lista = PELICULAS.filter((p) => filtro.formato === 'todos' || p.formatos.includes(filtro.formato));
      $('#lista-peliculas').innerHTML = lista.length ? lista.map((p) => tarjeta(p, filtro.dia, filtro.formato)).join('') : '<p class="vacio">No hay funciones en ese formato este día.</p>';
    };
    $('#dias').addEventListener('click', (e) => { const b = e.target.closest('[data-dia]'); if (b) { filtro.dia = +b.dataset.dia; pintar(); } });
    $('#filtro-formatos').addEventListener('click', (e) => { const b = e.target.closest('[data-formato]'); if (b) { filtro.formato = b.dataset.formato; pintar(); } });
    pintar();
    $('#lista-proximas').innerHTML = PROXIMAMENTE.map((p) => `<article class="proxima">
      ${foto({ archivo: p.foto, ancho: 900, paleta: p.paleta, alt: `Imagen de ${p.titulo}` })}
      <div class="info"><div><h3>${esc(p.titulo)}</h3><p>${esc(p.genero)} · Estreno ${esc(p.fecha)}</p></div>
      ${p.preventa ? `<a class="boton boton-luz" href="${wa(`Hola, quiero la preventa de ${p.titulo} en Cine Faro.`)}" target="_blank" rel="noopener">Preventa</a>` : '<span class="chip-formato">Pronto</span>'}</div></article>`).join('');
  },

  pelicula() {
    const p = PELICULAS.find((x) => x.id === params.get('id')) || PELICULAS[0];
    document.title = `${p.titulo} · Cine Faro`;
    let dia = 0;
    $('#peli-fondo').innerHTML = foto({ archivo: p.foto, ancho: 1600, paleta: p.paleta, alt: '', perezosa: false });
    $('#peli-afiche').innerHTML = foto({ archivo: p.foto, ancho: 700, titulo: p.titulo, sub: p.genero, paleta: p.paleta, alt: `Imagen de ${p.titulo}`, perezosa: false });
    $('#peli-info').innerHTML = `
      <p class="antetitulo">${p.estreno ? 'Estreno · ' : ''}${esc(p.genero)}</p>
      <h1 class="titulo-peli">${esc(p.titulo)}</h1>
      <div class="chips">${p.formatos.map(chipFormato).join('')}<span class="chip-formato">${p.clasif}</span></div>
      <p class="texto">${esc(p.sinopsis)}</p>
      <dl class="ficha-tecnica">
        <div><dt>Duración</dt><dd>${Math.floor(p.duracion / 60)} h ${p.duracion % 60} min</dd></div>
        <div><dt>Idioma</dt><dd>${esc(p.idioma)}</dd></div>
        <div><dt>Dirección</dt><dd>${esc(p.direccion)}</dd></div>
        <div><dt>Reparto</dt><dd>${esc(p.reparto)}</dd></div>
      </dl>`;
    $('#peli-detalle').textContent = p.detalle;
    const pintar = () => {
      $('#peli-dias').innerHTML = DIAS.map((d) => `<button class="ficha" role="tab" aria-selected="${d.i === dia}" data-dia="${d.i}">${d.corto}<small>${d.num}</small></button>`).join('');
      $('#peli-funciones').innerHTML = p.formatos.map((f) => `<div class="grupo-formato"><h3>${chipFormato(f)}<small>${FORMATOS[f].sala}${FORMATOS[f].recargo ? ` · +${usd(FORMATOS[f].recargo)} por entrada` : ''}</small></h3>
        <div class="horas">${horasDe(p, f).map((h) => `<button class="hora ${pasada(dia, h) ? 'pasada' : ''}" data-funcion="${p.id}|${dia}|${h}|${f}">${hm(h)}</button>`).join('')}</div></div>`).join('');
    };
    $('#peli-dias').addEventListener('click', (e) => { const b = e.target.closest('[data-dia]'); if (b) { dia = +b.dataset.dia; pintar(); } });
    pintar();
    $('#otras').innerHTML = PELICULAS.filter((x) => x.id !== p.id).slice(0, 4).map((x) => tarjeta(x, 0, 'todos', false)).join('');
  },

  confiteria() {
    $('#confi-foto').innerHTML = foto({ archivo: FOTOS.confiteria || FOTOS.cotufas, ancho: 1400, alt: 'Combo de cotufas, refrescos y tequeños', perezosa: false });
    const cats = [...new Set(COMBOS.map((c) => c.cat))];
    let cat = 'Todo';
    const pintar = () => {
      $('#confi-cats').innerHTML = ['Todo', ...cats].map((c) => `<button class="ficha" aria-pressed="${c === cat}" data-cat="${c}">${c}</button>`).join('');
      $('#lista-combos').innerHTML = COMBOS.filter((c) => cat === 'Todo' || c.cat === cat).map((c) => `<article class="combo ${c.destacado ? 'destacado' : ''}">
        <div class="foto">${c.id === 'tequenos' && FOTOS.tequenos ? foto({ archivo: FOTOS.tequenos, ancho: 500, alt: 'Tequeños' }) : c.cat === 'Combos' || c.cat === 'Cotufas' ? foto({ archivo: FOTOS.cotufas, ancho: 500, alt: c.nombre }) : EMOJI[c.cat]}</div>
        <p class="cat">${c.cat}</p><h3>${esc(c.nombre)}</h3><p>${esc(c.detalle)}</p><span class="precio">${usd(c.precio)}</span></article>`).join('');
    };
    $('#confi-cats').addEventListener('click', (e) => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; pintar(); } });
    pintar();
  },

  salas() {
    $('#lista-salas-detalle').innerHTML = SALAS.map((s, i) => `<article class="fila-sala ${i % 2 ? 'invertida' : ''}" id="${s.id}">
      <div class="fila-foto">${foto({ archivo: s.foto, ancho: 1200, titulo: s.nombre, paleta: ['#120a0e', '#5a1424', '#ffb547'], alt: s.nombre })}</div>
      <div><p class="antetitulo">Experiencia</p><h2 class="titulo">${esc(s.nombre)}</h2><p class="texto">${esc(s.detalle)}</p>
      <ul class="lista-check">${s.datos.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>
      <a class="boton boton-luz" href="cartelera.html${{ max: '?formato=MAX', '4d': '?formato=4D', vip: '?formato=VIP', peques: '?formato=3D' }[s.id] || ''}">Ver funciones</a></div></article>`).join('');
  },

  promociones() {
    $('#promo-foto').innerHTML = foto({ archivo: FOTOS.fachada, ancho: 1400, alt: 'Fachada de Cine Faro', perezosa: false });
    $('#lista-promos').innerHTML = PROMOS.map((p) => `<article class="promo"><span class="dia-promo">${esc(p.dia)}</span><h3>${esc(p.titulo)}</h3><p>${esc(p.detalle)}</p>
      <button class="boton boton-hueco" data-abrir-taquilla>Comprar entradas</button></article>`).join('');
  },

  club() {
    $('#club-foto').innerHTML = foto({ archivo: FOTOS.pareja, ancho: 1400, alt: 'Pareja en la sala con cotufas', perezosa: false });
    $('#lista-planes').innerHTML = MEMBRESIAS.map((m) => `<article class="plan ${m.destacado ? 'destacado' : ''}">
      <h3>${esc(m.nombre)}</h3><p class="precio">${esc(m.precio)}</p><ul>${m.puntos.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
      <a class="boton ${m.destacado ? 'boton-luz' : 'boton-hueco'}" href="${wa(`Hola, quiero afiliarme a ${m.nombre} de Cine Faro.`)}" target="_blank" rel="noopener">Afiliarme</a></article>`).join('');
  },

  eventos() {
    $('#eventos-foto').innerHTML = foto({ archivo: FOTOS.terraza, ancho: 1400, alt: 'Cine al aire libre junto al mar', perezosa: false });
    $('#form-evento').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = new FormData(e.target);
      location.href = wa(`Hola, quiero cotizar un evento privado en Cine Faro.\nNombre: ${f.get('nombre')}\nTipo: ${f.get('tipo')}\nFecha: ${f.get('fecha')}\nPersonas: ${f.get('personas')}`);
    });
  },

  contacto() {
    $('#contacto-foto').innerHTML = foto({ archivo: FOTOS.exterior, ancho: 1400, alt: 'Exterior de Cine Faro', perezosa: false });
    $('#direccion').textContent = `${SALA.direccion} · ${SALA.ciudad}`;
    $('#horario').textContent = SALA.horario;
    $('#whatsapp-general').href = wa('Hola, tengo una pregunta sobre Cine Faro.');
  },
};

PAGINAS[pagina]?.();
import('./movimiento.js');
