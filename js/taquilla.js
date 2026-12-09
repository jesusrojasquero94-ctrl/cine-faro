// Cine Faro · taquilla compartida por todas las páginas (función, butacas, combos, pago y entrada con QR)
import { SALA, ENTRADAS, FORMATOS, PELICULAS, COMBOS, PLANO, EMOJI } from './datos.js';
import { $, $$, esc, usd, foto } from './comun.js';
import { img } from './datos.js';
import * as vivo from './vivo.js';
import qrcode from '../vendor/qrcode.mjs';

// ---------- Fechas y horas ----------
export const DIAS_SEM = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
export const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
export const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
export const DIAS = Array.from({ length: 5 }, (_, i) => {
  const d = new Date(hoy); d.setDate(d.getDate() + i);
  return { i, fecha: d, corto: i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : DIAS_SEM[d.getDay()], num: `${d.getDate()} ${MESES[d.getMonth()]}` };
});
export const minutos = (h) => {
  const [hm, ampm] = h.split(' ');
  let [hh, mm] = hm.split(':').map(Number);
  if (ampm.startsWith('p') && hh !== 12) hh += 12;
  if (ampm.startsWith('a') && hh === 12) hh = 0;
  return hh * 60 + mm;
};
export const pasada = (diaI, h) => {
  if (diaI !== 0) return false;
  const ahora = new Date();
  return minutos(h) < ahora.getHours() * 60 + ahora.getMinutes() + 15;
};
// Cada película no tiene todas sus horas en todos los formatos: se reparten para que la cartelera se vea real.
export const horasDe = (peli, formato) => peli.horas.filter((_, i) => peli.formatos[i % peli.formatos.length] === formato);

// ---------- Taquilla ----------
const dlg = $('#taquilla');
const NOMBRES_PASO = ['Elige tu función', 'Entradas y butacas', 'Agrega tu combo', 'Datos y pago', '¡Listo, nos vemos en la sala!'];
let T;
const nuevo = () => ({ paso: 0, peli: null, dia: 0, hora: null, formato: null, entradas: Object.fromEntries(ENTRADAS.map((e) => [e.id, 0])), butacas: new Set(), combos: {}, datos: {}, metodo: 'pagomovil', codigo: null });

export function abrir(funcion) {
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
dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; vivo.pausar(); if (T?.sala && T.paso < 4) vivo.apartar(T.sala, []); clearInterval(T?.relojApartado); });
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
    <div class="mini"><div class="afiche">${foto({ archivo: p.foto, ancho: 360, titulo: p.titulo, paleta: p.paleta, perezosa: false })}</div>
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
  c.classList.remove('cambia'); void c.offsetWidth; c.classList.add('cambia');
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
  if (T.paso === 3) { T.datos = Object.fromEntries(new FormData($('#form-pago'))); T.codigo = codigo(); if (T.sala) vivo.confirmar(T.sala); clearInterval(T.relojApartado); }
  if (T.paso === 1) vivo.pausar();
  T.paso = Math.min(4, T.paso + 1); pintarPaso();
});
$('#taquilla-atras').addEventListener('click', () => { if (T.paso === 1) vivo.pausar(); T.paso = Math.max(0, T.paso - 1); pintarPaso(); });

