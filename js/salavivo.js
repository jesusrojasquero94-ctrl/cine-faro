// Cine Faro · «La sala, en vivo» en el inicio: la planta de FARO MAX con zonas tocables,
// la vista desde cada zona, las butacas libres en tiempo real y lo que va comprando la gente.
import { PELICULAS, PLANO, FORMATOS, img } from './datos.js';
import { $, esc } from './comun.js';
import { horasDe, pasada, DIAS } from './taquilla.js';
import * as vivo from './vivo.js';

const ZONAS = [
  { id: 'delante', nombre: 'Adelante', filas: 'ABC', foco: 'B7', texto: 'Inmersión total: la pantalla te envuelve. Ideal para acción y animación.' },
  { id: 'centro', nombre: 'Centro', filas: 'DEFG', foco: 'E7', texto: 'El punto dulce del sonido y la imagen. Lo primero que se vende.' },
  { id: 'atras', nombre: 'Atrás', filas: 'HI', foco: 'H7', texto: 'Toda la pantalla a la vista y salida rápida al terminar.' },
  { id: 'vip', nombre: 'Fila VIP', filas: 'J', foco: 'J7', texto: 'Reclinables de cuero con servicio de confitería en tu butaca.' },
];

export function iniciarSalaVivo(raiz) {
  if (!raiz) return;
  const peli = PELICULAS.find((p) => p.estreno && p.formatos.includes('MAX')) || PELICULAS[0];
  const formato = peli.formatos.includes('MAX') ? 'MAX' : peli.formatos[0];
  let dia = 0, hora = horasDe(peli, formato).find((h) => !pasada(0, h));
  if (!hora) { dia = 1; hora = horasDe(peli, formato)[0]; }
  const clave = `${peli.id}|${dia}|${hora}|${formato}`;
  const s = vivo.sala(clave, PLANO);
  const imagen = img(peli.foto, 900);
  let zona = ZONAS[1];

  const W = 560, H = 430, n = PLANO.porFila, nf = PLANO.filas.length;
  const x0 = 54, y0 = 112, paso = 32, alto = 27;
  const xDe = (i) => x0 + i * paso + (PLANO.pasillos.filter((p) => p <= i).length) * 14;
  const yDe = (fi) => y0 + fi * alto + (fi === nf - 1 ? 10 : 0);
  const butacas = PLANO.filas.map((f, fi) => Array.from({ length: n }, (_, i) =>
    `<rect class="pb" data-id="${f}${i + 1}" x="${xDe(i)}" y="${yDe(fi)}" width="24" height="19" rx="5"/>`).join('')).join('');
  const zonasSvg = ZONAS.map((z) => {
    const a = PLANO.filas.indexOf(z.filas[0]), b = PLANO.filas.indexOf(z.filas[z.filas.length - 1]);
    const y = yDe(a) - 6, h = yDe(b) + 25 - y;
    return `<g class="pz" data-zona="${z.id}" tabindex="0" role="button" aria-label="Zona ${z.nombre}">
      <rect x="${x0 - 30}" y="${y}" width="${xDe(n - 1) + 54 - x0}" height="${h}" rx="12"/>
      <text x="${x0 - 22}" y="${y + h / 2 + 4}">${z.nombre}</text></g>`;
  }).join('');

  raiz.innerHTML = `
    <div class="bloque-cabeza"><div><p class="antetitulo"><span class="vivo-punto"></span> En vivo · ${esc(peli.titulo)} · ${DIAS[dia].corto} ${hora} · ${FORMATOS[formato].nombre}</p>
      <h2 class="titulo">La sala, en vivo</h2>
      <p class="texto">Toca una zona de FARO MAX y mira la pantalla desde ahí. Las butacas se llenan en tiempo real mientras la gente compra.</p></div></div>
    <div class="sv">
      <div class="sv-planta">
        <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planta de la sala FARO MAX">
          <defs><linearGradient id="svluz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd58a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd58a" stop-opacity="0"/></linearGradient></defs>
          <path d="M70 46 Q${W / 2} 14 ${W - 70} 46" class="sv-pantalla"/>
          <path d="M70 48 L${W - 70} 48 L${W - 20} 150 L20 150 Z" fill="url(#svluz)" opacity=".35"/>
          <text x="${W / 2}" y="74" class="sv-rot">PANTALLA DE 18 M</text>
          ${zonasSvg}
          <g class="sv-butacas">${butacas}</g>
          <text x="${W / 2}" y="${H - 12}" class="sv-rot">ENTRADA</text>
        </svg>
        <ul class="sv-leyenda"><li><i class="l-libre"></i>Libre</li><li><i class="l-elig"></i>Alguien eligiendo</li><li><i class="l-vend"></i>Vendida</li></ul>
      </div>
      <div class="sv-zona" id="sv-zona" aria-live="polite"></div>
    </div>
    <ol class="sv-feed" id="sv-feed" aria-live="polite"></ol>`;

  const pintarButacas = () => raiz.querySelectorAll('.pb').forEach((r) => {
    const id = r.dataset.id;
    r.setAttribute('class', `pb ${s.ocupadas.has(id) ? 'v' : (s.eligiendo.has(id) || s.ajenas.has(id)) ? 'e' : ''} ${zona.filas.includes(id[0]) ? 'z' : ''}`);
  });
  const pintarZona = () => {
    raiz.querySelectorAll('.pz').forEach((g) => g.classList.toggle('activa', g.dataset.zona === zona.id));
    const libres = vivo.libres(s, zona.filas.split(''));
    const total = zona.filas.length * n;
    $('#sv-zona').innerHTML = `
      ${vivo.vista(zona.foco, PLANO, imagen, `la zona ${zona.nombre}`)}
      <h3>${zona.nombre} <small>filas ${zona.filas.split('').join(', ')}</small></h3>
      <p class="texto">${zona.texto}</p>
      <div class="sv-medidor"><span style="width:${Math.round((1 - libres / total) * 100)}%"></span></div>
      <p class="sv-libres"><b>${libres}</b> de ${total} butacas libres ahora</p>
      <button class="boton boton-luz" data-funcion="${clave}">Elegir mi butaca en ${zona.nombre.toLowerCase()}</button>`;
  };
  const pintarFeed = () => {
    const items = s.historial.filter((e) => e.tipo === 'compra').slice(0, 4);
    $('#sv-feed').innerHTML = items.length ? items.map((e) => `<li><span class="vivo-punto"></span><b>${e.quien === 'Otra pestaña' ? 'Otra pestaña' : `Alguien en ${esc(e.quien)}`}</b> compró ${e.ids.length} butaca${e.ids.length > 1 ? 's' : ''} (${vivo.rango(e.ids)}) <time>${vivo.hace(e.t)}</time></li>`).join('')
      : '<li class="sv-espera"><span class="vivo-punto"></span>Esperando la próxima compra…</li>';
  };
  raiz.addEventListener('click', (e) => { const g = e.target.closest('.pz'); if (g) { zona = ZONAS.find((z) => z.id === g.dataset.zona); pintarZona(); pintarButacas(); } });
  raiz.addEventListener('keydown', (e) => { const g = e.target.closest('.pz'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); } });
  vivo.escuchar(s, (ev) => {
    pintarButacas();
    if (ev.tipo === 'compra' || ev.tipo === 'suelta') { pintarZona(); pintarFeed(); }
  });
  setInterval(pintarFeed, 5000);
  pintarButacas(); pintarZona(); pintarFeed();
  // la simulación corre solo mientras la sección está a la vista y la taquilla cerrada
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !document.getElementById('taquilla')?.open) vivo.animar(s); else if (!document.getElementById('taquilla')?.open) vivo.pausar();
  }, { threshold: 0.25 }).observe(raiz);
}
