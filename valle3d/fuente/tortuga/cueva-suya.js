// (834) Las luces de la cueva de la tortuga: cada campamento alcanzado enciende un coral, con su forma, y la poza brilla sola y manda sus reflejos al techo. En el agua nada una tortuguita.
// Toma el lugar de ../cueva-suya.js.
import * as T from 'three';
import { mate } from './materiales.js';
import { aletaDeTortuguita, tortuguita } from './tortuguita.js';
import { mezcla, Modelo, semilla, tope } from './util.js';

const { sin, cos, abs, hypot, atan2 } = Math;
/** Un coral que da luz, en lugar de cada cristal: `cr.p`, `cr.n` y `cr.c` (cuál es, a qué altura va y un número por rama). La forma cambia con el campamento, así se reconocen. */
function coralVivo(cr, cual, [x, y, z, s, cuelga], menos = 1) {
  const az = semilla(90 + cual * 17), m = new Modelo(), t = s * menos * (cuelga ? 0.86 : 1); let k = 0;
  m.detalle = 1;
  const rama = (p, d, l, r, veces) => {
    const q = p.map((v, i) => v + d[i] * l), curva = [p, p.map((v, i) => mezcla(v, q[i], 0.5) + (i === 1 ? -0.05 : 0.04 * sin(cual + v * 9)) * l), q]; m.hueso = ++k;
    m.tubo(curva, (u) => r * (1 - 0.32 * u), '#ffffff', { n: 8, tramos: 6, tapas: false });
    if (!veces) { m.esfera(r * 0.98, '#ffffff', { x: q[0], y: q[1], z: q[2], n: 10 }); return; }
    m.esfera(r * 0.7, '#ffffff', { x: q[0], y: q[1], z: q[2], n: 8 });
    const n = 2 + (az() > 0.55 ? 1 : 0), g = az() * 6.28; for (let i = 0; i < n; i++) { const a = g + (i / n) * 6.28, b = [d[0] * 0.7 + cos(a) * 0.6, d[1] * 0.85 + 0.3, d[2] * 0.7 + sin(a) * 0.52], L = hypot(...b); rama(q, b.map((e) => e / L), l * (0.66 + az() * 0.16), r * 0.72, veces - 1); }
  };
  const forma = cuelga ? 4 : [0, 1, 2, 3][cual % 4];
  if (forma === 0) for (let i = 0; i < 4; i++) { const a = i * 1.62 + az(); rama([cos(a) * 0.24, 0, sin(a) * 0.24], [cos(a) * 0.4, 0.88, sin(a) * 0.36], 0.98, 0.21, 2); } // cuernos
  else if (forma === 1) for (let i = 0; i < 9; i++) { // tubos
    const a = i * 2.4, d = i ? 0.42 + 0.075 * i : 0, h = (2.7 - i * 0.2) * (0.86 + az() * 0.24), r = 0.27 - i * 0.012; m.hueso = ++k;
    m.torno([[r * 0.8, 0], [r * 0.72, h * 0.45], [r * 0.92, h * 0.86], [r * 1.22, h * 0.97], [r * 1.16, h], [r * 0.8, h * 0.95], [r * 0.6, h * 0.8]], '#ffffff', { x: cos(a) * d, z: sin(a) * d, rz: -cos(a) * 0.2 * (i ? 1 : 0), rx: sin(a) * 0.2 * (i ? 1 : 0), n: 14 });
  } else if (forma === 2) { // abanico
    const P = (a, r) => [sin(a) * r * 1.05, 0.25 + cos(a) * r, 0.16 * sin(r * 2 + a * 2)]; m.hueso = ++k; m.tubo([[0, -0.1, 0], [0, 0.5, 0]], 0.2, '#ffffff', { n: 8, tramos: 2 });
    for (let i = -5; i <= 5; i++) { m.hueso = ++k; const a = i * 0.21, R = 2.55 - abs(i) * 0.09; m.tubo([P(a * 0.4, 0.1), P(a * 0.85, R * 0.5), P(a, R)], (u) => 0.115 - 0.05 * u, '#ffffff', { n: 7, tramos: 8 }); m.esfera(0.105, '#ffffff', { x: P(a, R)[0], y: P(a, R)[1], z: P(a, R)[2], n: 8 }); }
    for (const r of [0.9, 1.4, 1.9, 2.3]) { m.hueso = ++k; m.tubo(Array.from({ length: 11 }, (_, i) => P((i - 5) * 0.2, r - abs(i - 5) * 0.03)), 0.05, '#ffffff', { n: 5, tramos: 22 }); }
  } else if (forma === 3) for (let i = 0; i < 24; i++) { // dedos de anémona
    const a = i * 2.4, d = 0.13 * i ** 0.62, abre = d * 0.72, h = 1.95 - d * 0.75 + az() * 0.35; m.hueso = ++k; const q = [cos(a) * (d + abre * 0.9), h, sin(a) * (d + abre * 0.9)];
    m.tubo([[cos(a) * d * 0.7, 0, sin(a) * d * 0.7], [cos(a) * (d + abre * 0.35), h * 0.55, sin(a) * (d + abre * 0.35)], q], (u) => 0.125 - 0.03 * u, '#ffffff', { n: 7, tramos: 7, tapas: false }); m.esfera(0.15, '#ffffff', { x: q[0], y: q[1], z: q[2], n: 9 });
  } else for (let i = 0; i < 7; i++) { // sartas que cuelgan
    const a = i * 0.9 + az() * 0.3, d = i ? 0.42 : 0, h = i ? 1.35 + az() * 0.9 : 2.75, n = Math.round(h / 0.34); m.hueso = ++k; m.tubo([[cos(a) * d, 0, sin(a) * d], [cos(a) * d * 1.15, h, sin(a) * d * 1.15]], 0.028, '#ffffff', { n: 5, tramos: 3 });
    for (let j = 1; j <= n; j++) { m.hueso = ++k; const u = j / n; m.esfera(0.075 + 0.075 * u ** 2, '#ffffff', { x: cos(a) * d * (1 + 0.15 * u), y: h * u, z: sin(a) * d * (1 + 0.15 * u), sy: 1.15, n: 9 }); }
  }
  const gira = az() * 1.2 - 0.6, cg = cos(gira), sg = sin(gira), v = cuelga ? -1 : 1;
  for (const g of m.partes) {
    const P = g.attributes.position, N = g.attributes.normal, h = g.attributes.hueso.getX(0), f = (Math.sin(h * 78.2 + cual) * 43758.5) % 1, tono = f < 0 ? f + 1 : f, I = g.index.array;
    for (let i = 0; i < I.length; i += 3) for (const j of cuelga ? [0, 2, 1] : [0, 1, 2]) { const q = I[i + j], a = P.getX(q), b = P.getY(q), c = P.getZ(q), nx = N.getX(q), nz = N.getZ(q); cr.p.push(x + (a * cg + c * sg) * t, y + v * b * t, z + (c * cg - a * sg) * t); cr.n.push(nx * cg + nz * sg, v * N.getY(q), nz * cg - nx * sg); cr.c.push(cual, tope(b / 2.8), tono); }
  }
}

