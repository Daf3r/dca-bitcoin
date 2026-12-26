// «El volcán y el pueblo de teja»: tres composiciones, en bloques. `m-volcan-a`, el volcán que rebosa; `m-volcan-b`, el que florece; `m-volcan-c`, el agua de la A con las flores de la B.
// El pueblo es el de hoy, tal cual: lo que le falta está dicho en LA-MONTANA.md.
import { readFileSync } from 'node:fs';
import { LUGARES } from './volcan-lugares.mjs';
import { orillaDelVolcan } from './volcan-orilla.mjs';
import { fiestasEnElVolcan } from './volcan-fiestas.mjs';
import { SOMBRA_LIGERA } from './sombra-ligera.mjs';
import { CASAS } from './volcan-casas.mjs';
/** La tierra del volcán: por fuera, rojiza y poca; por dentro (`a`), la pared pintada en capas, con el musgo y los helechos que cuelgan donde baja el agua. */
const TIERRA_ROJA = (dentro) => ({
  musgo: '0.', talla: 'roca*.7',
  donde: `smoothstep(.50, .60, inc + (hf - .5)*.16)*smoothstep(11., 14., P.y)*(1. - smoothstep(.1, .4, -vZona.z))${dentro ? '*(1. - smoothstep(0., 4., P.z)*smoothstep(37., 33., P.y))' : ''}${dentro === 'c' ? `*(1. - smoothstep(1., 3., P.z)*step(abs(P.x - 27.4), 24.));
      // La lava vieja: la lengua que bajó por la espalda hasta el lago, y los farallones de basalto donde la falda toca el agua.
      float lx = 25. + (-24. - P.z)*.20 + sin(P.z*.11)*3., lw = mix(mix(3.4, 12.5, smoothstep(-24., -62., P.z)), 16.5, smoothstep(-56., -74., P.z));
      float lava = smoothstep(1.12, .86, abs(P.x - lx)/lw + (ruido(P.xz*.34) - .5)*.55 + (hf - .5)*.14)*smoothstep(-21., -27., P.z);
      float faral = smoothstep(.40, .56, inc + (hf - .5)*.18)*max(smoothstep(-20., -27., P.x)*smoothstep(46., 38., P.z), smoothstep(-34., -46., P.z))*smoothstep(26., 15., P.y)*smoothstep(1.2, 2.6, P.y + max(P.z + 48., 0.));
      roca = max(roca, max(lava*.96, faral))` : ''}`,
  color: `      float ca = floor(fn.x*3.1 + .37)*7.3 + floor(fn.z*2.3 + .41)*3.1; vec3 g3 = lascas(vec2(uu*.30 + ca, P.y*.14 + ca));
      vec3 piedra = mix(vec3(.23,.115,.085), vec3(.44,.245,.165), g3.y); piedra *= mix(.80, 1., smoothstep(.0, .08, g3.z));
      ${dentro === 'c' ? `vec2 qv = vec2((P.x - 27.)/(P.x < 27. ? 23. : 19.5), (P.z + 4.)/(P.z < -4. ? 19. : 13.)); float adentro = smoothstep(1.03, .97, length(qv));
      // La pared: tierra tibia y pareja, con apenas dos vetas, más oscura y húmeda cuanto más cerca del agua.
      float capa = P.y*.23 + (hn - .5)*1.1 + sin(uu*.10)*.35, veta = smoothstep(.62, .70, fract(capa))*smoothstep(.98, .90, fract(capa));
      vec3 tibia = mix(vec3(.40,.25,.15), vec3(.60,.40,.24), g3.y); tibia = mix(tibia, vec3(.74,.52,.33), veta*.55)*mix(.86, 1., smoothstep(.0, .08, g3.z))*mix(vec3(.50,.58,.56), vec3(1.), smoothstep(29., 41., P.y));
      piedra = mix(piedra, tibia, adentro);
      // El basalto: casi negro, partido en columnas en lo empinado y en cordones donde corrió; en lo llano ya le salió musgo.
      { float col = abs(fract(uu*.62 + floor(P.y*.13)*.37) - .5)*2., cor = ruido(vec2(P.x*.55 + sin(P.z*.4)*1.2, P.z*.16)); vec3 ba = mix(vec3(.105,.098,.118), vec3(.245,.228,.25), g3.y*.55 + smoothstep(.15, .9, col)*.45*inc + cor*.35*(1. - inc));
        ba = mix(ba, mix(vec3(.13,.26,.09), vec3(.33,.45,.14), hf), smoothstep(.52, .66, ruido(P.xz*.42 + 3.) + (hf - .5)*.2)*smoothstep(.45, .2, inc)*mix(.85, .10, lava)); ba *= mix(1., .55 + .5*smoothstep(.30, .62, cor), lava); piedra = mix(piedra, ba, max(lava, faral)); }` : dentro ? `vec2 qv = vec2((P.x - 27.)/19.5, (P.z + 4.)/(P.z < -4. ? 19. : 13.)); float adentro = smoothstep(1.03, .97, length(qv));
      float capa = P.y*.40 + (hn - .5)*1.2 + sin(uu*.10)*.4, n1 = fract(sin(floor(capa)*91.7 + 3.1)*437.5), bo = smoothstep(.0, .14, fract(capa));
      vec3 capas = n1 < .26 ? vec3(.78,.47,.22) : n1 < .50 ? vec3(.90,.74,.52) : n1 < .74 ? vec3(.70,.33,.22) : vec3(.86,.60,.36); capas *= mix(.80, 1., bo)*mix(.90, 1.08, g3.y);
      piedra = mix(piedra, capas, adentro);` : ''}
      piedra *= mix(vec3(.74,.70,.86), vec3(1.14,1.08,1.02), smoothstep(-.35, .75, fn.x*.6 + fn.z*.4));
      // El musgo cuelga en cortinas: más cerca del borde y donde escurre.
      float giro = atan(P.z + 6., P.x - 28.)*18., cu = smoothstep(${dentro === 'c' ? '.43, .52' : '.50, .58'}, ruido(vec2(giro*.34 + 3., P.y*.055)) + (ruido(vec2(giro*1.3, P.y*.12)) - .5)*.35 + (hf - .5)*.12 + smoothstep(.62, .40, inc)*.3); piedra = mix(piedra, mix(vec3(.11,.27,.09), vec3(.30,.47,.14), hf), cu*.92${dentro === 'c' ? '*(1. - .86*max(lava, faral*.6))' : ''});
`,
  bulto: '',
});
/** (C) La sombra, en corros de tres a cinco árboles, y no uno por uno. */
const CORROS = `
    for (let c = 0, q = 0; c < 6 && q < 900; q++) { const cx = mezcla(-32, 92, az()), cz = mezcla(-16, 50, az()); if (SUYO.cafetal(cx, cz) < 0.7 || altura(cx, cz) > 34) continue; let p = 0; const de = 3 + Math.floor(az() * 3);
      for (let i = 0; i < 40 && p < de; i++) { const a = az() * 6.283, r = 1 + az() * 5, x = cx + Math.cos(a) * r * 1.3, z = cz + Math.sin(a) * r, y = altura(x, z), s = 1 + az() ** 2 * 1.1; if (SUYO.cafetal(x, z) < 0.5 || !libre(x, z, 1.4) || tapa(x, y, z, s * 1.4, s * 4) || !cabe(x, z, s * 1.7)) continue; arboles[p % 2].push([x, y - 0.1, z, s, az() < 0.06 ? '#ff8fc0' : SO[Math.floor(az() * 4)]]); p++; } if (p) c++; }`;