// Paso 1
function pasoFuncion(c) {
  c.innerHTML = `
    <p class="subtitulo">Película</p>
    <div class="elige-peli">${PELICULAS.map((p) => `<button data-peli="${p.id}" aria-pressed="${T.peli?.id === p.id}">
      <div class="afiche">${foto({ archivo: p.foto, ancho: 360, titulo: p.titulo, paleta: p.paleta })}</div><b>${esc(p.titulo)}</b></button>`).join('')}</div>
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

// Paso 2 · butacas en vivo
const claveFuncion = () => `${T.peli.id}|${T.dia}|${T.hora}|${T.formato}`;
const N_FILAS = () => PLANO.filas.length;
function vistaDesde(id) {
  const f = PLANO.filas.indexOf(id[0]), c = +id.slice(1), n = PLANO.porFila;
  const d = (f + 1) / N_FILAS();                       // 0 = pegado a la pantalla, 1 = última fila
  const off = (c - (n + 1) / 2) / (n / 2);             // -1 izquierda, 1 derecha
  const escala = (1.32 - d * 0.62).toFixed(3);
  const tx = (-off * 16).toFixed(1), ry = (off * 15).toFixed(1), ty = (-(1 - d) * 14 + 4).toFixed(1);
  const delante = Math.min(4, f);
  const filas = Array.from({ length: delante }, (_, k) => `<i style="--k:${delante - k}"></i>`).join('');
  const vip = PLANO.vip.includes(id[0]);
  const nota = f <= 1 ? 'Muy cerca: tendrás que mirar hacia arriba.' : d > 0.75 ? 'Ves toda la pantalla sin mover la cabeza.' : Math.abs(off) > 0.6 ? 'De lado: la pantalla se ve en ángulo.' : 'La mejor zona: centrada y a la altura de los ojos.';
  return `<div class="vista" aria-hidden="true"><div class="vista-escena">
      <div class="vista-pantalla" style="--s:${escala};--tx:${tx}%;--ty:${ty}%;--ry:${ry}deg;background-image:url('${img(T.peli.foto, 900)}')"></div>
      <div class="vista-filas">${filas}</div></div></div>
    <p class="vista-pie"><b>Vista desde ${id}${vip ? ' · VIP' : ''}</b> · fila ${f + 1} de ${N_FILAS()}. ${nota}</p>`;
}
function pasoButacas(c) {
  const rec = FORMATOS[T.formato].recargo;
  const s = vivo.sala(claveFuncion(), PLANO);
  T.sala = s;
  for (const b of T.butacas) if (s.ocupadas.has(b) || s.ajenas.has(b)) T.butacas.delete(b);
  const estado = (id) => s.ocupadas.has(id) ? 'ocupada' : (s.ajenas.has(id) || s.eligiendo.has(id)) ? 'apartada' : '';
  const enfoque = [...T.butacas].pop() || 'F7';
  c.innerHTML = `
    <p class="subtitulo">¿Cuántos van?</p>
    ${ENTRADAS.map((e) => `<div class="cantidad"><div><b>${e.nombre}</b><small>${usd(e.precio + rec)}</small></div>
      <div class="paso-num"><button data-menos="${e.id}" aria-label="Quitar ${e.nombre}">−</button><output>${T.entradas[e.id]}</output><button data-mas="${e.id}" aria-label="Agregar ${e.nombre}">+</button></div></div>`).join('')}
    <div class="vivo-barra" aria-live="polite"><span class="vivo-punto"></span><b>En vivo</b><span id="vivo-libres"></span><span id="vivo-evento" class="vivo-evento"></span></div>
    <div class="butacas-dos">
      <div><p class="subtitulo">Elige tus butacas</p>
      <div class="plano"><div class="pantalla">PANTALLA</div><div class="filas">
        ${PLANO.filas.map((f) => `<div class="fila"><b>${f}</b>${Array.from({ length: PLANO.porFila }, (_, i) => {
          const id = f + (i + 1);
          const vip = PLANO.vip.includes(f);
          const hueco = PLANO.pasillos.includes(i) ? '<span class="hueco"></span>' : '';
          const e = estado(id);
          return `${hueco}<button class="butaca ${vip ? 'vip' : ''} ${e}" data-butaca="${id}" aria-label="Butaca ${id}${vip ? ' VIP' : ''}${e ? ', no disponible' : ''}" aria-pressed="${T.butacas.has(id)}" ${e ? 'disabled' : ''}>${id}</button>`;
        }).join('')}<b>${f}</b></div>`).join('')}
      </div></div>
      <div class="leyenda"><span><i style="background:#2b3042"></i>Libre</span><span><i style="background:var(--luz)"></i>Tuya</span><span><i class="i-apartada"></i>Alguien la está eligiendo</span><span><i style="background:#191b24;outline:1px solid #333"></i>Vendida</span><span><i style="background:#4a1d27"></i>VIP +${usd(PLANO.recargoVip)}</span></div>
      </div>
      <div class="vista-caja" id="vista-caja">${vistaDesde(enfoque)}</div>
    </div>
    <p class="aviso" id="aviso-butacas"></p>
    <p class="apartado" id="apartado" hidden></p>`;
  const plano = $('.plano', c); plano.scrollLeft = (plano.scrollWidth - plano.clientWidth) / 2;
  const aviso = () => {
    const falta = cantEntradas() - T.butacas.size;
    $('#aviso-butacas').textContent = !cantEntradas() ? 'Agrega al menos una entrada.' : falta > 0 ? `Te falta${falta > 1 ? 'n' : ''} ${falta} butaca${falta > 1 ? 's' : ''} por elegir.` : falta < 0 ? 'Tienes más butacas que entradas.' : '¡Listo! Tus butacas quedan apartadas mientras pagas.';
  };
  const libresTxt = () => { $('#vivo-libres').textContent = `${vivo.libres(s)} de ${s.total} libres · ${s.eligiendo.size + s.ajenas.size ? `${s.eligiendo.size + s.ajenas.size} butaca${s.eligiendo.size + s.ajenas.size > 1 ? 's' : ''} en proceso de compra` : 'nadie más eligiendo ahora'}`; };
  const repintar = () => {
    $$('[data-butaca]', c).forEach((b) => {
      const id = b.dataset.butaca, e = estado(id);
      b.classList.toggle('ocupada', e === 'ocupada'); b.classList.toggle('apartada', e === 'apartada');
      b.disabled = !!e && !T.butacas.has(id);
      b.setAttribute('aria-pressed', T.butacas.has(id));
    });
    libresTxt();
  };
  // apartado de 10 minutos
  const reloj = () => {
    const p = $('#apartado'); if (!p) return;
    if (!T.butacas.size) { p.hidden = true; return; }
    T.apartadoHasta ||= Date.now() + 10 * 60000;
    const r = Math.max(0, T.apartadoHasta - Date.now());
    p.hidden = false;
    p.innerHTML = `Tus butacas <b>${ordenar(T.butacas)}</b> están apartadas para ti por <b>${Math.floor(r / 60000)}:${String(Math.floor(r / 1000) % 60).padStart(2, '0')}</b>. Nadie más las puede tomar.`;
  };
  clearInterval(T.relojApartado); T.relojApartado = setInterval(reloj, 1000);
  vivo.apartar(s, T.butacas);
  T.quitarOyente?.();
  T.quitarOyente = vivo.escuchar(s, (ev) => {
    if (!c.isConnected || T.paso !== 1) return;
    repintar();
    ev.ids.forEach((id) => { const b = c.querySelector(`[data-butaca="${id}"]`); if (b) { b.classList.remove('destello'); void b.offsetWidth; b.classList.add('destello'); } });
    const txt = ev.tipo === 'compra' ? `${ev.quien === 'Otra pestaña' ? 'Otra pestaña' : `Alguien en ${ev.quien}`} compró ${vivo.rango(ev.ids)}`
      : ev.tipo === 'mira' ? `Alguien está eligiendo ${vivo.rango(ev.ids)}`
      : ev.tipo === 'suelta' ? `Se liberó ${vivo.rango(ev.ids)}` : `Otra pestaña apartó ${vivo.rango(ev.ids)}`;
    const el = $('#vivo-evento'); el.textContent = txt; el.classList.remove('entra'); void el.offsetWidth; el.classList.add('entra');
  });
  vivo.animar(s);
  aviso(); libresTxt(); reloj();
  c.onmouseover = (e) => { const b = e.target.closest('[data-butaca]:not(:disabled)'); if (b) $('#vista-caja').innerHTML = vistaDesde(b.dataset.butaca); };
  c.onclick = (e) => {
    const mas = e.target.closest('[data-mas]'), menos = e.target.closest('[data-menos]'), but = e.target.closest('[data-butaca]');
    if (mas && cantEntradas() < 10) { T.entradas[mas.dataset.mas]++; }
    else if (menos && T.entradas[menos.dataset.menos] > 0) {
      T.entradas[menos.dataset.menos]--;
      while (T.butacas.size > cantEntradas()) T.butacas.delete([...T.butacas].pop());
    } else if (but) {
      const id = but.dataset.butaca;
      if (T.butacas.has(id)) T.butacas.delete(id);
      else { if (estado(id)) return; if (T.butacas.size >= cantEntradas()) T.entradas.general++; T.butacas.add(id); }
      $('#vista-caja').innerHTML = vistaDesde(id);
    } else return;
    if (!T.butacas.size) T.apartadoHasta = 0;
    vivo.apartar(s, T.butacas);
    $$('.paso-num output', c).forEach((o, i) => { o.textContent = T.entradas[ENTRADAS[i].id]; });
    repintar(); aviso(); reloj(); actualizar();
  };
}

// Paso 3
function pasoCombos(c) {
  c.innerHTML = `<p class="texto" style="margin-top:0">Lo retiras en la <b>barra exprés</b> mostrando tu QR, sin hacer la cola de la confitería.</p>
    <div class="combos-taquilla">${COMBOS.map((k) => `<div class="cantidad">
      <div class="ico">${EMOJI[k.cat] || '🍿'}</div>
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

