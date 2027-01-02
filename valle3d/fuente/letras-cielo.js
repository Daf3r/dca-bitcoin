// (802) Las letras que se leen en el cielo con los faroles de cada semana (tele-ideas.js). De qué son lo dice cada mapa (aire-viva.js).
import * as T from 'three';
import { LETRAS } from './aire-viva.js';
import { RUIDO, U } from './materiales.js';
import { mezcla, semilla } from './util.js';

const { min, PI, sin, tan } = Math, FIN = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';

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
/** Las letras en el aire: las traen puntos de luz, que se quedan rondándolas, y se deshacen en ellos. */
export function letras(titulo, fecha, altoPunto) {
  const c = escrito(titulo, fecha), TELA = LETRAS.tela, an = 2, al = (2 * c.height) / c.width, mapa = new T.CanvasTexture(c), u = { uVa: { value: 0 }, uFuera: { value: 0 }, uAlto: altoPunto, uMapa: { value: mapa } }, G = new T.Group(), az = semilla(202);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const hoja = new T.Mesh(new T.PlaneGeometry(an, al), new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms: { ...U, ...u },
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
    for (let n = 0; n < 400; n++) { x = Math.floor(az() * c.width); y = Math.floor(120 + az() * (c.height - 160)); const q = (y * c.width + x) * 4; if (d[q + 3] > 250 && d[q] > 225) break; }
    pos.set([(x / c.width - 0.5) * an, (0.5 - y / c.height) * al, 0], i * 3);
    k.set([az(), az(), az(), az()], i * 4);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('de', new T.BufferAttribute(de, 3));
  g.setAttribute('k', new T.BufferAttribute(k, 4));
  const puntos = new T.Points(g, new T.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { ...U, ...u, uC: { value: new T.Vector3(...LETRAS.chispa) } },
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
  const propias = [hoja, puntos];
  for (const o of propias) { o.frustumCulled = false; o.layers.set(1); G.add(o); }
  // El trapo cuelga de dos hilos que se pierden arriba, y se mece desde ellos.
  const cuelga = new T.Group();
  if (TELA) {
    puntos.visible = false;
    const hilo = new T.Mesh(new T.PlaneGeometry(0.0075, 6), new T.MeshBasicMaterial({ color: '#1f9a72', depthTest: false, depthWrite: false, transparent: true })), y0 = (0.5 - 80 / c.height) * al;
    propias.push(hilo); // La copia comparte la forma y el material. Basta soltarlos una vez.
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
    destruye() { G.removeFromParent(); mapa.dispose(); for (const o of propias) { o.geometry.dispose(); o.material.dispose(); } },
  });
}
