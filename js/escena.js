// Cine Faro · recorrido 3D guiado por el scroll.
// La cámara llega a las puertas, entra a la sala, recorre el pasillo, se sienta,
// se apagan las luces y el proyector enciende la pantalla.
import * as THREE from 'three';

const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mezcla = (a, b, t) => a + (b - a) * t;

export function iniciarRecorrido({ seccion, lienzo, imagenPantalla, tituloPantalla }) {
  const capitulos = [...seccion.querySelectorAll('.capitulo')];
  const barra = document.getElementById('progreso-barra');
  const pista = document.getElementById('pista');
  const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let objetivo = 0, progreso = 0;
  const leerScroll = () => {
    const r = seccion.getBoundingClientRect();
    const recorrido = r.height - innerHeight;
    objetivo = recorrido > 0 ? Math.min(1, Math.max(0, -r.top / recorrido)) : 0;
  };
  const pintarCapas = (p) => {
    for (const c of capitulos) {
      const activo = p >= +c.dataset.desde && p < +c.dataset.hasta;
      c.classList.toggle('activo', activo);
    }
    if (barra) barra.style.height = (p * 100).toFixed(1) + '%';
    if (pista) pista.style.opacity = p > .03 ? 0 : 1;
  };
  addEventListener('scroll', leerScroll, { passive: true });
  addEventListener('resize', leerScroll);
  leerScroll();

  if (menosMovimiento || !webglDisponible()) {
    document.body.classList.add('sin-3d');
    const sinEscena = () => { progreso = objetivo; pintarCapas(menosMovimiento ? 1 : progreso); };
    addEventListener('scroll', sinEscena, { passive: true });
    sinEscena();
    return;
  }

  // ---------- Escena ----------
  const movil = innerWidth < 760;
  const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: !movil, powerPreference: 'high-performance' });
  render.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.5 : 1.75));
  render.outputColorSpace = THREE.SRGBColorSpace;
  render.toneMapping = THREE.ACESFilmicToneMapping;
  render.toneMappingExposure = 1.1;

  const escena = new THREE.Scene();
  escena.background = new THREE.Color('#040407');
  escena.fog = new THREE.FogExp2('#040407', 0.022);
  const camara = new THREE.PerspectiveCamera(movil ? 62 : 50, 1, 0.1, 120);

  // Materiales
  const mTela = new THREE.MeshStandardMaterial({ color: '#1a1420', roughness: .95 });
  const mPiso = new THREE.MeshStandardMaterial({ color: '#2a0d14', roughness: 1 });
  const mGrada = new THREE.MeshStandardMaterial({ color: '#1b0a10', roughness: .9 });
  const mButaca = new THREE.MeshStandardMaterial({ color: '#9c1a2c', roughness: .7 });
  const mButacaOscura = new THREE.MeshStandardMaterial({ color: '#5e0f1b', roughness: .8 });
  const mMetal = new THREE.MeshStandardMaterial({ color: '#2b2b33', roughness: .4, metalness: .6 });
  const mPuerta = new THREE.MeshStandardMaterial({ color: '#3a1218', roughness: .6 });

  // Sala: piso, paredes y techo
  const sala = new THREE.Group();
  escena.add(sala);
  const ANCHO = 24, FONDO_PANTALLA = -30, PARED_ATRAS = 8;
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, 60), mPiso);
  piso.rotation.x = -Math.PI / 2; piso.position.z = -10; sala.add(piso);
  const techo = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, 60), mTela);
  techo.rotation.x = Math.PI / 2; techo.position.set(0, 13, -10); sala.add(techo);
  for (const lado of [-1, 1]) {
    const pared = new THREE.Mesh(new THREE.PlaneGeometry(60, 13), mTela);
    pared.rotation.y = -lado * Math.PI / 2; pared.position.set(lado * ANCHO / 2, 6.5, -10); sala.add(pared);
  }
  // Pared trasera con el hueco de la puerta
  for (const lado of [-1, 1]) {
    const tramo = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO / 2 - 1.3, 13), mTela);
    tramo.position.set(lado * (ANCHO / 4 + .65), 6.5, PARED_ATRAS); tramo.rotation.y = Math.PI; sala.add(tramo);
  }

  const frente = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, 13), mTela);
  frente.position.set(0, 6.5, FONDO_PANTALLA - .5); sala.add(frente);

  // Paneles acústicos con luz cálida en las paredes
  const apliques = [];
  const mAplique = new THREE.MeshBasicMaterial({ color: '#ffb547' });
  for (let z = 4; z > -26; z -= 6) {
    for (const lado of [-1, 1]) {
      const a = new THREE.Mesh(new THREE.BoxGeometry(.08, 1.4, .4), mAplique.clone());
      a.position.set(lado * (ANCHO / 2 - .05), 5.2, z); sala.add(a); apliques.push(a);
    }
  }
  const luzSala = [];
  for (const z of [2, -10, -22]) {
    const l = new THREE.PointLight('#ffb062', 30, 22, 1.6);
    l.position.set(0, 10, z); escena.add(l); luzSala.push(l);
  }
  const ambiente = new THREE.HemisphereLight('#ffd9a8', '#200810', .35);
  escena.add(ambiente);

  // Pantalla, marco y telones
  const PW = 20, PH = 8.6, PY = 6.4;
  const texPantalla = crearTexturaPantalla(tituloPantalla);
  const mPantalla = new THREE.MeshBasicMaterial({ map: texPantalla, color: new THREE.Color(.06, .06, .07), toneMapped: false });
  const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), mPantalla);
  pantalla.position.set(0, PY, FONDO_PANTALLA); sala.add(pantalla);
  if (imagenPantalla) {
    new THREE.TextureLoader().load(imagenPantalla, (t) => {
      t.colorSpace = THREE.SRGBColorSpace; mPantalla.map = t; mPantalla.needsUpdate = true;
    }, undefined, () => {});
  }
  const marco = new THREE.Mesh(new THREE.PlaneGeometry(PW + .6, PH + .6), new THREE.MeshBasicMaterial({ color: '#000' }));
  marco.position.set(0, PY, FONDO_PANTALLA - .02); sala.add(marco);
  const mTelon = new THREE.MeshStandardMaterial({ color: '#8a1022', roughness: .65, side: THREE.DoubleSide });
  for (const lado of [-1, 1]) {
    const g = new THREE.PlaneGeometry(2.4, 12, 24, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 7) * .18);
    g.computeVertexNormals();
    const telon = new THREE.Mesh(g, mTelon);
    telon.position.set(lado * (PW / 2 + 1.4), 6, FONDO_PANTALLA + .3); sala.add(telon);
  }
  const cenefa = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO, 1.6, 40, 1), mTelon);
  { const pos = cenefa.geometry.attributes.position; for (let i = 0; i < pos.count; i++) pos.setZ(i, Math.sin(pos.getX(i) * 4) * .12); cenefa.geometry.computeVertexNormals(); }
  cenefa.position.set(0, PY + PH / 2 + 1.1, FONDO_PANTALLA + .4); sala.add(cenefa);
  // Luz que la pantalla refleja en la sala
  const reflejo = new THREE.PointLight('#9fc3ff', 0, 40, 1.2);
  reflejo.position.set(0, PY, FONDO_PANTALLA + 4); escena.add(reflejo);

  // Gradas y butacas
  const FILAS = 11, POR_LADO = 7, SEP = .95;
  const zFila = (f) => -19 + f * 2.15;
  const yFila = (f) => f * .32;
  const L = yFila(FILAS - 1) + .02; // altura del descanso de la entrada
  const cojin = new THREE.BoxGeometry(.78, .22, .7);
  const respaldo = new THREE.BoxGeometry(.78, .95, .16);
  const brazo = new THREE.BoxGeometry(.1, .32, .6);
  const total = FILAS * POR_LADO * 2;
  const iCojin = new THREE.InstancedMesh(cojin, mButaca, total);
  const iResp = new THREE.InstancedMesh(respaldo, mButaca, total);
  const iBrazo = new THREE.InstancedMesh(brazo, mButacaOscura, total);
  const m = new THREE.Matrix4();
  let k = 0;
  for (let f = 0; f < FILAS; f++) {
    const grada = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, yFila(f) + .02, 2.15), mGrada);
    grada.position.set(0, (yFila(f) + .02) / 2, zFila(f)); sala.add(grada);
    // escalón del pasillo con luz guía
    const guia = new THREE.Mesh(new THREE.BoxGeometry(.5, .03, .05), new THREE.MeshBasicMaterial({ color: '#ffcf7a' }));
    for (const x of [-1.05, 1.05]) { const g = guia.clone(); g.position.set(x, yFila(f) + .05, zFila(f) + 1.05); sala.add(g); }
    for (let s = 0; s < POR_LADO * 2; s++) {
      const lado = s < POR_LADO ? -1 : 1;
      const idx = s % POR_LADO;
      const x = lado * (1.55 + idx * SEP);
      const y = yFila(f) + .02;
      const z = zFila(f);
      m.makeTranslation(x, y + .45, z); iCojin.setMatrixAt(k, m);
      m.makeTranslation(x, y + .95, z + .38); iResp.setMatrixAt(k, m);
      m.makeTranslation(x + SEP / 2, y + .62, z + .05); iBrazo.setMatrixAt(k, m);
      k++;
    }
  }
  sala.add(iCojin, iResp, iBrazo);
  const dintel = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 13 - (L + 4.7)), mTela);
  dintel.position.set(0, (13 + L + 4.7) / 2, PARED_ATRAS); dintel.rotation.y = Math.PI; sala.add(dintel);
  const descanso = new THREE.Mesh(new THREE.BoxGeometry(ANCHO, L, PARED_ATRAS - 3.6), mGrada);
  descanso.position.set(0, L / 2, (PARED_ATRAS + 3.6) / 2); sala.add(descanso);

  // Cabina del proyector
  const cabina = new THREE.Mesh(new THREE.BoxGeometry(3, 1.2, .3), new THREE.MeshBasicMaterial({ color: '#05050a' }));
  cabina.position.set(0, 11, PARED_ATRAS - .1); sala.add(cabina);
  const lente = new THREE.Mesh(new THREE.CircleGeometry(.22, 24), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
  lente.position.set(0, 11, PARED_ATRAS - .3); lente.rotation.y = Math.PI; sala.add(lente);
  // Haz de luz
  const origen = new THREE.Vector3(0, 11, PARED_ATRAS - .3);
  const destino = new THREE.Vector3(0, PY, FONDO_PANTALLA + .1);
  const largo = origen.distanceTo(destino);
  const gHaz = new THREE.CylinderGeometry(.18, PW * .52, largo, 48, 1, true);
  gHaz.translate(0, -largo / 2, 0); gHaz.rotateX(-Math.PI / 2);
  const mHaz = new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, map: crearTexturaHaz() });
  const haz = new THREE.Mesh(gHaz, mHaz);
  haz.position.copy(origen); haz.lookAt(destino); sala.add(haz);
  // Polvo en el haz
  const nPolvo = movil ? 500 : 1100;
  const pPolvo = new Float32Array(nPolvo * 3);
  for (let i = 0; i < nPolvo; i++) {
    const t = Math.random();
    const r = mezcla(.2, PW * .45, t) * Math.sqrt(Math.random());
    const ang = Math.random() * Math.PI * 2;
    const p = origen.clone().lerp(destino, t);
    pPolvo.set([p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r * .45, p.z], i * 3);
  }
  const gPolvo = new THREE.BufferGeometry(); gPolvo.setAttribute('position', new THREE.BufferAttribute(pPolvo, 3));
  const mPolvo = new THREE.PointsMaterial({ color: '#fff3dc', size: .05, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const polvo = new THREE.Points(gPolvo, mPolvo); sala.add(polvo);

  // Exterior: pasillo del cine, puertas y letrero de la sala
  const pasillo = new THREE.Group(); pasillo.position.y = L; escena.add(pasillo);
  const pisoFuera = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), new THREE.MeshStandardMaterial({ color: '#111118', roughness: .35, metalness: .3 }));
  pisoFuera.rotation.x = -Math.PI / 2; pisoFuera.position.set(0, 0, PARED_ATRAS + 8); pasillo.add(pisoFuera);
  const muroFuera = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshStandardMaterial({ color: '#15121a', roughness: .8 }));
  muroFuera.position.set(0, 4.5, PARED_ATRAS + .05); pasillo.add(muroFuera);
  muroFuera.material.side = THREE.FrontSide;
  // hueco de la puerta en el muro exterior: lo tapamos con dos puertas
  const puertas = [];
  for (const lado of [-1, 1]) {
    const pivote = new THREE.Group();
    pivote.position.set(lado * 1.3, 0, PARED_ATRAS + .1);
    const hoja = new THREE.Mesh(new THREE.BoxGeometry(1.28, 4.6, .12), mPuerta);
    hoja.position.set(-lado * .64, 2.3, 0); pivote.add(hoja);
    const tirador = new THREE.Mesh(new THREE.BoxGeometry(.05, .8, .08), mMetal);
    tirador.position.set(-lado * 1.12, 2.4, .1); pivote.add(tirador);
    pasillo.add(pivote); puertas.push({ pivote, lado });
  }
  // recorte del muro exterior para que se vean las puertas
  muroFuera.geometry = muroConHueco(14, 9, 2.6, 4.7);
  // luz que se escapa por la rendija
  const rendija = new THREE.Mesh(new THREE.PlaneGeometry(.06, 4.6), new THREE.MeshBasicMaterial({ color: '#ffd28a', transparent: true, opacity: .9, toneMapped: false }));
  rendija.position.set(0, 2.3, PARED_ATRAS + .2); pasillo.add(rendija);
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: crearTexturaLetrero(), toneMapped: false, transparent: true }));
  letrero.position.set(0, 6, PARED_ATRAS + .12); pasillo.add(letrero);
  const luzLetrero = new THREE.PointLight('#ffb547', 14, 12, 1.5); luzLetrero.position.set(0, L + 6, PARED_ATRAS + 2.5); escena.add(luzLetrero);
  for (const lado of [-1, 1]) {
    const tira = new THREE.Mesh(new THREE.BoxGeometry(.06, .06, 16), new THREE.MeshBasicMaterial({ color: '#ffb547' }));
    tira.position.set(lado * 6.8, .05, PARED_ATRAS + 8); pasillo.add(tira);
  }

  // Trayecto de la cámara (posición y punto al que mira)
  const E = L + 1.7; // altura de los ojos de pie en la entrada
  const pos = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, E, 22),
    new THREE.Vector3(0, E, 15),
    new THREE.Vector3(0, E, 11),
    new THREE.Vector3(0, E + .1, 6),
    new THREE.Vector3(0, E + .3, 2),
    new THREE.Vector3(0, 4.4, -2),
    new THREE.Vector3(-.7, 3.6, -5.2),
    new THREE.Vector3(-1.55, 3.12, -5.95),
    new THREE.Vector3(-1.55, 3.1, -6.05),
    new THREE.Vector3(-1.1, 3.5, -9.2),
  ]);
  const mira = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, E + .6, 0),
    new THREE.Vector3(0, E + .4, 0),
    new THREE.Vector3(0, E, -4),
    new THREE.Vector3(0, 4, -18),
    new THREE.Vector3(0, 3.2, -22),
    new THREE.Vector3(-3, 2.4, -10),
    new THREE.Vector3(-4.5, 2.2, -9),
    new THREE.Vector3(-1, PY - .6, FONDO_PANTALLA),
    new THREE.Vector3(0, PY - .2, FONDO_PANTALLA),
    new THREE.Vector3(0, PY, FONDO_PANTALLA),
  ]);

  const ajustar = () => {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    render.setSize(w, h, false);
    camara.aspect = w / h;
    camara.fov = w / h < .8 ? 80 : 50;
    camara.updateProjectionMatrix();
  };
  addEventListener('resize', ajustar); ajustar();

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(seccion);
  const reloj = new THREE.Clock();
  const tmp = new THREE.Vector3();

  function cuadro() {
    requestAnimationFrame(cuadro);
    if (!visible) return;
    const dt = Math.min(reloj.getDelta(), .05);
    progreso += (objetivo - progreso) * Math.min(1, dt * 4.5);
    const p = progreso;
    pintarCapas(p);

    // cámara
    const t = suave(0, 1, p) * .5 + p * .5;
    pos.getPoint(Math.min(1, t), camara.position);
    mira.getPoint(Math.min(1, t), tmp);
    camara.position.y += Math.sin(reloj.elapsedTime * .7) * .02;
    camara.lookAt(tmp);

    // puertas: se abren entre .18 y .36
    const abrir = suave(.16, .36, p);
    for (const { pivote, lado } of puertas) pivote.rotation.y = -lado * abrir * 1.9;
    rendija.material.opacity = .9 * (1 - suave(.15, .24, p));

    // luces de sala: encendidas al entrar, se apagan entre .66 y .8
    const encendida = suave(.2, .38, p) * (1 - suave(.64, .8, p));
    for (const l of luzSala) l.intensity = 34 * encendida + 1.5;
    ambiente.intensity = .08 + .32 * encendida;
    for (const a of apliques) a.material.color.setRGB(1, .71, .28).multiplyScalar(.15 + .85 * encendida);
    luzLetrero.intensity = 14 * (1 - suave(.3, .45, p));

    // proyector: enciende entre .7 y .86
    const proyector = suave(.7, .86, p);
    const parpadeo = proyector > 0 && proyector < 1 ? (Math.random() > .92 ? .6 : 1) : 1;
    mHaz.opacity = .16 * proyector * parpadeo;
    mPolvo.opacity = .7 * proyector;
    const brillo = .06 + .94 * proyector * parpadeo;
    mPantalla.color.setRGB(brillo, brillo, brillo);
    reflejo.intensity = 22 * proyector;
    polvo.rotation.z = Math.sin(reloj.elapsedTime * .05) * .02;

    render.render(escena, camara);
  }
  cuadro();
}

