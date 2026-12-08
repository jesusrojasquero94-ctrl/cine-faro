// Cine Faro · cartelera, secciones y taquilla
import { SALA, ENTRADAS, FORMATOS, PELICULAS, PROXIMAMENTE, COMBOS, SALAS, MEMBRESIAS, PLANO } from './datos.js';
import qrcode from '../vendor/qrcode.mjs';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const usd = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
const EMOJI = { 'combo-faro': '🍿', 'combo-pareja': '🍿', 'combo-nino': '🧃', 'cotufa-caramelo': '🍯', tequenos: '🧀', nachos: '🌮', refresco: '🥤', agua: '💧' };

// ---------- Imágenes con respaldo ----------
// Si una foto de Higgsfield todavía no está en la carpeta img/, se dibuja un afiche con los colores de la película.
function afiche({ src, titulo, sub = '', paleta = ['#111', '#333', '#999'], alt, perezosa = true }) {
  const estilo = `--c1:${paleta[0]};--c2:${paleta[1]};--c3:${paleta[2]}`;
  return `<img src="${src}" alt="${esc(alt || titulo)}" ${perezosa ? 'loading="lazy"' : ''} data-titulo="${esc(titulo)}" data-sub="${esc(sub)}" data-estilo="${estilo}">`;
}
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement)) return;
  if (img.dataset.titulo !== undefined) {
    const d = document.createElement('div');
    d.className = 'afiche-generado';
    d.setAttribute('style', img.dataset.estilo);
    d.setAttribute('role', 'img');
    d.setAttribute('aria-label', img.alt);
    d.innerHTML = `${img.dataset.titulo ? `<span>${esc(img.dataset.titulo)}</span>` : ''}${img.dataset.sub ? `<em>${esc(img.dataset.sub)}</em>` : ''}`;
    img.replaceWith(d);
  } else if (img.dataset.respaldo) {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;font-size:120px';
    d.textContent = '🍿';
    img.replaceWith(d);
  }
}, true);

// ---------- Fechas y horas ----------
const DIAS_SEM = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
const DIAS = Array.from({ length: 5 }, (_, i) => {
  const d = new Date(hoy); d.setDate(d.getDate() + i);
  return { i, fecha: d, corto: i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : DIAS_SEM[d.getDay()], num: `${d.getDate()} ${MESES[d.getMonth()]}` };
});
const minutos = (h) => {
  const [hm, ampm] = h.split(' ');
  let [hh, mm] = hm.split(':').map(Number);
  if (ampm.startsWith('p') && hh !== 12) hh += 12;
  if (ampm.startsWith('a') && hh === 12) hh = 0;
  return hh * 60 + mm;
};
const pasada = (diaI, h) => {
  if (diaI !== 0) return false;
  const ahora = new Date();
  return minutos(h) < ahora.getHours() * 60 + ahora.getMinutes() + 15;
};
// Cada película no tiene todas sus horas en todos los formatos: se reparten para que la cartelera se vea real.
const horasDe = (peli, formato) => peli.horas.filter((_, i) => peli.formatos[i % peli.formatos.length] === formato);

