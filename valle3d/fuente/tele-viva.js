// (802) La tele en vivo: escenas que llevan la cámara, la luz y el día, y al acabar dejan todo como estaba. Se baja la primera vez que toca una (aparte.js); el valle solo le presta
// sus manos (`v`, de montar.js). Nada de esto se ve sin nube o sin camino: ni cortes, ni destellos, ni fotos encima.
import * as T from 'three';
export { actos, anota } from './actos.js';
import { visita } from './historia-viva.js';
import { sondea } from './tapado.js';
import { CUBRE, LETRAS, NUBE } from './aire-viva.js';
import { RUIDO, U } from './materiales.js';
import { PASOS, quienHay, rutaDelRecuerdo, sinCortar, tomaDe } from './recuerdo-ruta.js';
import { RECUERDOS } from './recuerdo-plano.js';
import { ATRAS, rotulo, sube } from './recuerdo-mundo.js';
import { cuestaAbajo, luzPorSemana } from './tele-ideas.js';
import { enLargo } from './terreno.js';
import { mezcla, paso, semilla, tope } from './util.js';

const { abs, cos, max, min, PI, sin, tan } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** La hora de la luz de un recuerdo. A qué hora se compró no se sabe, y no se inventa: es siempre la última luz de la tarde. */
export const TARDE = 16.9;

