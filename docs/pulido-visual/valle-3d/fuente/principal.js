// El valle en tres dimensiones: arma la escena, la mueve y atiende los controles.
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { agua, UA } from './agua.js';
import { caminoEncendido, halos, refugios, rio } from './camino.js';
import { cielo, nubes, UC, UN } from './cielo.js';
import { F, HORIZONTE, OJO } from './encuadre.js';
import { LISTAS, mezclaHoras } from './horas.js';
import { vidaDelAgua } from './laguna.js';
import { lejania } from './lejania.js';
import { LAMPARAS, U } from './materiales.js';
import { pueblo } from './pueblo.js';
import { materialSuelo } from './suelo.js';
import { altura, camino, mallaTerreno, rellanos, tuIndice } from './terreno.js';
import { tren, viaducto } from './tren.js';
import { mezcla, paso, tope } from './util.js';
import { vegetacion } from './vegetacion.js';
import { vida } from './vida.js';

const $ = (s) => document.querySelector(s), raiz = document.documentElement, q = new URLSearchParams(location.search);
const lienzo = $('#lienzo'), aviso = $('#aviso');
const reposo = matchMedia('(prefers-reduced-motion: reduce)');
const FOTO = q.has('foto'); // un solo cuadro, para las capturas
const espera = () => new Promise((f) => (FOTO ? f() : requestAnimationFrame(() => setTimeout(f, 0))));

let r;
try {
  r = new T.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' });
} catch {
  raiz.dataset.estado = 'sin';
  aviso.textContent = 'Este navegador no puede mostrar la escena en 3D: hace falta WebGL, con la aceleración por hardware activada.';
}
if (r) arranca();

