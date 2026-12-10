// Cine Faro · partes comunes a todas las páginas: barra, pie, imágenes y utilidades
import { SALA, img } from './datos.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const usd = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
export const wa = (texto) => `https://wa.me/${SALA.whatsapp}?text=${encodeURIComponent(texto)}`;

// Foto de Higgsfield con respaldo: si no carga, se dibuja un afiche con la paleta indicada
export function foto({ archivo, ancho = 900, titulo = '', sub = '', paleta = ['#120a0e', '#5a1424', '#ffb547'], alt = '', perezosa = true }) {
  const estilo = `--c1:${paleta[0]};--c2:${paleta[1]};--c3:${paleta[2]}`;
  const src = img(archivo, ancho) || 'data:,';
  return `<img src="${src}" alt="${esc(alt || titulo)}" ${perezosa ? 'loading="lazy"' : 'fetchpriority="high"'} decoding="async" data-titulo="${esc(titulo)}" data-sub="${esc(sub)}" data-estilo="${estilo}">`;
}
document.addEventListener('error', (e) => {
  const im = e.target;
  if (!(im instanceof HTMLImageElement) || im.dataset.titulo === undefined) return;
  const d = document.createElement('div');
  d.className = 'afiche-generado';
  d.setAttribute('style', im.dataset.estilo);
  d.setAttribute('role', 'img');
  d.setAttribute('aria-label', im.alt);
  d.innerHTML = `${im.dataset.titulo ? `<span>${esc(im.dataset.titulo)}</span>` : ''}${im.dataset.sub ? `<em>${esc(im.dataset.sub)}</em>` : ''}`;
  im.replaceWith(d);
}, true);

const PAGINAS = [
  ['cartelera.html', 'Cartelera'],
  ['confiteria.html', 'Confitería'],
  ['salas.html', 'Salas'],
  ['promociones.html', 'Promociones'],
  ['club.html', 'Faro Club'],
  ['eventos.html', 'Eventos'],
  ['contacto.html', 'Contacto'],
];
const actual = location.pathname.split('/').pop() || 'faro.html';

const LOGO = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M17 6h6l2 6h-10z" fill="currentColor"/><path d="M15 13h10l3 21H12z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M14.2 21h11.6M13.3 28h13.4" stroke="currentColor" stroke-width="2"/><path d="M25 8l13-5v10zM15 8L2 3v10z" fill="currentColor" opacity=".35"/></svg>`;

document.body.insertAdjacentHTML('afterbegin', `
<a class="saltar" href="#contenido">Ir al contenido</a>
<header class="barra ${document.body.dataset.pagina === 'inicio' ? '' : 'solida fija'}" id="barra">
  <a class="marca" href="faro.html" aria-label="Cine Faro, inicio">${LOGO}<span>CINE<b>FARO</b></span></a>
  <nav class="menu" id="menu" aria-label="Principal">
    ${PAGINAS.map(([h, t]) => `<a href="${h}" ${actual === h || (h === 'cartelera.html' && actual === 'pelicula.html') ? 'aria-current="page"' : ''}>${t}</a>`).join('')}
    <button class="boton boton-luz solo-movil" data-abrir-taquilla>Comprar entradas</button>
  </nav>
  <button class="boton boton-luz" data-abrir-taquilla>Comprar entradas</button>
  <button class="hamburguesa" id="hamburguesa" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu"><span></span><span></span></button>
</header>`);

document.body.insertAdjacentHTML('beforeend', `
<footer class="pie">
  <div class="pie-columnas">
    <div><a class="marca" href="faro.html">${LOGO}<span>CINE<b>FARO</b></span></a><p>${esc(SALA.direccion)}<br>${esc(SALA.ciudad)}<br>${esc(SALA.horario)}</p></div>
    <div><b>Cine</b>${PAGINAS.slice(0, 4).map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>
    <div><b>Para ti</b>${PAGINAS.slice(4).map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>
    <div><b>Escríbenos</b><a href="${wa('Hola, tengo una pregunta sobre Cine Faro.')}" target="_blank" rel="noopener">WhatsApp</a><a href="contacto.html#preguntas">Preguntas frecuentes</a></div>
  </div>
  <p class="aviso-demo"><b>Esto es una demostración.</b> Las películas, horarios, precios y pagos son inventados: no se venden entradas ni se procesan pagos. Las imágenes son recreaciones generadas con inteligencia artificial (Higgsfield).</p>
  <p class="aviso-demo">Sitio desarrollado por <a href="https://qiuagency.com" target="_blank" rel="noopener">Qiu Agency</a>, de Qiu Capital Group C.A. RIF: J508801920.</p>
</footer>
<dialog class="taquilla" id="taquilla" aria-labelledby="taquilla-titulo">
  <div class="taquilla-caja">
    <header class="taquilla-cabeza">
      <div><p class="antetitulo" id="taquilla-paso-nombre">Paso 1 de 5</p><h2 id="taquilla-titulo">Elige tu función</h2></div>
      <button class="cerrar" id="taquilla-cerrar" aria-label="Cerrar">×</button>
    </header>
    <ol class="pasos" id="pasos" aria-hidden="true"><li>Función</li><li>Butacas</li><li>Combos</li><li>Pago</li><li>Listo</li></ol>
    <div class="taquilla-cuerpo"><div class="taquilla-paso" id="taquilla-contenido"></div><aside class="resumen" id="resumen" aria-live="polite"></aside></div>
    <footer class="taquilla-pie"><button class="boton boton-hueco" id="taquilla-atras">Atrás</button><p class="total-movil" id="total-movil"></p><button class="boton boton-luz" id="taquilla-seguir">Continuar</button></footer>
  </div>
</dialog>`);

// Menú en el teléfono
const ham = $('#hamburguesa');
ham.addEventListener('click', () => {
  const abierto = document.body.classList.toggle('menu-abierto');
  ham.setAttribute('aria-expanded', abierto);
});
$('#menu').addEventListener('click', (e) => { if (e.target.closest('a, button')) document.body.classList.remove('menu-abierto'); });

// Barra transparente sobre el recorrido del inicio y sólida al bajar
const barra = $('#barra');
if (document.body.dataset.pagina === 'inicio') {
  const revisar = () => barra.classList.toggle('solida', scrollY > innerHeight * .5);
  addEventListener('scroll', revisar, { passive: true }); revisar();
}