/** (C) Matas de tres tamaños: las tiernas, las de cosecha y las viejas; en una de cada cuatro, los granos ya rojos. */
const VARIADO = `const e = az(), s = e < 0.3 ? 0.6 + az() * 0.15 : e < 0.78 ? 0.95 + az() * 0.2 : 1.3 + az() * 0.3, y = altura(x, z) - 0.1; cafe.push([x, y, z, s, e < 0.3 ? ['#5fa550', '#74b559'][Math.floor(az() * 2)] : V1[Math.floor(az() * 4)]]); if (e > 0.4 && az() < 0.4) MADUROS.push([x, y, z, s]);`;
/** (C) Los ríos de flores, tupidos: entre las matas grandes, bolitas de flor, más ralas arriba. */
const TUPIDAS = `
    for (let i = 0, n = 0; i < 9000 && n < 340; i++) { const x = mezcla(-24, 76, az()), z = mezcla(-6, 48, az()); if (SUYO.colada(x, z) < 0.35 + az() * 0.6 || !libre(x, z, -0.7)) continue; FLORIDAS.push([x, altura(x, z) + 0.05, z, 0.26 + az() * 0.4, ['#ff7ab4', '#f2559e', '#ff9fca', '#ffc2dd', '#ff8a6a', '#7cc05a'][Math.floor(az() * 6)]]); n++; }`;