async function arranca() {
  r.toneMapping = T.CustomToneMapping;
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  r.shadowMap.autoUpdate = false;
  r.info.autoReset = false;
  await espera();
  const e = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 4, 4200), cerca = new Set();
  /** Lo pequeño no hace falta en el espejo del agua. */
  const sinEspejo = (...l) => l.forEach((o) => o.traverse((h) => { if (!h.isLight) h.layers.set(1); }));
  e.add(cielo(), nubes());
  const suelo = new T.Mesh(mallaTerreno(), materialSuelo());
  suelo.castShadow = suelo.receiveShadow = true;
  const ref = refugios(), enc = caminoEncendido(), ri = rio();
  e.add(suelo, lejania(), enc, ri, ref.malla, ref.vidrio, ref.banderas, halos(ref.halos, '#ffb04a', 0.6));
  await espera();
  const veg = vegetacion();
  e.add(veg);
  await espera();
  const pue = pueblo();
  e.add(pue);
  await espera();
  const via = viaducto(), tr = tren(), lag = vidaDelAgua(), osos = vida();
  e.add(via, tr, lag, osos.grupo, halos([via.userData.farol], '#ffb04a', 0.6));
  sinEspejo(pue, osos.grupo, ref.vidrio, ...veg.userData.menudo);
  const lago = agua(16, 16);
  e.add(lago);
  cam.layers.enable(1);
  lago.getReflectionCamera(cam).layers.set(0);
  [[-47.6, 4.5, 95.6, 13], [-36.9, 4.5, 95.7, 13], [-29.1, 4.5, 95.6, 13], [-22.4, 4.5, 97.3, 13], [-55.6, 4.5, 107.5, 13], [-19.2, 4.5, 105.4, 12], [-44.2, 3.3, 96.6, 9], [-36.9, 4.5, 70, 14],
    ...['cabana', 'torre', 'cumbre'].map((k) => [rellanos[k].x, rellanos[k].y + 2.6, rellanos[k].z + 2.6, 9]), via.userData.farol.map((v, i) => (i === 3 ? 10 : v)), lag.userData.farol, ...osos.faroles].forEach((l, i) => LAMPARAS[i].set(...l));

  const sol = new T.DirectionalLight('#fff', 3), cen = new T.HemisphereLight('#fff', '#888', 1), rel = new T.DirectionalLight('#fff', 0.4);
  sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  Object.assign(sol.shadow.camera, { left: -125, right: 125, top: 95, bottom: -75, near: 10, far: 520 });
  sol.shadow.normalBias = 0.3;
  sol.shadow.bias = -0.0004;
  sol.shadow.radius = 2.4;
  sol.target.position.set(0, 5, 45);
  rel.position.set(-0.7, 0.35, 0.6);
  e.add(sol, sol.target, cen, rel);

  // ── La hora ──
  function ilumina(h) {
    h.cielo.forEach((c, i) => UC[`c${i}`].value.copy(c));
    UC.uAstro.value.copy(h.astro); UC.uHalo.value.copy(h.halo); UC.uHaloF.value = h.haloF; UC.uAstroR.value = h.astroR; UC.uEstrellas.value = h.estrellas; UC.uLuna.value = paso(0.6, 0.85, h.noche);
    UN.uNube.value.copy(h.nube); UN.uNubeS.value.copy(h.nubeS);
    for (const [k, v] of [['uAgua', 'agua'], ['uAguaBaja', 'aguaBaja'], ['uBrillo', 'brillo'], ['uRio', 'rio'], ['uRioBajo', 'rioBajo'], ['uEspuma', 'espuma']]) UA[k].value.copy(h[v]);
    sol.color.copy(h.luz); sol.intensity = h.luzF; sol.position.copy(sol.target.position).addScaledVector(h.luzDe, 260);
    cen.color.copy(h.cenit); cen.groundColor.copy(h.suelo); cen.intensity = h.cenitF; rel.color.copy(h.relleno); rel.intensity = h.rellenoF;
    U.uNiebla.value.copy(h.niebla); U.uNieblaSol.value.copy(h.nieblaSol); U.uNieblaD.value = h.nieblaD; U.uSolVista.value.copy(h.astroEn); U.uNoche.value = h.noche; U.uFaroles.value = h.faroles; U.uLuz.value.copy(h.luz); U.uLuzDe.value.copy(h.luzDe); U.uTinte.value.copy(h.tinte);
  }
  let hora = LISTAS[q.get('hora')] ? q.get('hora') : 'tarde', deHora = null, aHora = null, tHora = 1, actual = LISTAS[hora];
  ilumina(actual);
  const marca = () => {
    raiz.dataset.hora = hora;
    document.querySelectorAll('[data-pon-hora]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ponHora === hora)));
  };
  marca();
  function cambiaHora(k) {
    if (k === hora) return;
    deHora = mezclaHoras(actual, actual, 0);
    aHora = LISTAS[k];
    hora = k;
    tHora = 0;
    marca();
    pide();
  }

  // ── La cámara ──
  let an = 1, al = 1, as = 1;
  const grados = (t) => (2 * Math.atan(t) * 180) / Math.PI;
  function portada() {
    // A lo ancho, el encuadre de la app; en vertical, la montaña al centro y más cielo.
    const H = as >= 1.6 ? Math.max(1710 / as, 890) : (1710 * (as / 1.6) ** 0.65) / as, cx = mezcla(1085, 875, paso(0.5, 1.6, as)), cy = 872 + Math.max(0, H - 1069) * 0.42 - H / 2;
    return { p: OJO.clone(), o: new T.Vector3(((cx - 960) / F) * 160, OJO.y + ((HORIZONTE - cy) / F) * 160, 60), fov: grados(H / 2 / F), aire: 1 };
  }
  const cu = rellanos.cumbre, tu = camino[tuIndice()].p;
  const VISTAS = {
    cumbre: { p: [cu.x - 3.5, cu.y - 0.4, 50], o: [cu.x + 0.6, cu.y - 2.6, 8], fov: 27 },
    tu: { p: [tu.x - 7, tu.y + 5.5, tu.z + 31], o: [tu.x - 0.5, tu.y + 3.6, tu.z], fov: 32 },
    plaza: { p: [-35, 10.5, 133], o: [-37.2, 3.1, 100], fov: 34 },
    laguna: { p: [33, 8.2, 121], o: [36.6, 1.5, 95], fov: 36 },
    tren: { p: [-70, 15, 70], o: [-60, 6.3, 30], fov: 40 },
  };
  const vista = (k) => {
    const v = VISTAS[k];
    if (!v) return portada();
    const ancho = Math.max(1, (k === 'plaza' || k === 'tren' ? 1.5 : 1.05) / as);
    return { p: new T.Vector3(...v.p), o: new T.Vector3(...v.o), fov: Math.min(75, grados(Math.tan((v.fov * Math.PI) / 360) * ancho)), aire: 0.3 };
  };
  let cual = VISTAS[q.get('vista')] ? q.get('vista') : 'portada', pose = vista(cual), deP = null, aP = null, tP = 1, dura = 1, libre = false;
  const raton = new T.Vector2(), suave = new T.Vector2(), ctl = new OrbitControls(cam, lienzo);
  Object.assign(ctl, { enabled: false, enableDamping: true, dampingFactor: 0.07, minPolarAngle: 0.72, maxPolarAngle: 1.53, minAzimuthAngle: -0.95, maxAzimuthAngle: 0.95, minDistance: 14, maxDistance: 175, zoomSpeed: 0.7, rotateSpeed: 0.55, panSpeed: 0.7, screenSpacePanning: false, zoomToCursor: true });
  ctl.addEventListener('change', () => pide());
  const marcaVista = () => {
    document.querySelectorAll('[data-vista]').forEach((b) => b.setAttribute('aria-pressed', String(!libre && b.dataset.vista === cual)));
    $('#libre').setAttribute('aria-pressed', String(libre));
    raiz.dataset.vista = libre ? 'libre' : cual;
  };
  function ve(k) {
    if (libre) {
      libre = ctl.enabled = false;
      pose = { p: cam.position.clone(), o: ctl.target.clone(), fov: cam.fov, aire: 0 };
    }
    cual = k;
    deP = pose;
    aP = vista(k);
    dura = reposo.matches ? 0.01 : 1.1 + Math.min(1.1, deP.p.distanceTo(aP.p) / 120);
    tP = 0;
    marcaVista();
    pide();
  }
  function suelta() {
    if (libre) return ve('portada');
    libre = ctl.enabled = true;
    tP = 1;
    ctl.target.copy(pose.o);
    if (cual === 'portada') {
      // Desde la portada se gira alrededor de la falda, no de un punto en el aire.
      const d = pose.o.clone().sub(cam.position).normalize();
      ctl.target.copy(cam.position).addScaledVector(d, 172);
      if (as < 1) ctl.maxDistance = 230;
    }
    ctl.update();
    di('Arrastra para girar, rueda o pellizco para acercarte y botón derecho para moverte.');
    marcaVista();
    pide();
  }
  const LIM = new T.Box3(new T.Vector3(-85, 0, 10), new T.Vector3(75, 52, 118));
  function encuadra(dt) {
    if (libre) {
      ctl.target.clamp(LIM.min, LIM.max);
      ctl.update(dt);
      const y = altura(cam.position.x, cam.position.z) + 2.2;
      if (cam.position.y < y) {
        cam.position.y = y;
        cam.lookAt(ctl.target);
      }
      return;
    }
    if (tP < 1) {
      tP = Math.min(1, tP + dt / dura);
      const k = tP < 0.5 ? 4 * tP ** 3 : 1 - (-2 * tP + 2) ** 3 / 2;
      pose = { p: deP.p.clone().lerp(aP.p, k), o: deP.o.clone().lerp(aP.o, k), fov: mezcla(deP.fov, aP.fov, k), aire: mezcla(deP.aire, aP.aire, k) };
    }
    const m = reposo.matches ? 0 : 1, a = 1 - Math.exp(-dt * 3.2);
    suave.lerp(raton, a);
    // Un vaivén mínimo, para que el volumen se note sin tocar nada.
    const vx = (suave.x * 5.2 + Math.sin(reloj * 0.16) * 0.9) * pose.aire * m, vy = (-suave.y * 1.7 + Math.sin(reloj * 0.11) * 0.25) * pose.aire * m;
    cam.position.set(pose.p.x + vx, Math.max(pose.p.y + vy, altura(pose.p.x + vx, pose.p.z) + 1.5), pose.p.z);
    if (cam.fov !== pose.fov) {
      cam.fov = pose.fov;
      cam.updateProjectionMatrix();
    }
    cam.lookAt(pose.o);
  }

  // ── Rótulos ──
  const ROT = [['#r100', rellanos.cabana, [-0.6, 6.6, 0]], ['#r1m', rellanos.torre, [-6.2, 6.4, 0]], ['#r10m', rellanos.cumbre, [-9.8, 5.2, 0]], ['#rtu', tu, [6.2, 5.4, 0]]].map(([s, p, d]) => ({ n: $(s), p: p.clone().add(new T.Vector3(...d)) }));
  const v3 = new T.Vector3();
  function rotula() {
    const ver = cual === 'portada' && !libre && tP >= 0.5 ? 1 : 0;
    raiz.dataset.rotulos = String(ver);
    if (!ver) return;
    for (const { n, p } of ROT) {
      v3.copy(p).project(cam);
      n.style.transform = `translate(-50%, -50%) translate(${((v3.x * 0.5 + 0.5) * an).toFixed(1)}px, ${((0.5 - v3.y * 0.5) * al).toFixed(1)}px)`;
    }
  }

  // ── Tamaño y calidad ──
  let nivel = 0;
  const NIVELES = [[1, 2], [0.85, 3], [0.7, 4]]; // [resolución, cada cuántos cuadros se rehacen el espejo y las sombras]
  function mide() {
    an = innerWidth;
    al = innerHeight;
    as = an / al;
    const dpr = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (an * al))) * NIVELES[nivel][0];
    r.setPixelRatio(dpr);
    r.setSize(an, al, false);
    lago.getRenderTarget().setSize(Math.round(Math.min(1280, an * 0.55)), Math.round(Math.min(1280, al * 0.55)));
    cam.aspect = as;
    cam.updateProjectionMatrix();
    if (!libre) {
      if (tP < 1) aP = vista(cual);
      else pose = vista(cual);
    }
    espejo = 0;
    pide();
  }
  let espejo = 0, cuadro = 0;
  const refleja = lago.onBeforeRender;
  lago.onBeforeRender = (...a) => {
    if (espejo <= 0) refleja.apply(lago, a);
  };

  // ── El bucle ──
  let reloj = +(q.get('t') || 0), antes = 0, pedido = false, viva = true, ventana = 0, n60 = 0, lentos = 0, fps = 0;
  const pide = () => {
    if (!pedido && !FOTO && viva) {
      pedido = true;
      requestAnimationFrame(pinta);
    }
  };
  function mueve() {
    U.uTiempo.value = reloj;
    tr.userData.mueve(reloj);
    lag.userData.mueve(reloj);
    osos.anima(reloj, [suave.x, suave.y], reposo.matches);
  }
  function pinta(ahora) {
    pedido = false;
    const real = antes ? (ahora - antes) / 1000 : 0.016, dt = Math.min(0.05, real);
    antes = ahora;
    const quieto = reposo.matches && !FOTO;
    if (!quieto) reloj += dt;
    if (tHora < 1) {
      tHora = Math.min(1, tHora + dt / (quieto ? 0.01 : 2.4));
      actual = mezclaHoras(deHora, aHora, paso(0, 1, tHora));
      ilumina(actual);
    }
    encuadra(dt);
    mueve();
    const cada = NIVELES[nivel][1];
    cuadro++;
    // Las sombras y el espejo se turnan: nunca caen en el mismo cuadro.
    r.shadowMap.needsUpdate = quieto || cuadro % cada === 0;
    espejo = quieto || cuadro % cada === 1 % cada || tP < 1 ? 0 : 1;
    r.info.reset();
    r.render(e, cam);
    rotula();
    if (real < 0.5) {
      ventana += real;
      if (++n60 === 60) {
        fps = 60 / ventana;
        // Si el equipo no llega, baja un poco la resolución antes que perder fluidez.
        lentos = fps < 42 ? lentos + 1 : 0;
        if (lentos >= 3 && nivel < 2 && !q.has('fijo')) {
          nivel++;
          lentos = 0;
          mide();
        }
        ventana = n60 = 0;
      }
    }
    if (!datos.hidden && cuadro % 12 === 0) escribe();
    if (!quieto || tHora < 1 || tP < 1) pide();
  }
  const datos = $('#datos'), num = (x) => x.toLocaleString('en-US');
  let maxC = 0, maxT = 0;
  function escribe() {
    maxC = Math.max(maxC * 0.98, r.info.render.calls);
    maxT = Math.max(maxT * 0.98, r.info.render.triangles);
    datos.textContent = `${reposo.matches ? 'en reposo' : `${fps.toFixed(0)} fps`} · ${num(Math.round(maxC))} llamadas · ${num(Math.round(maxT))} triángulos · ${r.domElement.width} × ${r.domElement.height} · calidad ${3 - nivel}/3`;
  }

  // ── Controles ──
  let tDi = 0;
  function di(t) {
    const n = $('#dice');
    n.textContent = t;
    n.dataset.ver = '1';
    clearTimeout(tDi);
    tDi = setTimeout(() => delete n.dataset.ver, 3600);
  }
  document.querySelectorAll('[data-pon-hora]').forEach((b) => b.addEventListener('click', () => cambiaHora(b.dataset.ponHora)));
  document.querySelectorAll('[data-vista]').forEach((b) => b.addEventListener('click', () => ve(b.dataset.vista)));
  $('#libre').addEventListener('click', suelta);
  const llena = () => (document.fullscreenElement ? document.exitFullscreen() : raiz.requestFullscreen?.())?.catch?.(() => {});
  $('#pantalla').addEventListener('click', llena);
  if (!document.fullscreenEnabled) $('#pantalla').hidden = true;
  document.addEventListener('fullscreenchange', () => $('#pantalla').setAttribute('aria-pressed', String(!!document.fullscreenElement)));
  addEventListener('keydown', (ev) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = ev.key.toLowerCase();
    if (k === 'i') {
      datos.hidden = !datos.hidden;
      escribe();
    } else if (k === 'f') llena();
    else if (k === 'h') raiz.dataset.limpio = raiz.dataset.limpio ? '' : '1';
    else if (k === 'escape' && (libre || cual !== 'portada')) ve('portada');
    else if ('123'.includes(k)) cambiaHora(['dia', 'tarde', 'noche'][k - 1]);
  });
  addEventListener('pointermove', (ev) => {
    if (ev.pointerType === 'mouse') raton.set((ev.clientX / an) * 2 - 1, 1 - (ev.clientY / al) * 2);
  });
  document.addEventListener('pointerleave', () => raton.set(0, 0));
  // Tocar un osito: saluda y dice quién es.
  const quien = (x, y) => {
    let mejor = null, d0 = 1e9;
    for (const s of osos.todos) {
      const c = osos.cabeza(s, 0.5), lejos = c.distanceTo(cam.position), rad = ((s.alto * 0.62) / lejos / Math.tan((cam.fov * Math.PI) / 360)) * (al / 2) + 6;
      v3.copy(c).project(cam);
      const d = Math.hypot((v3.x * 0.5 + 0.5) * an - x, (0.5 - v3.y * 0.5) * al - y);
      if (d < rad && lejos < d0) [mejor, d0] = [s, lejos];
    }
    return mejor;
  };
  let aqui = null;
  lienzo.addEventListener('pointerdown', (ev) => (aqui = [ev.clientX, ev.clientY]));
  lienzo.addEventListener('pointerup', (ev) => {
    if (!aqui || Math.hypot(ev.clientX - aqui[0], ev.clientY - aqui[1]) > 6) return;
    const s = quien(ev.clientX, ev.clientY);
    if (!s) return;
    s.toque = reloj;
    di(s.nombre);
    pide();
  });
  let tCur = 0;
  lienzo.addEventListener('pointermove', (ev) => {
    if (ev.pointerType !== 'mouse' || ev.timeStamp - tCur < 80) return;
    tCur = ev.timeStamp;
    lienzo.style.cursor = quien(ev.clientX, ev.clientY) ? 'pointer' : libre ? 'grab' : '';
  });
  document.addEventListener('visibilitychange', () => {
    viva = !document.hidden;
    antes = 0;
    pide();
  });
  lienzo.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    viva = false;
    raiz.dataset.estado = 'sin';
    aviso.textContent = 'La tarjeta gráfica se detuvo. Recarga la página para volver al valle.';
  });
  addEventListener('resize', mide);
  reposo.addEventListener('change', () => pide());

  mide();
  marcaVista();
  if (q.has('limpio')) raiz.dataset.limpio = '1';
  if (FOTO) {
    encuadra(9);
    if (q.get('ver')) {
      const v = q.get('ver').split(',').map(Number);
      cam.position.set(...v.slice(0, 3));
      cam.lookAt(...v.slice(3, 6));
      cam.fov = v[6] || cam.fov;
      cam.updateProjectionMatrix();
    }
    mueve();
    r.shadowMap.needsUpdate = true;
    r.info.reset();
    r.render(e, cam);
    rotula();
    raiz.dataset.foto = '1';
    raiz.dataset.estado = 'listo';
    window.listo = { calls: r.info.render.calls, triangles: r.info.render.triangles, ms: Math.round(performance.now()), fps: 0 };
    return;
  }
  // Se compila todo antes de levantar el telón: así el primer movimiento ya es fluido.
  await r.compileAsync(e, cam).catch(() => {});
  pinta(performance.now());
  raiz.dataset.estado = 'listo';
  window.listo = { calls: r.info.render.calls, triangles: r.info.render.triangles, ms: Math.round(performance.now()) };
  void tope;
  void cerca;
}