function webglDisponible() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch { return false; }
}

function muroConHueco(w, h, hw, hh) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  const hueco = new THREE.Path();
  hueco.moveTo(-hw / 2, 0.001); hueco.lineTo(-hw / 2, hh); hueco.lineTo(hw / 2, hh); hueco.lineTo(hw / 2, 0.001); hueco.lineTo(-hw / 2, 0.001);
  s.holes.push(hueco);
  const g = new THREE.ShapeGeometry(s);
  g.translate(0, -h / 2, 0);
  return g;
}

function crearTexturaPantalla(titulo) {
  const c = document.createElement('canvas'); c.width = 1600; c.height = 688;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, c.height);
  g.addColorStop(0, '#0b2a44'); g.addColorStop(.55, '#2c6c8b'); g.addColorStop(1, '#e8c98d');
  x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
  // faro y mar
  x.fillStyle = 'rgba(255,240,200,.9)';
  x.beginPath(); x.arc(1180, 300, 160, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#0a1724';
  x.beginPath(); x.moveTo(0, 520); for (let i = 0; i <= 1600; i += 40) x.lineTo(i, 520 + Math.sin(i / 70) * 14); x.lineTo(1600, 688); x.lineTo(0, 688); x.fill();
  x.fillRect(300, 250, 70, 280); x.beginPath(); x.moveTo(290, 250); x.lineTo(380, 250); x.lineTo(335, 200); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function crearTexturaHaz() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 256;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 64, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); return t;
}

function crearTexturaLetrero() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = 'rgba(10,8,6,.9)'; x.fillRect(0, 0, 1024, 256);
  x.strokeStyle = '#ffb547'; x.lineWidth = 8; x.strokeRect(12, 12, 1000, 232);
  x.fillStyle = '#ffd58a'; x.shadowColor = '#ffb547'; x.shadowBlur = 30;
  x.font = '140px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('SALA MAX', 512, 134);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