const ATRAS = readFileSync(new URL('montes/volcan-espalda.js', import.meta.url), 'utf8').replace('o.visible = ve || o.userData.siempre === true;', (x) => (process.env.ESPALDA_SIEMPRE ? 'o.visible = true;' : x)); // `ESPALDA_SIEMPRE=1`: sin esconderla de frente, para medir cuánto ahorra
const RACIMOS = `
/** Los granos rojos del café, en la cara de cada mata que mira al valle, y las flores de los ríos: bolitas de veinte caras. */
function racimos(l, flor) {
  const az = semilla(91), n = l.length * 2 + flor.length, g = new T.IcosahedronGeometry(1, 0), o = (g.setAttribute('color', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)), new T.InstancedMesh(g, hojasMate(), n)), M = new T.Matrix4(), E = new T.Euler(), C = new T.Color(); let i = 0;
  const pon = (x, y, z, s, c, k = 1) => { o.setMatrixAt(i, M.makeRotationFromEuler(E.set(0, az() * 6, 0)).scale({ x: s, y: s * k, z: s }).setPosition(x, y, z)); o.setColorAt(i++, C.set(c)); };
  for (const [x, y, z, s] of l) for (let k = 0; k < 2; k++) { const a = 0.3 + az() * 2.5, h = 0.25 + az() * 0.5, r = 0.68 * s * Math.sqrt(1 - h * h * 0.8); pon(x + Math.cos(a) * r, y + (0.34 + h * 0.6) * s, z + Math.sin(a) * r, 0.13 * s, ['#e0322c', '#c9271f', '#f0632f'][k]); }
  for (const [x, y, z, s, c] of flor) pon(x, y, z, s, c, 0.8);
  o.receiveShadow = true; o.frustumCulled = false; return o;
}`;
/** (C) De noche, la laguna alumbra la pared: fuerte junto al agua, con el temblor del agua encima, y apagada antes del borde. Las pozas, un poco, a su alrededor. */
const LUZ_DE_LAGUNA = ['    brillo: `outgoingLight +=', '    brillo: `if (uNoche > .01) { vec2 le = (vMundo.xz - vec2(27., -2.4))/vec2(15.6, 9.8); float dl = length(vec2(max(length(le) - 1., 0.)*12., max(vMundo.y - 28.6, 0.)*1.15)), lz = exp(-dl/4.6)*smoothstep(15., 5., dl)*smoothstep(8.6, 3., vMundo.z);\n        lz *= .72 + .56*ruido(vec2(atan(le.y, le.x)*7. + uTiempo*.10, vMundo.y*.34 - uTiempo*.16)); float pz = smoothstep(17., 11., abs(vMundo.x - 28.))*smoothstep(7., 11., vMundo.z)*smoothstep(33., 28., vMundo.z)*step(12.5, vMundo.y)*.09;\n        outgoingLight += vec3(.03,.56,.56)*(lz*1.7 + pz)*uNoche*(.24 + diffuseColor.rgb*1.6); }\n      outgoingLight +='];
/** El cafetal: terrazas con su talud de tierra y zacate, matas en hilera y, encima, los árboles que dan sombra. */
const CAFETAL = {
  suelo: [(t) => { for (const [de, a] of [['vZona.z*.85)', 'max(vZona.z, 0.)*.85)']]) { if (!t.includes(de)) throw new Error(`no encuentro «${de}»`); t = t.replace(de, a); } return t.replace('      // Huerto: surcos de tierra y hojas.', `      { float k = max(-vZona.z, 0.), f = fract(P.y/2.1 + (hf - .5)*.10); vec3 llano = mix(vec3(.27,.36,.12), vec3(.40,.46,.17), hf), talud = mix(vec3(.17,.31,.09), vec3(.40,.24,.13), smoothstep(.50, .68, ruido(P.xz*.35 + 7.)));
        prado = mix(prado, mix(llano, talud, smoothstep(.16, .30, f)*smoothstep(1., .94, f)), k); }
      // La caleta de atrás: arena negra, mojada junto al agua.
      { float cn = smoothstep(15., 10., P.y + (hf - .5)*2. + (ruido(P.xz*.5) - .5)*4.)*smoothstep(-44., -49., P.z); prado = mix(prado, mix(vec3(.045,.043,.052), vec3(.135,.125,.140), smoothstep(-.2, 1.5, P.y + hf*.5)*(.6 + .4*hf)), cn); }
      // Huerto: surcos de tierra y hojas.`); }, ['nieve = 38.2', 'nieve = 99'], ['vec3 arena = mix(vec3(.80,.62,.36), vec3(.93,.79,.52), smoothstep(-.3, .7, P.y + hf*.3));', 'vec3 arena = mix(vec3(.80,.62,.36), vec3(.93,.79,.52), smoothstep(-.3, .7, P.y + hf*.3)); arena = mix(arena, mix(vec3(.045,.043,.052), vec3(.135,.125,.140), smoothstep(-.3, 1.2, P.y + hf*.5)), smoothstep(-30., -36., P.z));']],
  terreno: [(t) => t.replace('const huerto = paso(-30, -40, x) * paso(38.5, 41, z) * paso(57, 53, z);', 'const huerto = paso(-30, -40, x) * paso(38.5, 41, z) * paso(57, 53, z) - (FORMA.suyo.terrazas ?? FORMA.suyo.cafetal)(x, z);'), (t) => t.replace('if (h > 15) return 1.12;', 'if (h > 15) return FORMA.suyo.cafetal(x, z) > 0.5 ? 1.34 : 1.12;')],
  matas: (flores, c) => [["from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';"],
    ['const g = fbm(x * 0.06 + 2, z * 0.07 + 5, 3), alto = paso(17, 27, y), inc = pendiente(x, z);', 'const g = fbm(x * 0.06 + 2, z * 0.07 + 5, 3), alto = paso(17, 27, y), inc = pendiente(x, z);\n    if (SUYO.cafetal(x, z) > 0.2) continue;'],
    ['  // Matas sueltas por la ladera y al pie de los árboles.', `  const MADUROS = [], FLORIDAS = [];
  { const V1 = ['#2f7d45', '#3b8a48', '#2a7142', '#4a9650'], ya = new Map(), k = (x, z) => Math.floor(x / 1.5) * 4096 + Math.floor(z / 1.5), hay = (x, z) => { for (let u = -1; u <= 1; u++) for (let w = -1; w <= 1; w++) for (const [a, b] of ya.get(k(x + u * 1.5, z + w * 1.5)) ?? []) if ((a - x) ** 2 + (b - z) ** 2 < ${c ? 2 : 1.75}) return true; return false; };
    // Los árboles de sombra, primero: sueltos y lejos del camino.
    const SO = ['#6fae4a', '#86bd52', '#5fa24a', '#a4c95a']; let n = 0;${c ? CORROS : ''}
    for (let i = 0; i < 3000 && n < ${c ? 0 : flores > 0.1 ? 30 : 26}; i++) { const x = mezcla(-34, 96, az()), z = mezcla(-20, 54, az()), y = altura(x, z), s = 1.1 + az() * 0.7; if (SUYO.cafetal(x, z) < 0.6 || y > 36 || !libre(x, z, 1.4) || tapa(x, y, z, s * 1.4, s * 4) || !cabe(x, z, s * 2.6)) continue; arboles[i % 2].push([x, y - 0.1, z, s, az() < ${flores} ? ['#ff8fc0', '#ff6a3c', '#ffcf4a'][i % 3] : SO[i % 4]]); n++; }
    for (let i = 0; i < 60000; i++) { const x = mezcla(-34, 96, az()), z = mezcla(-22, 54, az()), f = SUYO.fase(x, z); if (f < 0.2 || f > 0.42 || SUYO.cafetal(x, z) < 0.45 || hay(x, z) || !libre(x, z, -0.7)) continue; const q = k(x, z); if (!ya.has(q)) ya.set(q, []); ya.get(q).push([x, z]); ${c ? VARIADO : 'cafe.push([x, altura(x, z) - 0.1, z, 0.95 + az() * 0.3, V1[Math.floor(az() * 4)]]);'} }
    // Al pie de la pared de adentro, helechos y flores.
    if (SUYO.jardin) for (let i = 0; i < 5000; i++) { const x = mezcla(${c ? '3, 52' : '6, 50'}, az()), z = mezcla(-24, ${c ? 31 : 6}, az()); if (SUYO.jardin(x, z) < 0.3 + az() * 0.5 || hay(x, z) || ${c ? '(z < 9 ? !libre(x, z, -0.7) : lejosDelCamino(x, z) < 2.2)' : '!libre(x, z, -0.7)'}) continue; const q = k(x, z); if (!ya.has(q)) ya.set(q, []); ya.get(q).push([x, z]); cafe.push([x, altura(x, z) - 0.15, z, ${c ? '(z < 9 ? 0.8 : 0.5)' : '0.8'} + az() * 0.6, ['#58a84c', '#7cc05a', '#3f9150', '#ff7ab4', '#ffb03c'][Math.floor(az() * 4.6)]]); }
    // Los ríos de flores.
    if (SUYO.colada) for (let i = 0; i < 9000; i++) { const x = mezcla(${c ? '-22, 74' : '-10, 74'}, az()), z = mezcla(-6, 46, az()); if (SUYO.colada(x, z) < ${c ? '0.4 + az() * 0.6' : '0.5'} || (hay(x, z) && az() < ${c ? 0.8 : 0.88}) || !libre(x, z, -0.7)) continue; const q = k(x, z); if (!ya.has(q)) ya.set(q, []); ya.get(q).push([x, z]); cafe.push([x, altura(x, z) - 0.15, z, ${c ? '0.6 + az() ** 1.6 * 0.95' : '1 + az() * 0.45'}, ['#ff7ab4', '#f2559e', '#ff9fca', '#ff8a6a'${c ? ", '#6fae4a'" : ''}][Math.floor(az() * ${c ? 5 : 3.4})]]); }${c ? TUPIDAS : ''} }
  // Matas sueltas por la ladera y al pie de los árboles.`], ...(c ? [['  G.add(...menudo,', '  G.add(racimos(MADUROS, FLORIDAS), laEspalda(), ...menudo,'], ['  // (530) En la época seca', '  flores.splice(0, flores.length, ...flores.filter(([, , z], i) => z > 62 && i % 7)); hierbas.splice(0, hierbas.length, ...hierbas.filter((h, i) => h[2] > 62 ? i % 7 : i % 3 === 0)); // en la ladera no se ven, y pesan\n  // (530) En la época seca'], (t) => `import { brillo, halos } from './camino.js';\nimport { U } from './materiales.js';\n${t}\n${RACIMOS}\n${ATRAS}`] : [])],
};
/** En vez de pinos, árboles de copa ancha: los de un cafetal. */
export const COPAS = [
  // Las matas: la bola de en medio, como siempre; las dos de al lado, con la mitad de caras.
  ["  follaje(m, 0.5, 0.2, 0.12, 0.44, ['#93a493', '#f4f4f0'], 2, true);\n  if (sola) return m.geometria();\n  follaje(m, -0.46, 0.18, 0.2, 0.42, ['#93a493', '#f4f4f0'], 3, true);", "  for (const [x, y, z, r] of sola ? [[0.5, 0.2, 0.12, 0.44]] : [[0.5, 0.2, 0.12, 0.44], [-0.46, 0.18, 0.2, 0.42]]) { m.pon(new T.SphereGeometry(r * 1.02, 7, 4), ['#93a493', '#f4f4f0'], { x, y, z, sy: 0.86, ry: r * 9 }); m.partes.at(-1).sinSombra = true; } // la sombra la hace la bola de en medio"],
  // Los árboles redondos, con dos bolas al lado en vez de cuatro, y la de en medio con un tercio menos de caras: hacen la misma sombra y pesan un 40 % menos.
  ["  follaje(m, 0, 2.05, 0, 0.98, ['#9aa79a', '#ffffff'], semi);", "  { const g = new T.SphereGeometry(1, 11, 7), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 0.84 + 0.32 * ruido(a * 2.3 + semi * 7 + b + 9, c * 2.3 + b * 2.1 + 9); p.setXYZ(i, a * k, Math.max(b * k * 0.86, -0.62), c * k); } g.computeVertexNormals(); for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i) + 0.1, c = p.getZ(i), l = Math.hypot(a, b, c), v = new T.Vector3(a / l * 0.7 + n.getX(i), b / l * 0.7 + n.getY(i), c / l * 0.7 + n.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z); } m.pon(g, ['#9aa79a', '#ffffff'], { y: 2.05, s: 0.98 }); }"],
  ["(t) => 0.17 - 0.06 * t, '#7a5438', { n: 7, tramos: 5 }", "(t) => 0.17 - 0.06 * t, '#7a5438', { n: 5, tramos: 3, tapas: false }"], ['for (let i = 0; i < 4; i++) {\n    const a = i * 1.57 + az();\n    follaje(m, Math.cos(a) * 0.62, 1.72 + az() * 0.5, Math.sin(a) * 0.55, 0.52 + az() * 0.18,', 'for (let i = 0; i < 2; i++) {\n    const a = i * 2.9 + az();\n    follaje(m, Math.cos(a) * 0.66, 1.78 + az() * 0.5, Math.sin(a) * 0.55, 0.62 + az() * 0.18,'], ["['#9aa79a', '#f2f2ee'], i + semi, true);", "['#9aa79a', '#f2f2ee'], i + semi, true); if (i) m.partes.at(-1).sinSombra = true;"],
  ["  const menudo = [enFranjas(siembra(mata(), monte, matas), franjas), enFranjas(siembra(mata(true), ho, cafe, { ladeo: 0.4 }), franjas)", "  const cafeto = new Modelo(); { const g = new T.SphereGeometry(0.74, 6, 3, 0, 6.2832, 0, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.86 + 0.28 * ruido(p.getX(i) * 3 + 4, p.getZ(i) * 3 + p.getY(i)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.86 + 0.34, p.getZ(i) * k); } cafeto.pon(g, ['#93a493', '#ffffff']); }\n  const menudo = [enFranjas(siembra(mata(), monte, matas), franjas), enFranjas(siembra(cafeto.geometria(), ho, cafe, { ladeo: 0.4 }), franjas)"], ['export function pino(n = 9) {', `export function pino(n = 9) { const m = new Modelo(), verde = n === 9 ? ['#a9b9a0', '#ffffff'] : ['#3f8450', '#98c860']; m.cil(0.12, 0.2, 2.1, '#8a6a52', { y: 0.8, n: 5, abierto: true }); for (const [u, v, w, r] of [[0, 2.7, 0, 1.2], [0.86, 2.2, 0.2, 0.86], [-0.8, 2.3, -0.14, 0.8]]) m.pon(v > 2.5 ? new T.SphereGeometry(r, 7, 5, 0, 6.2832, 0, 2.5) : new T.IcosahedronGeometry(r, 0), verde, { x: u, y: v, z: w, sy: 0.72 }); return m.geometria(); }
function pinoDeSiempre(n = 9) {`], ['C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22).getStyle()', "C.set(['#5fa24a', '#7ab552', '#4c9150', '#93c25a'][Math.floor(az() * 4)]).multiplyScalar(0.8 + az() * 0.25).getStyle()"], ['C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22)', "C.set(['#4c9150', '#5fa24a', '#7ab552', '#3f8450'][Math.floor(az() * 4)]).multiplyScalar(0.75 + az() * 0.25)"]];
/** El suelo de los ríos de flores: pétalos sobre la tierra (los mismos números de montes/volcan-b.js). */
const COLADAS = [(t) => t.replace('      // Huerto: surcos de tierra y hojas.', `      { float h = P.y + .5, tt = clamp((46. - h)/34., 0., 1.), k = 0.; vec4 C[3] = vec4[3](vec4(19.,3.,2.4,19.), vec4(30.,29.,2.,22.), vec4(39.,58.,2.2,17.));
        for (int i = 0; i < 3; i++) { float c0 = mix(C[i].x, C[i].y, pow(tt, 1.2)) + sin(h*.3 + float(i)*2.)*C[i].z*tt; k = max(k, smoothstep(2.4 + tt*2.6, 1.2 + tt*1.6, abs(P.x - c0) + (hf - .5)*1.4)*smoothstep(C[i].w - 3., C[i].w + 1., h)); }
        k *= step(-8., P.z)*step(h, 48.); prado = mix(prado, mix(vec3(.80,.22,.46), vec3(1.,.58,.76), smoothstep(.35, .65, ruido(P.xz*1.9))), k*.9); }
      // Huerto: surcos de tierra y hojas.`)];