// ---------- Cartelera ----------
const filtro = { dia: 0, formato: 'todos' };
function pintarFiltros() {
  $('#dias').innerHTML = DIAS.map((d) => `<button class="ficha" role="tab" aria-selected="${d.i === filtro.dia}" data-dia="${d.i}">${d.corto}<small>${d.num}</small></button>`).join('');
  const formatos = ['todos', ...Object.keys(FORMATOS)];
  $('#filtro-formatos').innerHTML = formatos.map((f) => `<button class="ficha" aria-pressed="${f === filtro.formato}" data-formato="${f}">${f === 'todos' ? 'Todos' : FORMATOS[f].nombre}</button>`).join('');
}
function pintarCartelera() {
  const lista = PELICULAS.filter((p) => filtro.formato === 'todos' || p.formatos.includes(filtro.formato));
  $('#lista-peliculas').innerHTML = lista.length ? lista.map((p) => {
    const formatos = filtro.formato === 'todos' ? p.formatos : [filtro.formato];
    const horas = formatos.flatMap((f) => horasDe(p, f).map((h) => ({ h, f }))).sort((a, b) => minutos(a.h) - minutos(b.h));
    return `<article class="peli">
      <button class="afiche" data-abrir-taquilla="${p.id}" aria-label="Comprar entradas para ${esc(p.titulo)}">
        ${p.estreno ? '<span class="sello">Estreno</span>' : ''}<span class="clasif">${p.clasif}</span>
        ${afiche({ src: `img/cartelera/${p.id}.webp`, titulo: p.titulo, sub: p.genero, paleta: p.paleta, alt: `Afiche de ${p.titulo}` })}
      </button>
      <div>
        <h3>${esc(p.titulo)}</h3>
        <p class="datos">${esc(p.genero)} · ${Math.floor(p.duracion / 60)} h ${p.duracion % 60} min · ${esc(p.idioma)}</p>
      </div>
      <div class="chips">${p.formatos.map((f) => `<span class="chip-formato ${f === 'MAX' || f === '4D' ? 'max' : ''}">${FORMATOS[f].nombre}</span>`).join('')}</div>
      <div class="horas">${horas.map(({ h, f }) => `<button class="hora ${pasada(filtro.dia, h) ? 'pasada' : ''}" data-funcion="${p.id}|${filtro.dia}|${h}|${f}">${h.replace(' p. m.', ' pm').replace(' a. m.', ' am')}<small>${FORMATOS[f].nombre}</small></button>`).join('')}</div>
    </article>`;
  }).join('') : '<p class="vacio">No hay funciones en ese formato este día.</p>';
}
$('#dias').addEventListener('click', (e) => { const b = e.target.closest('[data-dia]'); if (!b) return; filtro.dia = +b.dataset.dia; pintarFiltros(); pintarCartelera(); });
$('#filtro-formatos').addEventListener('click', (e) => { const b = e.target.closest('[data-formato]'); if (!b) return; filtro.formato = b.dataset.formato; pintarFiltros(); pintarCartelera(); });

// ---------- Otras secciones ----------
$('#lista-proximas').innerHTML = PROXIMAMENTE.map((p) => `<article class="proxima">
  ${afiche({ src: `img/cartelera/${p.id}.webp`, titulo: '', paleta: p.paleta, alt: `Imagen de ${p.titulo}` })}
  <div class="info"><div><h3>${esc(p.titulo)}</h3><p>${esc(p.genero)} · Estreno ${esc(p.fecha)}</p></div>
  ${p.preventa ? `<a class="boton boton-luz" href="https://wa.me/${SALA.whatsapp}?text=${encodeURIComponent(`Hola, quiero la preventa de ${p.titulo} en Cine Faro.`)}" target="_blank" rel="noopener">Preventa</a>` : '<span class="chip-formato">Pronto</span>'}</div>
</article>`).join('');

$('#lista-combos').innerHTML = COMBOS.map((c) => `<article class="combo ${c.destacado ? 'destacado' : ''}">
  <div class="foto"><img src="img/confiteria/${c.img}.webp" alt="${esc(c.nombre)}" loading="lazy" onerror="this.replaceWith(document.createTextNode('${EMOJI[c.id] || '🍿'}'))"></div>
  <h3>${esc(c.nombre)}</h3><p>${esc(c.detalle)}</p><span class="precio">${usd(c.precio)}</span>
</article>`).join('');

$('#lista-salas').innerHTML = SALAS.map((s) => `<article class="sala">
  ${afiche({ src: `img/salas/${s.img}.webp`, titulo: '', paleta: ['#120a0e', '#5a1424', '#ffb547'], alt: `Sala ${s.nombre}` })}
  <div class="info"><h3>${esc(s.nombre)}</h3><p>${esc(s.detalle)}</p></div>
</article>`).join('');

$('#lista-planes').innerHTML = MEMBRESIAS.map((m) => `<article class="plan ${m.destacado ? 'destacado' : ''}">
  <h3>${esc(m.nombre)}</h3><p class="precio">${esc(m.precio)}</p>
  <ul>${m.puntos.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
  <a class="boton ${m.destacado ? 'boton-luz' : 'boton-hueco'}" href="https://wa.me/${SALA.whatsapp}?text=${encodeURIComponent(`Hola, quiero afiliarme a ${m.nombre} de Cine Faro.`)}" target="_blank" rel="noopener">Afiliarme</a>
</article>`).join('');