/** Lo que cubre la pantalla mientras cambia el día: un solo cuadro delante de todo, y solo mientras pasa. Cada mapa pone qué es (aire-viva.js): la neblina de la tarde, las hojas de un libro o dos paños que se cosen. */
export function laNube() {
  const u = { uK: { value: 0 }, uT: { value: 0 }, uAs: { value: 1.78 }, uAbre: { value: 0 }, uVa: { value: -1 } }, m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms: { ...U, ...u },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vP; uniform float uK, uT, uAs, uAbre, uVa, uNoche; ${RUIDO} ${CUBRE?.cabeza ?? ''}
      void main(){ vec2 q = vP*vec2(uAs, 1.); float a = 0.; vec3 c = vec3(0.);
      ${CUBRE ? `{ ${CUBRE.cuerpo} }` : `float cerca = clamp(length(vP*vec2(.92, 1.))*.76, 0., 1.), d = 0.; { ${NUBE} }
      float u = mix(1.5, -.5, uK); a = smoothstep(u - .30, u + .30, d*.62 + cerca*.44); // se cierra desde las orillas y se abre desde el centro
      a = mix(a, 1., smoothstep(.84, .98, uK))*smoothstep(0., .1, uK);`}
      c = pow(clamp(c, 0., 1.5), vec3(2.2))*mix(vec3(1.), vec3(.34, .33, .52), uNoche);
      gl_FragColor = vec4(c, a); ${FIN} }`,
  }));
  m.frustumCulled = m.visible = false;
  m.renderOrder = 90;
  m.layers.set(1);
  return Object.assign(m, {
    k: 0,
    /** Hacia dónde se va: -1, a un día de antes; 1, a uno de después. Las hojas y las costuras van para ese lado. */
    va(/** @type {number} */ s) { u.uVa.value = s; },
    pon(/** @type {number} */ k, /** @type {number} */ t, /** @type {number} */ as) {
      // Lo que se cierra no se abre igual: se sabe por dónde va porque ya tapó, o porque ya se quitó.
      if (k >= 0.999) u.uAbre.value = 1; else if (k <= 0.001) u.uAbre.value = 0;
      m.visible = k > 0.001; u.uK.value = m.k = k; u.uT.value = t; u.uAs.value = as;
    },
  });
}

/** Un trapo remendado: el paño crema con su orilla cosida, dos retazos en las esquinas y los ojales de donde cuelga. */
function trapo(k, an, al, L) {
  const az = semilla(661), M = 34, X = M, Y = 54, W = an - 2 * M, H = al - Y - M, onda = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => [mezcla(a[0], b[0], i / n) + (i % n ? (az() - 0.5) * 9 : 0), mezcla(a[1], b[1], i / n) + (i % n ? (az() - 0.5) * 9 : 0)]);
  const orilla = [...onda(18, [X, Y], [X + W, Y]), ...onda(6, [X + W, Y], [X + W, Y + H]), ...onda(18, [X + W, Y + H], [X, Y + H]), ...onda(6, [X, Y + H], [X, Y])], traza = (d) => { k.beginPath(); for (const [i, [x, y]] of orilla.entries()) { const q = an / 2 + (x - an / 2) * (1 - (2 * d) / W), z = Y + H / 2 + (y - Y - H / 2) * (1 - (2 * d) / H); if (i) k.lineTo(q, z); else k.moveTo(q, z); } k.closePath(); };
  k.save();
  k.shadowColor = 'rgba(30, 20, 52, .5)'; k.shadowBlur = 26; k.shadowOffsetY = 10;
  k.fillStyle = L.tela[0];
  traza(0);
  k.fill();
  k.shadowColor = 'transparent';
  k.clip();
  // La trama del paño, y la luz que le cae de arriba.
  k.globalAlpha = 0.10;
  k.strokeStyle = L.tela[1];
  k.lineWidth = 1.6;
  k.beginPath();
  for (let x = 0; x < an; x += 7) { k.moveTo(x, 0); k.lineTo(x, al); }
  for (let y = 0; y < al; y += 7) { k.moveTo(0, y); k.lineTo(an, y); }
  k.stroke();
  k.globalAlpha = 1;
  const g = k.createLinearGradient(0, Y, 0, Y + H);
  g.addColorStop(0, 'rgba(255, 255, 255, .35)');
  g.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
  g.addColorStop(1, 'rgba(94, 62, 40, .22)');
  k.fillStyle = g;
  k.fillRect(0, 0, an, al);
  // Dos remiendos.
  for (const [x, y, w, h, giro, c] of [[X + W - 112, Y + H - 62, 206, 150, -0.16, L.tela[2]], [X + 96, Y + 60, 210, 170, 0.14, L.tela[3]]]) {
    k.save();
    k.translate(x, y);
    k.rotate(giro);
    k.fillStyle = c;
    k.fillRect(-w / 2, -h / 2, w, h);
    k.setLineDash([20, 13]);
    k.lineWidth = 5;
    k.strokeStyle = 'rgba(255, 246, 226, .85)';
    k.strokeRect(-w / 2 + 11, -h / 2 + 11, w - 22, h - 22);
    k.restore();
  }
  k.restore();
  k.save();
  k.setLineDash([26, 17]);
  k.lineWidth = 7;
  k.lineCap = 'round';
  k.strokeStyle = L.tela[1];
  traza(20);
  k.stroke();
  k.restore();
  for (const x of [an * 0.2, an * 0.8]) { k.beginPath(); k.arc(x, Y + 26, 15, 0, 7); k.fillStyle = L.tela[1]; k.fill(); k.beginPath(); k.arc(x, Y + 26, 7, 0, 7); k.fillStyle = '#2a2140'; k.fill(); }
}
/** El lienzo de las letras: la fecha, chica, y debajo lo que pasó. Lo que rodea a las letras las separa del cielo, sea de la hora que sea. */
function escrito(titulo, fecha) {
  const L = LETRAS, c = document.createElement('canvas'), an = c.width = 2048, al = c.height = 720, k = c.getContext('2d'), letra = (p, n) => `${p} ${n}px ${L.fuente}, "${L.fuente} reserva", ${L.fuente === 'Fraunces' ? 'serif' : 'sans-serif'}`;
  if (L.tela) trapo(k, an, al, L);
  k.textAlign = 'center';
  k.textBaseline = 'alphabetic';
  k.lineJoin = 'round';
  k.font = letra(L.peso, 230);
  const t = min(250, (230 * (an - (L.tela ? 340 : 70))) / k.measureText(titulo).width);
  k.font = letra(600, 118);
  const f = min(128, (118 * (an - 160)) / k.measureText(fecha).width), y0 = L.tela ? 268 : 210, renglones = [[fecha, f, y0, 0], [titulo, t, y0 + f * 0.62 + t * 0.92, 1]];
  for (const [x, n, y, grande] of renglones) {
    k.font = letra(grande ? L.peso : 600, n);
    // Dos velos: uno oscuro, para el cielo claro, y el resplandor.
    for (const [tono, b, veces] of L.tela ? [] : [[L.sombra, n * 0.3, 2], [L.halo, n * 0.16, 1]]) { k.shadowColor = tono; k.shadowBlur = b; k.fillStyle = tono; for (let i = 0; i < veces; i++) k.fillText(x, an / 2, y); }
    k.shadowColor = 'transparent';
    k.strokeStyle = L.filo;
    k.lineWidth = n * 0.09;
    k.strokeText(x, an / 2, y);
    const g = k.createLinearGradient(0, y - n * 0.75, 0, y + n * 0.1);
    L.relleno.forEach((q, i) => g.addColorStop(i, q));
    k.fillStyle = g;
    k.fillText(x, an / 2, y);
    if (L.costura && grande) {
      // Cosidas a mano: la puntada va un poco adentro del borde.
      const s = document.createElement('canvas'), h = s.getContext('2d');
      s.width = an; s.height = al;
      Object.assign(h, { font: k.font, textAlign: 'center', textBaseline: 'alphabetic', lineJoin: 'round', fillStyle: '#000' });
      h.fillText(x, an / 2, y);
      h.globalCompositeOperation = 'source-in';
      h.setLineDash([n * 0.10, n * 0.09]);
      h.lineWidth = n * 0.08;
      h.strokeStyle = L.tela ? '#8fe0bf' : '#2b8f6c';
      h.strokeText(x, an / 2, y);
      h.globalCompositeOperation = 'destination-out';
      h.setLineDash([]);
      h.lineWidth = n * 0.05;
      h.strokeText(x, an / 2, y);
      k.drawImage(s, 0, 0);
    }
  }
  return c;
}
/** Las letras en el aire: las traen puntos de luz, que se quedan rondándolas, y se deshacen en ellos. Con `lienzo` van en otra cosa (un rótulo, un libro): lo que se lee ya viene escrito y, si `toca`, lo que tengan delante las tapa; `tinta`, qué tan clara es (−1, oscura), y `hondo(x)`, la curva de la hoja donde van. */
export function letras(titulo, fecha, altoPunto, { lienzo = null, toca = false, tinta = 225, chispa = LETRAS.chispa, hondo = null } = {}) {
  const c = lienzo ?? escrito(titulo, fecha), TELA = LETRAS.tela && !lienzo, an = 2, al = (2 * c.height) / c.width, mapa = new T.CanvasTexture(c), u = { uVa: { value: 0 }, uFuera: { value: 0 }, uAlto: altoPunto, uMapa: { value: mapa } }, G = new T.Group(), az = semilla(202);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const plana = new T.PlaneGeometry(an, al, hondo ? 48 : 1, 1), alza = (/** @type {any} */ q) => { if (hondo) for (let i = 0; i < q.count; i++) q.setZ(i, hondo(q.getX(i))); };
  alza(plana.attributes.position);
  const hoja = new T.Mesh(plana, new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: toca, uniforms: { ...U, ...u },
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; uniform sampler2D uMapa; uniform float uVa, uFuera, uTiempo; ${RUIDO}
      void main(){ vec4 c = texture2D(uMapa, vU); float n = ruido(vU*vec2(34., 12.)), llega = smoothstep(0., .13, uVa*1.2 - vU.x - .07*n), borde = 1. - smoothstep(0., .2, abs(uVa*1.2 - vU.x - .1));
      c.rgb *= 1. + 1.1*borde*step(uVa, .995) + .16*smoothstep(.10, 0., abs(fract(uTiempo*.16) *1.8 - .4 - vU.x - vU.y*.12));
      c.a *= llega*(1. - smoothstep(n*.7, n*.7 + .3, uFuera));
      gl_FragColor = c; ${FIN} }`,
  }));
  // De dónde sale cada punto: del dibujo de las letras, para que caigan justo encima.
  const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, N = 460, pos = new Float32Array(N * 3), de = new Float32Array(N * 3), k = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    let x = 0, y = 0;
    for (let n = 0; n < 400; n++) { x = Math.floor(az() * c.width); y = Math.floor(120 + az() * (c.height - 160)); const q = (y * c.width + x) * 4; if (d[q + 3] > 250 && (tinta < 0 ? d[q] < 120 : d[q] > tinta)) break; }
    pos.set([(x / c.width - 0.5) * an, (0.5 - y / c.height) * al, 0], i * 3);
    k.set([az(), az(), az(), az()], i * 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  alza(g.attributes.position);
  g.setAttribute('de', new T.BufferAttribute(de, 3));
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  const puntos = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: toca, blending: T.AdditiveBlending, uniforms: { ...U, ...u, uC: { value: new T.Vector3(...chispa) } },
    vertexShader: `attribute vec3 de; attribute vec4 k; uniform float uVa, uFuera, uTiempo, uAlto; varying float vA;
      void main(){ float x = position.x*.5 + .5, u = clamp((uVa*1.42 - x*.86 - k.x*.16)/.36, 0., 1.), e = 1. - pow(1. - u, 2.6), t = uTiempo;
        vec3 m = mix(de, position, .55) + vec3((k.y - .5)*.7, .10 + .34*k.z, (k.w - .5)*.5), p = mix(mix(de, m, e), mix(m, position, e), e);
        p += (1. - .86*e)*.10*vec3(sin(t*1.3 + k.x*40.), cos(t*1.1 + k.y*40.), 0.) + .006*vec3(sin(t*1.7 + k.z*40.), cos(t*1.9 + k.w*40.), 0.);
        float f = uFuera; p += f*f*vec3((k.y - .5)*1.1, .25 + .8*k.z, (k.w - .5)*.6);
        float queda = step(.80, k.w)*pow(.5 + .5*sin(t*(1.2 + 1.7*k.y) + k.z*40.), 6.)*.8;
        vA = smoothstep(0., .08, u)*mix(1., queda, smoothstep(.86, 1., e))*(1. - smoothstep(.45, 1., f)) + .7*smoothstep(0., .2, f)*(1. - smoothstep(.35, 1., f))*step(.4, k.w);
        vec4 q = modelViewMatrix*vec4(p, 1.); gl_Position = projectionMatrix*q; gl_PointSize = uAlto*projectionMatrix[1][1]*length(modelMatrix[0].xyz)*mix(.036, .020, e)*(.6 + .8*k.x)/-q.z; }`,
    fragmentShader: `varying float vA; uniform vec3 uC; void main(){ float r = length(gl_PointCoord*2. - 1.), n = smoothstep(.36, .10, r), h = pow(max(1. - r, 0.), 2.6); gl_FragColor = vec4(mix(uC, vec3(1.), n*.8)*(n + h*.55)*vA, 1.); ${FIN} }`,
  }));
  hoja.renderOrder = 80;
  puntos.renderOrder = 81;
  for (const o of [hoja, puntos]) { o.frustumCulled = false; o.layers.set(1); G.add(o); }
  // El trapo cuelga de dos hilos que se pierden arriba, y se mece desde ellos.
  const cuelga = new T.Group();
  if (TELA) {
    puntos.visible = false;
    const hilo = new T.Mesh(new T.PlaneGeometry(0.0075, 6), new T.MeshBasicMaterial({ color: '#1f9a72', depthTest: false, depthWrite: false, transparent: true })), y0 = (0.5 - 80 / c.height) * al;
    for (const x of [-0.6, 0.6]) { const h = x < 0 ? hilo : hilo.clone(); h.position.set(x, y0 + 3 - 3, 0); h.renderOrder = 79; h.frustumCulled = false; h.layers.set(1); cuelga.add(h); }
    hoja.position.y = -3;
    cuelga.add(hoja);
    const eje = new T.Group();
    eje.position.y = 3;
    eje.add(cuelga);
    G.add(eje);
  }
  return Object.assign(G, {
    /** Las pone en el aire, de cara a la cámara `F`: `x`, `y`, el centro en la pantalla, y `medio`, medio ancho, de -1 a 1. `sale`: los puntos del valle de donde vienen las luces. */
    coloca(F, as, [x, y], medio, lejos, sale) {
      const m = new T.Object3D(), t = tan((F.fov * PI) / 360);
      m.position.copy(F.p);
      m.lookAt(F.p.clone().multiplyScalar(2).sub(F.o)); // de espaldas: así su +z mira a la cámara
      G.quaternion.copy(m.quaternion);
      G.position.set(x * t * as * lejos, y * t * lejos, -lejos).applyQuaternion(m.quaternion).add(F.p);
      G.scale.setScalar(medio * t * as * lejos);
      G.updateMatrixWorld(true);
      this.desde(sale);
    },
    /** De qué puntos del valle salen las luces, ya puesto en su sitio. */
    desde(/** @type {any[]} */ sale) {
      const v = new T.Vector3();
      for (let i = 0; i < N; i++) G.worldToLocal(v.copy(sale[Math.floor(k[i * 4 + 1] * sale.length)])).toArray(de, i * 3);
      g.attributes.de.needsUpdate = true;
    },
    /** `va`, lo escrito; `fuera`, lo deshecho; `t`, el reloj. El trapo no se escribe: baja de sus hilos, se mece y se lo llevan para arriba. */
    pon(va, fuera, t = 0) {
      G.visible = va > 0 && fuera < 1;
      if (!TELA) { u.uVa.value = va; u.uFuera.value = fuera; return; }
      const b = 1 - va, cae = va < 1 ? b * b * b - 0.10 * sin(va * PI * 2.4) * b : 0, sube1 = fuera * fuera * (3 - 2 * fuera);
      cuelga.position.y = 1.5 * (cae + sube1);
      cuelga.rotation.z = (0.016 * sin(t * 0.9) + 0.05 * sin(va * 9) * b);
      cuelga.rotation.y = 0.05 * sin(t * 0.63 + 1);
      u.uVa.value = 1;
      u.uFuera.value = 0;
    },
    destruye() { G.removeFromParent(); mapa.dispose(); for (const o of [hoja, puntos]) { o.geometry.dispose(); o.material.dispose(); } },
  });
}
/** @param {any} v lo que presta el valle (montar.js: `prestado`) */
export function enVivo(v) {
  const nube = laNube(), luz = sube(v), reposo = { t: 0 };
  /** @type {any} */
  let letra = null, tapa = null;
  v.e.add(nube, luz);
  /** Lo que queda cuando una escena se corta: la nube que se abre, con la cámara ya suelta. */
  const seAbre = (alFin) => { let k = 1; return { pose: null, lleva: false, va(dt) { reposo.t += dt; k = max(0, k - dt / 1.5); nube.pon(k * k * (3 - 2 * k), reposo.t, v.as); if (!k) alFin?.(); return k > 0; } }; };
  const quitaLetra = () => { letra?.destruye(); letra = null; };

  /**
   * «La cámara del tiempo»: el sol corre hacia atrás, la nube cubre la pantalla y, al abrirse, es aquel día. La luz sube por el camino hasta donde él llegó, se iza su bandera y se lee la fecha.
   * `alt`, su altitud de ese día en la montaña de hoy; `semanas`, las del libro hasta entonces; `clase`, qué pasó (la primera compra, un campamento o una etapa); `bandera`, cuál se iza (0 la cabaña, 1 la torre) o -1; `aAquel` y `aHoy`, los dos cambios de día: devuelven el que hay que poner.
   */
  function recuerdo({ alt, semanas, titulo, fecha, clase, bandera = -1, aAquel, aHoy, alFin }) {
    const s = max(3, v.metro(alt)), P = PASOS, fila = RECUERDOS.reduce((a, b) => (abs(b[0] - s) < abs(a[0] - s) ? b : a)), as = v.as, casa = v.casa(), h0 = v.hora, vuelta = h0 > TARDE + 0.4 ? TARDE : TARDE - 24, de = max(0.3, s - 9), giro = fila[1], centro = as < 1.2 ? [0, 0.56] : [Math.sign(fila[8]) * min(abs(fila[8]), 0.49), fila[9]];
    let t = 0, fue = false, volvio = false, saluda = false, sono = false, corta = null, puso = false, F = tomaDe(s, fila, as), via = rutaDelRecuerdo(s, fila, as, casa), miro = false;
    const p = enLargo(s).p, haciaMi = F.p.clone().sub(p).setY(0).normalize(), derecha = new T.Vector3(haciaMi.z, 0, -haciaMi.x);
    letra = rotulo(titulo, fecha, v, { letras, escrito, clase });
    // Las luces salen del camino encendido o, si él las escribe, de la punta de su bastón.
    const sale = LETRAS.junta ? Array.from({ length: 40 }, (_, i) => enLargo(max(0, s - i * 1.1)).p.clone().setY(enLargo(max(0, s - i * 1.1)).p.y + 1.2)) : [p.clone().addScaledVector(derecha, 3.1).addScaledVector(haciaMi, 1.5).setY(p.y + 7.6)];
    v.e.add(letra);
    v.compila([letra, nube, luz]);
    v.guarda();
    const aquel = () => { fue = true; v.dia(aAquel(), de, false); v.semanas(semanas, s); v.sol(TARDE); if (bandera >= 0) v.bandera(bandera, 0); };
    const hoy = () => { volvio = true; quitaLetra(); luz.pon(0, 0, 0); if (saluda) v.saluda(false); v.sol(null); v.dia(aHoy(), null, true); v.semanas(null); };
    return {
      get pose() { return via(t); }, lleva: true, get t() { return t; }, get enAquel() { return fue && !volvio; }, get tapado() { return nube.k > 0.97; }, get F() { return F; },
      /** Algo más importante: la nube lo cubre en menos de un segundo y se queda en hoy. `ya`, cuando la cámara puede irse a otra cosa. */
      corta(ya, deUna = false) { corta ??= { k: deUna ? 1 : nube.k, t: 0, ya }; },
      va(dt) {
        t += dt;
        reposo.t += dt;
        if (corta) {
          corta.t += dt;
          // Si aún no se había ido, no hay nada que tapar.
          const k = !fue || volvio ? 1 : tope(corta.k + corta.t / 0.75);
          if (fue && !volvio) nube.pon(max(nube.k, k), reposo.t, v.as);
          if (k < 1) return true;
          const tapado = fue && !volvio;
          if (tapado) hoy(); else { quitaLetra(); v.sol(null); luz.pon(0, 0, 0); if (volvio) v.tu(v.hoy, 0, v.hoy); }
          const abre = seAbre(() => {});
          if (!tapado) nube.pon(0, 0, v.as);
          v.sigue(tapado ? abre : null, tapado);
          corta.ya?.();
          return true;
        }
        // La luz corre hacia atrás: de ahora a la tarde anterior, pasando por su noche.
        if (!fue) {
          const u = paso(P.sol, P.tapa - 0.25, t);
          if (ATRAS === 'sol') { if (u > 0) v.sol(((mezcla(h0, vuelta, u) % 24) + 24) % 24); }
          // O por el camino: lo andado se deshace desde hoy hasta el pie, y con eso se entiende para dónde se va.
          else if (u > 0) { const va = mezcla(v.hoy, 0, paso(P.sol, P.tapa, t)); v.tu(v.hoy, 0, va); luz.pon(va, paso(P.sol, P.sol + 0.5, t) * (1 - paso(P.tapa - 0.3, P.tapa, t)), reposo.t, 1); }
        }
        const sube = (a, b) => paso(a, b, t), k = max(sube(P.nube, P.tapa) * (1 - sube(P.abre, P.claro)), sube(P.nube2, P.tapa2) * (1 - sube(P.abre2, P.claro2)));
        nube.pon(k, reposo.t, v.as);
        if (!fue && t >= P.tapa) aquel();
        if (t < P.sol) nube.va(-1); else if (fue && t > P.claro && t < P.nube2) nube.va(1);
        // Con la nube aún cerrada ya se sabe quién anda por ahí a esa hora: si el borde corta a alguien, la toma se abre.
        // Se espera al mapa de lo que tapa, que llega en una décima; si se tarda, sin él.
        if (!miro && t >= P.tapa + 0.3 && ((tapa ??= sondea(v)).lista(`recuerdo ${fecha}`) || t > P.abre - 0.06)) {
          miro = true;
          // Los hermanos no se quedan quietos: de ellos cuenta por dónde andarán mientras se lee.
          const ya = v.her.irian?.(0) ?? [], ratos = [7, 9.5, 12, 14.5, 17, 19.5], luego = ya.length ? ratos.flatMap((d) => v.her.irian(d).map((q) => [q, 1.6 / ratos.length])) : [];
          const otra = sinCortar(quienHay(v.e).filter((g) => !ya.some((q) => Math.hypot(q.x - g.x, q.z - g.z) < 1.2)), s, fila, as, luego, tapa);
          if (otra !== fila) { F = tomaDe(s, otra, as); via = rutaDelRecuerdo(s, otra, as, casa); }
        }
        // Lo que se va a leer busca su claro en el valle de aquel día, con la gente que hay.
        if (miro && letra && !puso && t >= P.tapa + 0.6 && (tapa.lista(`recuerdo ${fecha}`) || t > P.brota - 0.6)) { puso = true; letra.coloca({ F, as, centro, sale, tapa, gente: [p, ...quienHay(v.e)], camino: Array.from({ length: 24 }, (_, i) => enLargo(max(0, s - i * 1.6)).p) }); }
        if (puso && letra) letra.halla(t > P.brota - 0.1);
        if (fue && !volvio) {
          // Primero sube la luz; él anda los últimos metros y llegan juntos.
          const u = tope((t - P.anda) / (P.llega - P.anda)), donde = mezcla(de, s, u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2), a = tope((t - P.luz) / (P.llega - P.luz)), va = mezcla(0, s, a < 0.5 ? 2 * a * a : 1 - (-2 * a + 2) ** 2 / 2), andando = paso(0, 0.16, u) * (1 - paso(0.82, 1, u));
          v.tu(donde, andando, min(va, donde), 0.26 + (giro - 0.08) * 0.85);
          luz.pon(min(va, donde - 0.6), paso(0, 0.6, t - P.luz) * (1 - paso(P.llega - 0.5, P.llega + 0.4, t)), reposo.t, 1);
          if (bandera >= 0) v.bandera(bandera, paso(P.llega - 0.1, P.llega + 1.6, t));
          if (t > P.llega && !sono) { sono = true; v.salta(p.clone().setY(p.y + 0.4), bandera >= 0 ? 1.9 : 1.3); }
          // Saluda de verdad, un rato sí y otro no: la patita arriba y quieta parece de estatua.
          const w = t - P.llega - 0.9, ahora = (w > 0 && w < 4.6) || (w > 7.4 && w < 11);
          if (ahora !== saluda) { saluda = ahora; v.saluda(ahora); }
          letra.pon(tope((t - P.brota) / (P.lee - P.brota)), tope((t - P.borra) / 1.9), reposo.t);
        }
        if (fue && !volvio && t >= P.tapa2) hoy();
        // Todo lo andado desde entonces: la luz sigue desde aquel punto hasta donde va hoy.
        if (volvio) { const u = paso(P.corre, P.hoy, t), va = mezcla(min(s, v.hoy), v.hoy, u); v.tu(v.hoy, 0, va); luz.pon(va, 0.9 * paso(0, 0.6, t - P.corre) * (1 - paso(P.hoy - 0.6, P.hoy, t)), reposo.t, 1 - paso(P.hoy - 0.2, P.fin - 0.5, t)); }
        if (t >= P.fin) { nube.pon(0, 0, v.as); v.sigue(null, false); alFin?.(); return false; }
        return true;
      },
    };
  }
  return { recuerdo, cuestaAbajo: (op) => cuestaAbajo(v, op), luzPorSemana: (op) => luzPorSemana(v, letras, op), visita: (op) => visita(v, { nube, luz }, op), destruye() { quitaLetra(); luz.destruye(); nube.removeFromParent(); nube.geometry.dispose(); nube.material.dispose(); } };
}