/** (C) El cable, más alto: en la A y la B a las cabinas les quedaban 10 cm sobre el suelo. */
export const CABLE = [['[[0.41, 7.7], [0.73, 9.2]]', '[[0.41, 9.4], [0.73, 10.4]]'], ['altura(...enLinea(1.05)) + 0.35', 'altura(...enLinea(1.05)) + 0.95']];
/** (C) Los rótulos: el de 1M, a la derecha de su bandera (en el teléfono, encima), para no cruzarle la cara a «Tú»; el de la cumbre, en el teléfono, al lado de la bandera y no sobre ella. */
export const RETULOS = (cambia, { millon = '15.4, 5', cien = '-5.7, 2.9', enTel = "if (an < 600 && k === 'cima') { const r = enPantalla(p, -3.8, 10.8); return [r[0] + 156, r[1]]; }\n    if (an < 600 && k === 'c1M') { const r = enPantalla(p, 4.2, 13.4); return [an - 8, r[1]]; }", estorba = '' } = {}) => [["c1M: [rellanos.torre, -2.9, 4.3]", `c1M: [rellanos.torre, ${millon}]`], ['c100k: [rellanos.cabana, -3.3, 2.6]', `c100k: [rellanos.cabana, ${cien}]`], (t) => cambia(t, '    const r = enPantalla(p ?? tu.p, dx, dy);', `    ${enTel}\n    const r = enPantalla(p ?? tu.p, dx, dy);`),
  // El letrero de «Tú» y la cifra de la etapa no pisan el asta ni el paño de una bandera: la app ya busca otro lado cuando algo estorba, y aquí se le dice que las banderas también estorban.
  (t) => cambia(t, "    cajasOsos: () => [caja('osos')],", `    cajasOsos: () => [caja('osos'), ...(ref.banderas.userData.astas ?? []).flatMap(([x, y, z, alto, s]) => { const p = new T.Vector3(x, y + alto, z), [ax, ay] = enPantalla(p), [bx, by] = enPantalla(p, 3.2 * s, -2.1 * s), [, py] = enPantalla(new T.Vector3(x, y, z)); return [[ax - 4, ay, ax + 4, py], [ax, ay, bx, by]]; })],`),
  // La cifra de la próxima etapa: aquí el camino va de lado por la pared, y al lado del punto hay más camino. Se queda donde no lo pisa: al lado, arriba o abajo.
  (t) => cambia(t, '    enAltitud: (a, dx = 0, dy = 0) => enPantalla(enCamino(a, campos).p, dx, dy),', `    enAltitud: (a, dx = 0, dy = 0) => {
      const p = enCamino(a, campos).p, k = [a.toFixed(3), dx > 0, an].join();
      if (!SITIO.has(k)) {
        const w = an < 600 ? 62 : 88, l = camino.map((c) => enPantalla(c.p, 0, 0.3))${estorba}, pisa = ([u, v]) => { const [x, y] = enPantalla(p, u, v), x0 = dx > 0 ? x : x - w; return l.filter(([b, c]) => b > x0 - 5 && b < x0 + w + 5 && c > y - 14 && c < y + 14).length; };
        const L = [[dx, dy], [dx * 0.5, 3.4], [dx, 4.4], [dx * 0.5, -3], [dx, -4], [dx * 3, dy], [dx * 2, 5.6]].map((q) => [q, pisa(q)]).sort((b, c) => b[1] - c[1]); SITIO.set(k, L[0][0]);
      }
      return enPantalla(p, ...SITIO.get(k));
    },`), (t) => cambia(t, '  const ANCLAS = {', '  const SITIO = new Map();\n  const ANCLAS = {')];