/** Cambia un pedazo del sombreador; si no está, avisa. */
const cose = (t, pares) => pares.reduce((q, [a, b]) => { if (!q.includes(a)) throw new Error(`834: no está «${a}»`); return q.replace(a, b); }, t);
/** La tortuguita que nada en la poza, con luz propia muy bajita. Da la vuelta despacio, y cada tantas brazadas se deja llevar. Se arma en grande y se encoge, para que la textura de su carey salga menuda. */
const GRANDE = 2.6;
function nadadora(G, { cx, cz, rx, rz, y }) {
  const mat = mate({}, { seco: true, brillo: 'outgoingLight += diffuseColor.rgb*vec3(.34, .46, .46);' }), malla = (f) => { const m = new Modelo(); m.en({ s: GRANDE }, () => f(m)); return new T.Mesh(m.geometria(), mat); };
  const g = new T.Group(), cuerpo = malla((m) => m.en({ y: -0.19 }, () => tortuguita(m, { aletas: false }))), aletas = [-1, 1].flatMap((l) => [[0.28, 0.2, 1], [0.24, -0.27, 0.62]].map(([x, z, s]) => {
    const a = malla((m) => m.en({ s }, () => aletaDeTortuguita(m, l))); a.position.set(l * x, 0, z).multiplyScalar(GRANDE); a.rotation.order = 'YXZ'; return { a, l, atras: s < 1 };
  }));
  g.add(cuerpo, ...aletas.map((q) => q.a)); const MIDE = 1.5; g.scale.setScalar(MIDE / GRANDE); G.add(g);
  // Lo que ella mueve en el agua: una orilla clara a su alrededor, dos ondas que se abren y la estela que deja atrás.
  const uT = { value: 0 }, uF = { value: 1 }, onda = new T.Mesh(new T.PlaneGeometry(5.2, 5.2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { uT, uF }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 p; uniform float uT, uF; void main(){ float d = length((p - vec2(0., .02))/vec2(.60, .68)), o = fract(d*.62 - uT*.34), a = smoothstep(.0, .10, o)*smoothstep(.30, .13, o)*smoothstep(3.4, 1.3, d)*smoothstep(.9, 1.15, d)*.42;
      a += smoothstep(.14, .0, abs(d - 1.02 - .03*sin(atan(p.y, p.x)*7. + uT*2.2)))*.62; float v = abs(p.x) - (.42 - p.y*.34); a += uF*smoothstep(.13, .0, abs(v))*smoothstep(-.3, -.8, p.y)*smoothstep(-2.5, -1., p.y)*.5;
      if (a < .01) discard; gl_FragColor = vec4(vec3(.62, 1., .96), a); }` }));
  onda.renderOrder = 3; G.add(onda);
  const RX = rx * 0.46, RZ = rz * 0.48, W = 0.26;
  return (t) => {
    const a = t * W + 2.2, brazo = t * 2.1, fuerza = 0.55 + 0.45 * sin(t * 0.5), x = cx + cos(a) * RX, z = cz - 0.1 + sin(a) * RZ;
    g.position.set(x, y + 0.02 + 0.02 * sin(t * 1.3), z);
    g.rotation.set(0.05 * sin(t * 1.3), atan2(-sin(a) * RX, cos(a) * RZ), 0.06 * sin(t * 0.9));
    onda.position.set(x, y + 0.012, z); onda.rotation.y = g.rotation.y; uT.value = t; uF.value = fuerza;
    // La brazada: las de adelante barren hacia atrás por debajo del agua y vuelven por encima; las de atrás timonean.
    for (const { a: q, l, atras } of aletas) q.rotation.set(0, l * (atras ? 0.75 + 0.22 * fuerza * sin(brazo + (l > 0 ? 0 : 3.1)) : 0.08 + 0.4 * fuerza * cos(brazo)), l * (atras ? 0.04 : 0.1 + 0.26 * fuerza * sin(brazo)));
  };
}
export const SUYA = {
  racimo: coralVivo,
  // El coral alumbra por las puntas, y la rama se oscurece hacia el pie.
  cristal: (t) => cose(t, [['.62*pow(1. - vC.y, 1.6)', '.78*pow(vC.y, 1.5)'], ['c = vCol*(.07 + .13*vC.z);', 'c = vCol*(.16 + .05*vC.z);'], ['+ .34*vC.z) + claro*vVivo', '+ .16 + .12*vC.z) + claro*vVivo'], ['smoothstep(.54, .82, veta)*.42', 'smoothstep(.60, .86, veta)*.20']]),
  // El agua manda sus reflejos al techo: una red de luz que se mueve despacio, más viva encima de la poza. Se mide a lo largo de la bóveda, y así ni se estira en la pared ni se quiebra en el espinazo.
  pared: ({ x, cx, cz }) => `      { vec2 q = vec2(atan(vMundo.y + 1., vMundo.x - ${x}.)*8., vMundo.z)*1.05; float a = ruido(q + vec2(uTiempo*.16, uTiempo*.11)), b = ruido(q*1.7 - vec2(uTiempo*.13, uTiempo*.19) + 6.), v1 = abs(a - .5 + (b - .5)*.45), v2 = abs(b - .5 + (a - .5)*.3), re = max(smoothstep(.07, .0, v1)*smoothstep(.02, .3, v2), smoothstep(.06, .0, v2)*smoothstep(.02, .3, v1)*.8);
        float cae = exp(-pow(length((vMundo.xz - vec2(${(cx - 0.85).toFixed(2)}, ${(cz - 0.5).toFixed(2)}))/vec2(7.2, 8.)), 2.))*smoothstep(1.2, 3.2, vMundo.y); outgoingLight += (vec3(.10, .62, .58)*.5 + diffuseColor.rgb*.7)*re*cae*(.75 + .25*sin(uTiempo*.5)); }
`,
  // La poza brilla: el borde y unas nubecitas de luz que despiertan donde se mueve el agua.
  poza: ({ cx, cz, rx, rz }) => `        { vec2 pe = (p - vec2(${cx.toFixed(3)}, ${cz.toFixed(2)}))/vec2(${rx.toFixed(3)}, ${rz.toFixed(2)}); float e = length(pe) + (ruido(p*.8 + 3.) - .5)*.3, nu = ruido(p*1.1 + w*2. + uTiempo*.05), pu = azar1(floor(p*9.)), pt = length(fract(p*9.) - .5);
          c += vec3(.05, .62, .60)*(smoothstep(.62, 1.02, e)*.75 + .28*smoothstep(.45, .8, nu)) + vec3(.35, 1., .86)*step(.86, pu)*smoothstep(.28, .05, pt)*smoothstep(.35, .7, nu)*(.55 + .45*sin(uTiempo*1.3 + pu*70.)); }
`,
  cielo: ['#9db4e6', '#3a3358'],
  vive: nadadora,
};