$('#direccion').textContent = SALA.direccion + ' · ' + SALA.ciudad;
$('#horario').textContent = SALA.horario;
$('#whatsapp-general').href = `https://wa.me/${SALA.whatsapp}?text=${encodeURIComponent('Hola, tengo una pregunta sobre Cine Faro.')}`;

$('#form-evento').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const texto = `Hola, quiero cotizar un evento privado en Cine Faro.\nNombre: ${f.get('nombre')}\nTipo: ${f.get('tipo')}\nFecha: ${f.get('fecha')}\nPersonas: ${f.get('personas')}`;
  open(`https://wa.me/${SALA.whatsapp}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
});

// Barra superior sólida al salir del recorrido
const barraSup = $('#barra');
const revisarBarra = () => barraSup.classList.toggle('solida', scrollY > innerHeight * .5);
addEventListener('scroll', revisarBarra, { passive: true }); revisarBarra();

// ---------- Taquilla ----------
const dlg = $('#taquilla');
const NOMBRES_PASO = ['Elige tu función', 'Entradas y butacas', 'Agrega tu combo', 'Datos y pago', '¡Listo, nos vemos en la sala!'];
let T;
const nuevo = () => ({ paso: 0, peli: null, dia: filtro.dia, hora: null, formato: null, entradas: Object.fromEntries(ENTRADAS.map((e) => [e.id, 0])), butacas: new Set(), combos: {}, datos: {}, metodo: 'pagomovil', codigo: null });

function abrir(funcion) {
  T = nuevo();
  if (funcion) {
    const [peli, dia, hora, formato] = funcion.split('|');
    T.peli = PELICULAS.find((p) => p.id === peli) || null;
    if (dia !== undefined) { T.dia = +dia; T.hora = hora; T.formato = formato; T.entradas.general = 2; T.paso = 1; }
  }
  pintarPaso();
  dlg.showModal();
  document.documentElement.style.overflow = 'hidden';
}
dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; });
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
$('#taquilla-cerrar').addEventListener('click', () => dlg.close());
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-abrir-taquilla]');
  if (a) { abrir(a.dataset.abrirTaquilla || null); return; }
  const h = e.target.closest('[data-funcion]');
  if (h && !dlg.contains(h)) abrir(h.dataset.funcion);
});

const ordenar = (set) => [...set].sort((a, b) => a[0].localeCompare(b[0]) || a.slice(1) - b.slice(1)).join(', ');
const cantEntradas = () => Object.values(T.entradas).reduce((a, b) => a + b, 0);
function cuentas() {
  const recargo = T.formato ? FORMATOS[T.formato].recargo : 0;
  const lineas = [];
  for (const e of ENTRADAS) if (T.entradas[e.id]) lineas.push([`${T.entradas[e.id]} × ${e.nombre}`, T.entradas[e.id] * (e.precio + recargo)]);
  const vip = [...T.butacas].filter((b) => PLANO.vip.includes(b[0])).length;
  if (vip) lineas.push([`${vip} × butaca VIP`, vip * PLANO.recargoVip]);
  for (const c of COMBOS) if (T.combos[c.id]) lineas.push([`${T.combos[c.id]} × ${c.nombre}`, T.combos[c.id] * c.precio]);
  const n = cantEntradas();
  if (n) lineas.push(['Cargo por servicio', n * .5]);
  return { lineas, total: lineas.reduce((a, [, v]) => a + v, 0) };
}

function pintarResumen() {
  const { lineas, total } = cuentas();
  const p = T.peli;
  $('#resumen').innerHTML = p ? `
    <div class="mini"><div class="afiche">${afiche({ src: `img/cartelera/${p.id}.webp`, titulo: p.titulo, paleta: p.paleta, perezosa: false })}</div>
    <div><h3>${esc(p.titulo)}</h3><p style="margin:0;color:var(--tenue)">${p.clasif} · ${p.duracion} min</p></div></div>
    ${T.hora ? `<div class="linea"><span>${DIAS[T.dia].corto}, ${DIAS[T.dia].num}</span><b>${T.hora}</b></div><div class="linea"><span>${FORMATOS[T.formato].sala}</span><b>${FORMATOS[T.formato].nombre}</b></div>` : ''}
    ${T.butacas.size ? `<div class="linea"><span>Butacas</span><b>${ordenar(T.butacas)}</b></div>` : ''}
    <div style="margin-top:10px">${lineas.map(([n, v]) => `<div class="linea"><span>${esc(n)}</span><span>${usd(v)}</span></div>`).join('')}</div>
    <div class="linea total"><span>Total</span><span>${usd(total)}</span></div>` : '<p style="color:var(--tenue)">Elige una película para empezar.</p>';
  $('#total-movil').textContent = total ? `Total ${usd(total)}` : '';
}

function pintarPaso() {
  $('#taquilla-titulo').textContent = NOMBRES_PASO[T.paso];
  $('#taquilla-paso-nombre').textContent = `Paso ${T.paso + 1} de 5`;
  $$('#pasos li').forEach((li, i) => { li.className = i < T.paso ? 'hecho' : i === T.paso ? 'actual' : ''; });
  const c = $('#taquilla-contenido');
  [pasoFuncion, pasoButacas, pasoCombos, pasoPago, pasoListo][T.paso](c);
  $('#taquilla-atras').style.visibility = T.paso === 0 || T.paso === 4 ? 'hidden' : 'visible';
  $('#taquilla-seguir').style.display = T.paso === 4 ? 'none' : '';
  c.scrollTop = 0;
  actualizar();
}
function actualizar() {
  pintarResumen();
  const seguir = $('#taquilla-seguir');
  const ok = [
    () => T.peli && T.hora,
    () => cantEntradas() > 0 && T.butacas.size === cantEntradas(),
    () => true,
    () => $('#form-pago')?.checkValidity(),
  ][T.paso]?.() ?? false;
  seguir.disabled = !ok;
  seguir.textContent = T.paso === 3 ? `Pagar ${usd(cuentas().total)}` : T.paso === 2 && !Object.values(T.combos).some(Boolean) ? 'Seguir sin combo' : 'Continuar';
}
$('#taquilla-seguir').addEventListener('click', () => {
  if (T.paso === 3) { T.datos = Object.fromEntries(new FormData($('#form-pago'))); T.codigo = codigo(); }
  T.paso = Math.min(4, T.paso + 1); pintarPaso();
});
$('#taquilla-atras').addEventListener('click', () => { T.paso = Math.max(0, T.paso - 1); pintarPaso(); });

// Paso 1
function pasoFuncion(c) {
  c.innerHTML = `
    <p class="subtitulo">Película</p>
    <div class="elige-peli">${PELICULAS.map((p) => `<button data-peli="${p.id}" aria-pressed="${T.peli?.id === p.id}">
      <div class="afiche">${afiche({ src: `img/cartelera/${p.id}.webp`, titulo: p.titulo, paleta: p.paleta })}</div><b>${esc(p.titulo)}</b></button>`).join('')}</div>
    ${T.peli ? `<p class="subtitulo">Día</p>
    <div class="dias" style="justify-content:flex-start">${DIAS.map((d) => `<button class="ficha" aria-selected="${d.i === T.dia}" data-tdia="${d.i}">${d.corto}<small>${d.num}</small></button>`).join('')}</div>
    <p class="subtitulo">Hora y formato</p>
    ${T.peli.formatos.map((f) => `<div class="grupo-formato"><h4><span class="chip-formato ${f === 'MAX' || f === '4D' ? 'max' : ''}">${FORMATOS[f].nombre}</span><small style="color:var(--tenue);font-weight:500">${FORMATOS[f].sala}${FORMATOS[f].recargo ? ` · +${usd(FORMATOS[f].recargo)} por entrada` : ''}</small></h4>
      <div class="horas">${horasDe(T.peli, f).map((h) => `<button class="hora ${pasada(T.dia, h) ? 'pasada' : ''}" aria-pressed="${T.hora === h && T.formato === f}" data-thora="${h}|${f}">${h}</button>`).join('')}</div></div>`).join('')}` : ''}`;
  c.onclick = (e) => {
    const p = e.target.closest('[data-peli]'); if (p) { T.peli = PELICULAS.find((x) => x.id === p.dataset.peli); T.hora = T.formato = null; pasoFuncion(c); actualizar(); return; }
    const d = e.target.closest('[data-tdia]'); if (d) { T.dia = +d.dataset.tdia; T.hora = null; pasoFuncion(c); actualizar(); return; }
    const h = e.target.closest('[data-thora]'); if (h) { [T.hora, T.formato] = h.dataset.thora.split('|'); if (!cantEntradas()) T.entradas.general = 2; pasoFuncion(c); actualizar(); }
  };
}

// Paso 2
function ocupadas() {
  // Ocupación de muestra, siempre igual para la misma función
  let s = [...`${T.peli.id}${T.dia}${T.hora}${T.formato}`].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);
  const azar = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const set = new Set();
  for (const f of PLANO.filas) for (let n = 1; n <= PLANO.porFila; n++) {
    const centro = Math.abs(n - PLANO.porFila / 2) < 4 && 'DEFGH'.includes(f);
    if (azar() < (centro ? .5 : .22)) set.add(f + n);
  }
  return set;
}
function pasoButacas(c) {
  const rec = FORMATOS[T.formato].recargo;
  const ocup = ocupadas();
  for (const b of T.butacas) if (ocup.has(b)) T.butacas.delete(b);
  c.innerHTML = `
    <p class="subtitulo">¿Cuántos van?</p>
    ${ENTRADAS.map((e) => `<div class="cantidad"><div><b>${e.nombre}</b><small>${usd(e.precio + rec)}</small></div>
      <div class="paso-num"><button data-menos="${e.id}" aria-label="Quitar ${e.nombre}">−</button><output>${T.entradas[e.id]}</output><button data-mas="${e.id}" aria-label="Agregar ${e.nombre}">+</button></div></div>`).join('')}
    <p class="subtitulo">Elige tus butacas</p>
    <div class="plano"><div class="pantalla">PANTALLA</div><div class="filas">
      ${PLANO.filas.map((f) => `<div class="fila"><b>${f}</b>${Array.from({ length: PLANO.porFila }, (_, i) => {
        const id = f + (i + 1);
        const vip = PLANO.vip.includes(f);
        const hueco = PLANO.pasillos.includes(i) ? '<span class="hueco"></span>' : '';
        return `${hueco}<button class="butaca ${vip ? 'vip' : ''} ${ocup.has(id) ? 'ocupada' : ''}" data-butaca="${id}" aria-label="Butaca ${id}${vip ? ' VIP' : ''}${ocup.has(id) ? ', ocupada' : ''}" aria-pressed="${T.butacas.has(id)}" ${ocup.has(id) ? 'disabled' : ''}>${i + 1}</button>`;
      }).join('')}<b>${f}</b></div>`).join('')}
    </div>
    <div class="leyenda"><span><i style="background:#2b3042"></i>Libre</span><span><i style="background:var(--luz)"></i>Tuya</span><span><i style="background:#191b24;outline:1px solid #333"></i>Ocupada</span><span><i style="background:#4a1d27"></i>VIP reclinable (+${usd(PLANO.recargoVip)})</span></div></div>
    <p class="aviso" id="aviso-butacas"></p>`;
  const plano = $('.plano', c); plano.scrollLeft = (plano.scrollWidth - plano.clientWidth) / 2;
  const aviso = () => {
    const falta = cantEntradas() - T.butacas.size;
    $('#aviso-butacas').textContent = !cantEntradas() ? 'Agrega al menos una entrada.' : falta > 0 ? `Te falta${falta > 1 ? 'n' : ''} ${falta} butaca${falta > 1 ? 's' : ''} por elegir.` : falta < 0 ? 'Tienes más butacas que entradas: quita alguna.' : '¡Perfecto! Puedes continuar.';
  };
  aviso();
  c.onclick = (e) => {
    const mas = e.target.closest('[data-mas]'), menos = e.target.closest('[data-menos]'), but = e.target.closest('[data-butaca]');
    if (mas && cantEntradas() < 10) { T.entradas[mas.dataset.mas]++; }
    else if (menos && T.entradas[menos.dataset.menos] > 0) {
      T.entradas[menos.dataset.menos]--;
      while (T.butacas.size > cantEntradas()) T.butacas.delete([...T.butacas].pop());
    } else if (but) {
      const id = but.dataset.butaca;
      if (T.butacas.has(id)) T.butacas.delete(id);
      else { if (T.butacas.size >= cantEntradas()) T.entradas.general++; T.butacas.add(id); }
    } else return;
    $$('.paso-num output', c).forEach((o, i) => { o.textContent = T.entradas[ENTRADAS[i].id]; });
    $$('[data-butaca]', c).forEach((b) => b.setAttribute('aria-pressed', T.butacas.has(b.dataset.butaca)));
    aviso(); actualizar();
  };
}

// Paso 3
function pasoCombos(c) {
  c.innerHTML = `<p class="texto" style="margin-top:0">Lo retiras en la <b>barra exprés</b> mostrando tu QR, sin hacer la cola de la confitería.</p>
    <div class="combos-taquilla">${COMBOS.map((k) => `<div class="cantidad">
      <div class="ico"><img src="img/confiteria/${k.img}.webp" alt="" onerror="this.replaceWith(document.createTextNode('${EMOJI[k.id] || '🍿'}'))"></div>
      <div class="nombre"><b>${esc(k.nombre)} · ${usd(k.precio)}</b><small>${esc(k.detalle)}</small></div>
      <div class="paso-num"><button data-cmenos="${k.id}" aria-label="Quitar ${esc(k.nombre)}">−</button><output>${T.combos[k.id] || 0}</output><button data-cmas="${k.id}" aria-label="Agregar ${esc(k.nombre)}">+</button></div></div>`).join('')}</div>`;
  c.onclick = (e) => {
    const mas = e.target.closest('[data-cmas]'), menos = e.target.closest('[data-cmenos]');
    if (!mas && !menos) return;
    const id = (mas || menos).dataset[mas ? 'cmas' : 'cmenos'];
    T.combos[id] = Math.max(0, Math.min(9, (T.combos[id] || 0) + (mas ? 1 : -1)));
    (mas || menos).parentElement.querySelector('output').textContent = T.combos[id];
    actualizar();
  };
}

// Paso 4
const METODOS = {
  pagomovil: { n: 'Pago Móvil', d: 'En bolívares a tasa BCV del día', i: 'En la versión real aquí aparecen el banco, la cédula y el teléfono de la sala, y la referencia se valida sola.' },
  zelle: { n: 'Zelle', d: 'En dólares', i: 'En la versión real aquí aparece el correo Zelle de la sala y la confirmación llega en minutos.' },
  tarjeta: { n: 'Tarjeta', d: 'Débito o crédito', i: 'En la versión real se abre la pasarela de pago de la sala. Este sitio no guarda datos de tarjetas.' },
  taquilla: { n: 'En taquilla', d: 'Pagas al llegar', i: 'Tus butacas quedan apartadas hasta 30 minutos antes de la función.' },
};
function pasoPago(c) {
  const d = T.datos;
  c.innerHTML = `<form id="form-pago" autocomplete="on">
    <p class="subtitulo">Tus datos</p>
    <div class="campos">
      <label class="campo ancho">Nombre y apellido<input name="nombre" required autocomplete="name" value="${esc(d.nombre || '')}"></label>
      <label class="campo">Cédula<input name="cedula" required inputmode="numeric" pattern="[VEve]?-?[0-9.]{6,11}" placeholder="V-12345678" value="${esc(d.cedula || '')}"></label>
      <label class="campo">Teléfono (WhatsApp)<input name="telefono" required type="tel" autocomplete="tel" placeholder="0414 123 4567" value="${esc(d.telefono || '')}"></label>
      <label class="campo ancho">Correo<input name="correo" type="email" autocomplete="email" placeholder="opcional" value="${esc(d.correo || '')}"></label>
    </div>
    <p class="subtitulo">¿Cómo pagas?</p>
    <div class="metodos">${Object.entries(METODOS).map(([k, m]) => `<label class="metodo"><input type="radio" name="metodo" value="${k}" ${T.metodo === k ? 'checked' : ''}><span><b>${m.n}</b><small>${m.d}</small></span></label>`).join('')}</div>
    <p class="instruccion" id="instruccion">${METODOS[T.metodo].i}</p>
    <p class="instruccion"><b>Demo:</b> no se cobra nada. Al pagar verás tu entrada con QR.</p>
  </form>`;
  const f = $('#form-pago');
  f.addEventListener('input', () => { T.metodo = f.metodo.value; $('#instruccion').textContent = METODOS[T.metodo].i; actualizar(); });
  f.addEventListener('submit', (e) => { e.preventDefault(); if (f.checkValidity()) $('#taquilla-seguir').click(); });
}

// Paso 5
function codigo() {
  const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  return 'FARO-' + Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => a[b % a.length]).join('');
}
function pasoListo(c) {
  const p = T.peli, dia = DIAS[T.dia], butacas = ordenar(T.butacas);
  const combos = COMBOS.filter((k) => T.combos[k.id]).map((k) => `${T.combos[k.id]} ${k.nombre}`).join(', ');
  const qr = qrcode(0, 'M');
  qr.addData(`CINEFARO|${T.codigo}|${p.id}|${dia.fecha.toISOString().slice(0, 10)}|${T.hora}|${T.formato}|${butacas}`);
  qr.make();
  const texto = `Hola Cine Faro 🎬 Esta es mi compra:\n${p.titulo} (${FORMATOS[T.formato].nombre})\n${dia.corto} ${dia.num}, ${T.hora} · ${FORMATOS[T.formato].sala}\nButacas: ${butacas}${combos ? `\nCombos: ${combos}` : ''}\nTotal: ${usd(cuentas().total)} · ${METODOS[T.metodo].n}\nCódigo: ${T.codigo}\nA nombre de: ${T.datos.nombre}`;
  c.innerHTML = `<p class="confeti">✓ Compra confirmada (demo). Te enviamos la entrada por WhatsApp.</p>
    <div class="boleto">
      <div class="cuerpo">
        <p class="antetitulo" style="color:#a3172d">Cine Faro · ${FORMATOS[T.formato].sala}</p>
        <h3>${esc(p.titulo)}</h3>
        <dl>
          <div><dt>Fecha</dt><dd>${dia.corto} ${dia.num}</dd></div>
          <div><dt>Hora</dt><dd>${T.hora}</dd></div>
          <div><dt>Formato</dt><dd>${FORMATOS[T.formato].nombre}</dd></div>
          <div><dt>Butacas</dt><dd>${butacas}</dd></div>
          <div><dt>Entradas</dt><dd>${cantEntradas()}</dd></div>
          <div><dt>A nombre de</dt><dd>${esc(T.datos.nombre.split(' ')[0])}</dd></div>
        </dl>
        ${combos ? `<p style="margin:14px 0 0;font-size:14px"><b>Barra exprés:</b> ${esc(combos)}</p>` : ''}
      </div>
      <div class="qr"><img src="${qr.createDataURL(4, 8)}" alt="Código QR de la entrada ${T.codigo}"><span class="codigo">${T.codigo}</span>Muéstralo en la entrada</div>
    </div>
    <div class="listo-acciones">
      <a class="boton boton-luz" href="https://wa.me/${SALA.whatsapp}?text=${encodeURIComponent(texto)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
      <button class="boton boton-hueco" id="btn-ics">Agregar al calendario</button>
      <button class="boton boton-hueco" onclick="print()">Imprimir</button>
      <button class="boton boton-hueco" id="btn-otra">Comprar otra</button>
    </div>`;
  $('#btn-otra').onclick = () => { T = nuevo(); pintarPaso(); };
  $('#btn-ics').onclick = () => {
    const ini = new Date(dia.fecha); const m = minutos(T.hora); ini.setHours(Math.floor(m / 60), m % 60);
    const fin = new Date(ini.getTime() + p.duracion * 60000);
    const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Cine Faro//ES', 'BEGIN:VEVENT', `UID:${T.codigo}@cinefaro`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(ini)}`, `DTEND:${f(fin)}`, `SUMMARY:${p.titulo} · Cine Faro`, `LOCATION:${SALA.direccion}, ${SALA.ciudad}`, `DESCRIPTION:Butacas ${butacas} · Código ${T.codigo}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = `cine-faro-${T.codigo}.ics`; a.click();
  };
}

// ---------- Arranque ----------
pintarFiltros();
pintarCartelera();
(document.fonts?.ready || Promise.resolve()).then(() => import('./escena.js')).then(({ iniciarRecorrido }) => {
  const estreno = PELICULAS.find((p) => p.estreno);
  iniciarRecorrido({ seccion: $('#recorrido'), lienzo: $('#escena'), imagenPantalla: 'img/pantalla.webp', tituloPantalla: estreno.titulo });
}).catch((e) => { console.warn('Recorrido 3D no disponible', e); document.body.classList.add('sin-3d'); });