/** El pueblo de teja, vestido para el volcán: vale igual para las tres (montes/volcan-pueblo.js, montes/volcan-ropa.js). Las casas, los lugares y los oficios son los de hoy. */
const PUEBLO = (cambia, lee) => {
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t);
  return {
    'pueblo.js': [pares([
      ["import { altura } from './terreno.js';", "import { altura, rellanos } from './terreno.js';"],
      // Piedra de lava: cimientos, zócalos, el pie de la iglesia y sus gradas, la base del kiosco, el bordillo y las losas que bajan de las casas.
      ["m.caja(w + 0.12, 1.6, d + 0.12, '#a89f8d', { y: -0.72 });", "m.caja(w + 0.12, 1.6, d + 0.12, '#6d6067', { y: -0.72 });"], ["    m.caja(w + 0.09, 0.62, d + 0.09, zoc, { y: 0.31 });", '    zocaloDeLava(m, w, d, zoc, semi);'],
      ["F = '#e27a3f', PIE = '#d9b98a'", "F = '#e27a3f', PIE = '#7f7177'"], ["m.bloque(3.6, 0.2, 1.3, '#dcc49a', { y: 0.02, z: 0.9, r: 0.05 }).bloque(4.5, 0.16, 2.0, '#cdb288', { y: -0.1, z: 1.1, r: 0.05 });", "m.bloque(3.6, 0.2, 1.3, '#a89a9c', { y: 0.02, z: 0.9, r: 0.05 }).bloque(4.5, 0.16, 2.0, '#8f8085', { y: -0.1, z: 1.1, r: 0.05 }); { const az = semilla(9); for (const s of [-1, 1]) m.en({ x: s * 2.25, z: 0.5 }, () => { for (const f of [0, 1]) hilera(m, 2.1, 0.2 + f * 0.32, 0, 0.32, 0.06, az); }); }"],
      ["m.cil(R + 0.25, R + 0.2, 0.75, '#e8cfa0', { y: 0.37, n }).cil(R + 0.36, R + 0.36, 0.16, '#fff1d6', { y: 0.8, n });", "m.cil(R + 0.25, R + 0.2, 0.75, '#7f7177', { y: 0.37, n }).cil(R + 0.36, R + 0.36, 0.16, '#fff1d6', { y: 0.8, n }); { const az = semilla(31); for (let i = 0; i < n; i++) m.en({ ry: ((i + 0.5) / n) * 2 * Math.PI }, () => { for (const f of [0, 1]) hilera(m, 1.8, 0.2 + f * 0.33, (R + 0.22) * Math.cos(Math.PI / n), 0.33, 0.08, az); }); }"], ["m.cil(0.62, 0.62, 0.5, '#e8cfa0',", "m.cil(0.62, 0.62, 0.5, '#a89a9c',"],
      ["az() < 0.5 ? '#cdbb98' : '#b9a684'", 'LAVA[Math.floor(az() * 5)]'], ["m.bloque(1.5, 0.22, 0.85, i % 2 ? '#e3d3ad' : '#d3c19a'", "m.bloque(1.5, 0.22, 0.85, i % 2 ? '#a89a9c' : '#8f8085'"],
      // La fuente de la plaza, de la misma piedra, con el canto de cal y sus azulejos de siempre; el agua, del color de la laguna.
      ["P = '#efe3c8', PO = '#cbb894', AZ = '#e08a4f'", "P = (_x, h) => (h > 0.78 || h < 0.02 ? '#f3e6cc' : LAVA[0]), PO = LAVA_CLARA, AZ = '#e08a4f'"], ['vec3 c = mix(uRioBajo, uRio, .3);', 'vec3 c = mix(mix(uRioBajo, uRio, .3), vec3(.02,.55,.52), .62);'], ['c = mix(uRioBajo, uEspuma, smoothstep(.30, .62, f));', 'c = mix(mix(uRioBajo, uRio, .5), uEspuma, smoothstep(.40, .74, f)*.72);'],
      // Las copas chicas de la ceiba, con la cuarta parte de caras: no se nota, y paga lo nuevo.
      ["['#3d7f3f', '#7fb552'], i + Math.round(a * 3));", "['#3d7f3f', '#7fb552'], i + Math.round(a * 3), i > 0);"],
      // El toldo de la librería se vuelve portal.
      ["    toldo(m, 0.75, 2.62, d / 2 + 0.04, 2.9, 1.0, [TEAL, '#fff4de']);\n", ''],
      ['  const deEscuela = escuela(', '  portal(m, v, hal); beneficio(m); fu.push(...acequia(m), ...pilas(m));\n  const deEscuela = escuela('], ['  G.add(quieto, vid, verde, suelo, bomb, agua,', '  G.add(cafe());\n  G.add(quieto, vid, verde, suelo, bomb, agua,'],
    ]), (t) => `${t}\n${lee('volcan-pueblo')}\n/** Lo que no lleva plantas encima: el beneficio, las pilas y la acequia. */\nexport const enBeneficio = (x, z, r0 = 0, r = Math.max(r0, 0.25)) => (x > -47.8 - r && x < -30.4 + r && z > 115.4 - r && z < 121.5 + r) || ACEQUIA.some(([a, b], i) => { const [c, d] = ACEQUIA[i + 1] ?? [a, b], u = c - a, w = d - b, k = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * w) / (u * u + w * w || 1))); return Math.hypot(x - a - k * u, z - b - k * w) < 0.9 + r; });`],
    'vegetacion.js': [pares([["import { follaje, hoja, hojasMate } from './pueblo.js';", "import { enBeneficio, follaje, hoja, hojasMate } from './pueblo.js';"], ['for (let i = 0; i < 8; i++) m.pon(brizna(0.05, 0.42', 'for (let i = 0; i < 6; i++) m.pon(brizna(0.062, 0.42'], ["m.esfera(0.062, '#ffd86b', { y: 0.47, n: 6, m: 4 });", "m.esfera(0.062, '#ffd86b', { y: 0.47, n: 5, m: 3 });"], ['if (enClaro(x, z, r * s) ||', 'if (enBeneficio(x, z, r * s) || enClaro(x, z, r * s) ||'], ['cafe.filter(([x, , z, s]) => !enEstacion(x, z, 0.7 * s))', 'cafe.filter(([x, , z, s]) => !enEstacion(x, z, 0.7 * s) && !enBeneficio(x, z, 0.4 * s))']])],
    // En el beneficio de la ladera (100 mil), los sacos listos en el corredor, el canasto de café cortado y la zaranda.
    'camino.js': [pares([['  G.userData.pano = pano;', '  G.userData.pano = pano; G.userData.astas = b;'], ["import { follaje, hojasMate } from './pueblo.js';", "import { follaje, hojasMate, sacoDeCafe } from './pueblo.js';"], ['let CON_CAFE = false;', 'let CON_CAFE = true;']]), (t) => t.replace(/(const c = rellanos\.cabana;.*?)(\n)/s, (_q, a, b) => `${a} sacosDelBeneficio(m, c);${b}`), (t) => `${t}\nfunction sacosDelBeneficio(m, c) { m.en({ x: c.x - 0.4, y: c.y, z: c.z - 1.6, ry: 0.12, s: 1.1 }, () => { for (const [x, y, z, ry, i] of [[-3.1, 0.18, 0.5, 0.05, 0], [-2.0, 0.18, 0.52, -0.06, 1], [-2.55, 0.7, 0.5, 0.03, 2], [2.35, 0.18, 0.55, 0, 1]]) sacoDeCafe(m, x, y, z, { ry, acostado: true, i, s: 1.05 }); sacoDeCafe(m, 3.4, 0.18, 0.6, { i: 0, s: 1.1 }); sacoDeCafe(m, -3.0, 0.18, 1.3, { i: 2, s: 1.05, ry: 0.4 }); m.torno([[0, 0], [0.3, 0], [0.42, 0.4], [0.46, 0.44], [0.4, 0.46], [0.36, 0.4]], '#c08a48', { x: 1.5, y: 0.18, z: 1.2, n: 10 }).esfera(0.36, '#c8322a', { x: 1.5, y: 0.58, z: 1.2, sy: 0.4, n: 9 }); }); }`],
    // La lluvia escurre del portal, no del alero de la panadería.
    'detalles.js': [pares([['[-36.2, -29.7, 3.35, 94.55]', '[-36.2, -29.7, 2.4, 95.7], [-28.8, -22.8, 2.24, 95.66]']])],
    // En vertical, los animales del claro dan la vuelta por delante de las pilas.
    // El arbolito pelado del prado: se corre a la izquierda, lejos del corte de quien cuida la milpa, y echa hojas y guayabas detrás de las ramas donde se posan (rutas.js las lleva con él).
    'visitas.js': [pares([['ancho: [0.6, 110.8, 1, 0]', 'ancho: [-3.8, 110.8, 1, 0]'], ['[-3.6, 0, 3.6].map((d) => [CIELO', '[-3.6, 0, 3.6, 8].map((d) => [CIELO']])], // y quienes ven las gemínidas se tienden un poco más allá
    'prado.js': [pares([['ancho: [-4.3, -2.2], circo', 'ancho: [-8.6, -1.7], circo'], ['    // El nudo y un hueco, donde de día duerme alguien.', `    for (const [x, y, zz, r, k] of [[-1.62, 2.78, -0.34, 0.6, 0], [-0.62, 3.3, -0.62, 0.62, 1], [0.24, 3.72, -0.6, 0.78, 0], [1.02, 3.3, -0.66, 0.6, 1], [1.62, 3.14, -0.34, 0.44, 0]]) {
      m.pon(new T.IcosahedronGeometry(1, 2), [['#3f8a3e', '#8fce4f'], ['#4a9444', '#a7da62']][k], { x, y, z: zz, sx: r, sy: r * 0.66, sz: r * 0.8 });
      for (let i = 0; i < 3; i++) m.esfera(0.085, i % 2 ? '#ffd35a' : '#f29a4a', { x: x + r * 0.62 * Math.cos(i * 2.3 + k), y: y - r * 0.28 + i * 0.05, z: zz + r * 0.68, n: 7 });
    }
    // El nudo y un hueco, donde de día duerme alguien.`]])],
    'rutas.js': [pares([['da: [[-27, 118.3], [-29.4, 117.1], [-31.6, 116.4], [-34, 117]]', 'da: [[-27, 118.3], [-28.8, 118.2], [-30.4, 118.9], [-32.4, 119.2]]']])],
    // Quien rastrilla el café: solo de día y sin lluvia, que es cuando el café está extendido.
    'osos.js': [(t) => `${cambia(t, '  m.detalle = calidad.detalle;', "  m.detalle = quien === 'rastrilla' ? 0.48 : calidad.detalle;")}\n${lee('volcan-ropa')}`],
    'vida.js': [pares([["import { mate } from './materiales.js';", "import { EN_MANO_ANO } from './enseres-ano.js';\nimport { mate, U } from './materiales.js';"], ["import { rellanos } from './terreno.js';", "import { altura, rellanos } from './terreno.js';"], ["import { Modelo, paso, tope } from './util.js';", "import { mezcla, Modelo, paso, tope } from './util.js';"], ["const NOMBRE = { farolero:", "const NOMBRE = { rastrilla: 'Quien seca el café', farolero:"],
      ['  // Los que caminan: andan,', `  // Al lado del café y no encima: parado en la grama, entre la plaza y el patio, con el palo cruzado por delante. Jala hacia sí con el rastrillo apoyado y lo vuelve a estirar en el aire.
  const PALO = { n: new T.Vector3(-0.60, 0.236, -0.70).normalize(), largo: 100 }, MANO = [0, 1].map((i) => { const l = i ? 1 : -1, q = i ? new T.Vector3(-1, 0.5, 0.2) : new T.Vector3(1, 0.12, -0.1), c = q.addScaledVector(PALO.n, -q.dot(PALO.n)).normalize(), d = new T.Vector3().crossVectors(PALO.n, c); if (d.z < 0) d.negate(); return { en: [0, 0, 0], dedos: [d.x * l, d.y, d.z], palma: [c.x * l, c.y, c.z], polo: i ? [40, 22, 6] : [42, 26, -10], c, d }; }), PUNO = new T.Vector3(), EJE_X = new T.Vector3(1, 0, 0), EN = new T.Vector3();
  const rastrillo = EN_MANO_ANO.rastrilloLargo(PALO);
  const rastrilla = pon('rastrilla', -46.3, altura(-46.3, 116.95) + 0.02, 116.95, { alto: A, ry: -0.12 }, (t, s) => {
    s.obj.position.y = U.uNoche.value > 0.45 || U.uLluvia.value > 0.25 ? -99 : s.casa.p.y; // de noche y con lluvia, el café se junta y se tapa, y aquí no queda nadie
    const u = ((t + 3) % 19) / 19, para = paso(0.70, 0.76, u) * (1 - paso(0.94, 1, u)), q = (t % 2.9) / 2.9, jala = q < 0.56 ? paso(0, 0.56, q) : 1 - paso(0.56, 1, q), alza = q > 0.56 ? Math.sin((Math.PI * (q - 0.56)) / 0.44) : 0, e = mezcla(1 - jala, 0.45, para); // rastrilla un rato y descansa mirando a la plaza
    // La punta de arriba del palo va con la mano de la cadera; todo lo demás sale de ahí.
    const arriba = [-29 + e * 11, 41 + 3 * alza * (1 - para) + e * 2.6, 11.5 + e * 15], inclina = 0.1 * e * (1 - para), giro = -inclina + 0.04 * alza * (1 - para);
    s.obj.rotation.order = 'YXZ'; s.obj.rotation.x = inclina; // se va con el palo al estirarlo
    rastrillo.position.set(...arriba); rastrillo.rotation.x = giro; EN.copy(PALO.n).applyAxisAngle(EJE_X, giro);
    // La mano de abajo se desliza por el palo: lejos de la otra al jalar, un poco más cerca al estirar.
    MANO.forEach((m, i) => { PUNO.set(...arriba).addScaledVector(EN, -(i ? 30 - e * 9 : 5)).addScaledVector(m.d, i ? -2 : -4.6).addScaledVector(m.c, i ? -3.2 : -4.8); m.en[0] = PUNO.x * (i ? 1 : -1); m.en[1] = PUNO.y; m.en[2] = PUNO.z; });
    return { manos: MANO, baja: 0.55 * (1 - para), gira: 0.32 * (1 - para) + 0.12, cielo: 0.2 * para, mece: 0.5 * (e - 0.5) * (1 - para) };
  });
  rastrilla.obj.add(rastrillo);
  // Los que caminan: andan,`]])],
    'enseres-ano.js': [pares([['  /** Mango en palito, con su chile. */', `  /** El rastrillo largo del patio (volcán): el palo entero, de la mano de arriba a la tabla. Su origen es la punta de arriba. */
  rastrilloLargo({ n, largo }) {
    const m = new Modelo(), f = [-n.x * largo, -n.y * largo, -n.z * largo], g = Math.atan2(-n.x, -n.z);
    m.tubo([[n.x * 5, n.y * 5, n.z * 5], [f[0] / 2, f[1] / 2, f[2] / 2], f], 1.35, '#d29a58', { n: 8, tramos: 2 }).tubo([[n.x * 5.6, n.y * 5.6, n.z * 5.6], [n.x * 0.6, n.y * 0.6, n.z * 0.6]], 1.75, '#a8703a', { n: 8, tramos: 1 });
    m.en({ x: f[0], y: f[1], z: f[2], ry: g }, () => {
      m.bloque(29, 6.4, 2.8, '#b97d43', { y: 0, r: 0.9 }).bloque(5, 6.6, 3.8, '#8a5230', { y: 0.2, r: 0.8 });
      for (let i = 0; i < 7; i++) m.cil(1, 0.7, 4.4, '#8a5230', { x: -12.6 + i * 4.2, y: -4.4, z: 0.2, n: 6 });
    });
    return enCapa(arma(m));
  },
  /** Mango en palito, con su chile. */`]])],
    // En un momento de la plaza sigue en lo suyo, salvo que alguien esté justo detrás o ande de un lado a otro: ahí quedaría delante.
    'momentos.js': [pares([['esc.guion.fuera?.includes(s.quien)) return null;', "esc.guion.fuera?.includes(s.quien) || (!e && s.quien === 'rastrilla' && Object.values(esc.guion.estan).some(([x, z]) => (!x && !z) || (z > 101 && Math.abs((x * 103) / (220 - z) + 46.3) < 2)))) return null;"]])],
  };
};
export const volcanes = (V, { PUERTAS, con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre }) => {
  const LAJAS = (cubre) => ({ losa: ['#ead9b8', '#dcc79f', '#f3e6cb', '#cfb88e'], grada: ['#dcc79f', '#cfb88e'], muro: ['#c98f6c', '#b67a5a', '#d9a682', '#a5694e'], muroPie: '#7a4c3c', bordillo: ['#fff6e2', '#f3e2c2'], canto: { tonos: ['#fff1da', '#ecd3a8', '#d3a77e'], cubre, alto: 0.26 }, fin: 3, mata: ['#5f9a3f', '#8abf50', '#ee8fb4'], hastaMata: 24 });
  const DEL_LUGAR = [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';\nimport { ruido } from './util.js';\nimport { follaje, hojasMate } from './pueblo.js';")];
  // Los campamentos son del lugar: ni la cabaña ni la torre de troncos.
  const PROPIOS = [(t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  llegada(m, v, ha, b, rellanos.cumbre);', ''), ['  repisa(t, 3.7, 2.7);\n', '']];
  for (const [k, tele, flores] of [['a', [68, 25], 0.12], ['b', [70, 28], 0.05], ['c', [69, 26], 0.06]]) V[`m-volcan-${k}`] = con('hoy', {
    'terreno.js': [terreno(`volcan-${k}`, (q) => `${lee('volcan-comun')}\n${q}`), ...CAFETAL.terreno, ...(k === 'b' ? [PUERTAS] : [])],
    'camino.js': [...DEL_LUGAR, piezas(`volcan-${k}-piezas`, { cama: '#8a5f46', piedra: LAJAS(k === 'b' ? 0.24 : 0.4) }, (q) => `${lee('volcan-piezas')}\n${q}`), ...PROPIOS, ...(k === 'b' ? [['position.y < 42.', 'position.y < 51.']] : [])],
    ...COMUN, ...(k === 'c' ? { 'montar.js': [...COMUN['montar.js'], ...RETULOS(cambia)] } : {}), 'vegetacion.js': [...COMUN['vegetacion.js'], ...CAFETAL.matas(flores, k === 'c'), ...COPAS],
    'suelo.js': [roca(TIERRA_ROJA(k === 'b' ? false : k)), ...TIERRA, ...CAFETAL.suelo, ...(k === 'b' ? COLADAS : k === 'c' ? [LUZ_DE_LAGUNA] : [])], 'teleferico.js': [teleferico(tele), ...(k === 'c' ? CABLE : [])], 'faroles.js': FAROLES,
    // El globo de los paseos pasaba a un metro del portal: su vuelta se abre hacia el pueblo.
    'globo.js': [['[-28, 34], [-15, 43], [-6, 58]', '[-28, 38], [-18.6, 49], [-7, 60]'], ['[-20, 54], [-18, 45], [-12, 47], [-4, 58]', '[-21, 57], [-19.4, 51], [-13, 53], [-4, 61]']],
    'lejania.js': [conNubes[0], [/G\.add\(im, segunda\(\)\);/, 'G.add(im); G.add(nubesPropias()); void segunda;']],
  });
  // El pueblo va después, encima de cada una. Con `PUEBLO_DE_HOY=1`, sin vestir: para el antes y el después.
  if (!process.env.PUEBLO_DE_HOY) for (const k of 'abc') for (const [f, l] of Object.entries(PUEBLO(cambia, lee))) V[`m-volcan-${k}`][f] = [...(V[`m-volcan-${k}`][f] ?? []), ...l];
  // Los sitios del Modo ambiental, ya con el diseño de este mapa: solo en la que se escogió. Con `SITIOS_DE_HOY=1`, sin ellos.
  if (!process.env.SITIOS_DE_HOY) for (const [f, l] of Object.entries(LUGARES({ cambia, entre, lee }))) V['m-volcan-c'][f] = [...(V['m-volcan-c'][f] ?? []), ...l];
  // El pueblo cafetalero de montaña: teja con musgo, fachadas pintadas, balcón, iglesia sobre basalto y beneficio. Con `CASAS_DE_ANTES=1`, sin eso.
  if (!process.env.CASAS_DE_ANTES) for (const [f, l] of Object.entries(CASAS({ pares: (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), lee }))) V['m-volcan-c'][f] = [...(V['m-volcan-c'][f] ?? []), ...l];
  // La orilla: los ocho lugares del paseo. Con `ORILLA_DE_HOY=1`, los de hoy.
  if (!process.env.ORILLA_DE_HOY) for (const [f, l] of Object.entries(orillaDelVolcan({ pares: (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), entre, cambia, lee }))) V['m-volcan-c'][f] = [...(V['m-volcan-c'][f] ?? []), ...l];
  // Las seis fiestas. Con `FIESTAS_DE_HOY=1`, las de hoy.
  if (!process.env.FIESTAS_DE_HOY) for (const [f, l] of Object.entries(fiestasEnElVolcan({ pares: (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), lee }))) V['m-volcan-c'][f] = [...(V['m-volcan-c'][f] ?? []), ...l];
  // Lo chico no se dibuja otra vez para la sombra. Con `SOMBRA_DE_HOY=1`, como hoy.
  if (!process.env.SOMBRA_DE_HOY) for (const [f, l] of Object.entries(SOMBRA_LIGERA)) V['m-volcan-c'][f] = [...(V['m-volcan-c'][f] ?? []), ...l];
};
