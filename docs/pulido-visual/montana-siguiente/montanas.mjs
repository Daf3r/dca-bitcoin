// Las montañas propias (bocetos): cada una cambia el camino, el agua, la roca y la llegada. `VESTIDOS['m-pinar']`, etc.; las lee bocetos.mjs.
// Se cosen al vuelo en la copia, encima del vestido de cada valle. Nada de esto entra en la app.
import { readFileSync } from 'node:fs';

const lee = (n) => readFileSync(new URL(`./montes/${n}.js`, import.meta.url), 'utf8');
/** Cambia un texto por otro y falla si no está. */
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
const entre = (t, de, a, por) => { const i = t.indexOf(de), j = t.indexOf(a, i); if (i < 0 || j < 0) throw new Error(`no encuentro «${de.slice(0, 60)}» … «${a.slice(0, 60)}»`); return t.slice(0, i) + por + t.slice(j); };

const terreno = (forma) => (t) => {
  t = cambia(t, 'function monteEn(x, z) {', 'function monteDeHoy(x, z) {');
  t = cambia(t, '/**\n * (517) La orilla de acá', `${lee('terreno-comun').replace('/*FORMA*/', () => lee(forma))}\n/**\n * (517) La orilla de acá`);
  t = cambia(t, 'export const camino = cinta(puntosDe(RUTA), 0.8, 9, base, 0.1, 1.75);', 'export const camino = cintaPlanta(FORMA.ruta, 0.7, base, { suave1: 7, ancho: FORMA.ancho ?? ((y) => mezcla(1, 0.8, tope(y / 58))), ladea: (y) => mezcla(0.1, 0.4, tope((y - 12) / 24)) });');
  // Al camino se le corta la peña por arriba y se le hace su repisa por abajo. Un puente o un túnel no tocan el suelo.
  t = entre(t, '  const c = caminoCerca(x, z);\n  return c ?', '};\nconst trozos', `  const c = caminoCerca(x, z);
  if (!c || camino[c.i].que) return h;
  const a = ANCHO * camino[c.i].a;
  return h > c.y ? mezcla(c.y - 0.12, h, paso(a * 1.05, a * 1.05 + 1.3, c.d)) : mezcla(c.y - 0.12, h, paso(a * 1.12, a * 1.12 + 1.9, c.d));\n`);
  t = entre(t, "rellano('cabana', 872", 'const conRellanos', `for (const [n, [x, z, r, orla, largo]] of Object.entries(FORMA.rellanos)) { const p = new T.Vector3(x, FORMA.piso?.[n] ?? conC(x, z), z); rellanos[n] = p; listaRellanos.push({ p, r, orla, largo }); }\n`);
  t = cambia(t, 'export const rioAlto = cinta(medio.slice(0, corte + 1), 0.9, 6, conC, 0.05);', 'void corte;\nexport const rioAlto = cintaPlanta(FORMA.rioAlto, 0.9, conC, { suave1: 5 });');
  t = cambia(t, 'export const rioBajo = cinta(medio.slice(sigue), 0.9, 7, conRellanos, 0.05);', 'void sigue;\nexport const rioBajo = cintaPlanta(FORMA.rioBajo, 0.9, conRellanos, { suave1: 5 });');
  t = cambia(t, '  for (const { p, r, orla, largo } of listaRellanos) for (const R of', `  // Los cantos de cada losa: el filo de arriba y el pie, con puntos seguidos para que la pared salga limpia.
  for (const l of FORMA.losas) for (let i = 0; i < l.p.length; i++) {
    const [ax, az1] = l.p[i], [bx, bz] = l.p[(i + 1) % l.p.length], L = Math.hypot(bx - ax, bz - az1), n = Math.max(1, Math.round(L / 0.8)), giro = dentroDe(l.p, (ax + bx) / 2 + ((bz - az1) / L) * 0.1, (az1 + bz) / 2 - ((bx - ax) / L) * 0.1) > 0 ? 1 : -1, nx = ((bz - az1) / L) * giro, nz = (-(bx - ax) / L) * giro;
    for (let k = 0; k < n; k++) for (const d of [-(l.b ?? 0) - 0.04, -0.03, 0.9, 1.9, 3]) {
      const x = mezcla(ax, bx, k / n) + nx * d, z = mezcla(az1, bz, k / n) + nz * d, y = altoDe(l, x, z);
      if (d > 0 && (k % 2 || y < 4)) continue;
      if (Math.abs(altura(x, z) - y) < 0.7 && libre(x, z, d > 0 ? 0.7 : 0.5)) pone(x, z);
    }
  }
  for (const { p, r, orla, largo } of listaRellanos) for (const R of`);
  t = cambia(t, 'if (h > 42) return 1.05;\n    if (h > 16) return 1.75;', 'if (h > 15) return 1.12;');
  return t;
};
const piezas = (cuales, { cama, piedra }) => (t) => {
  t = cambia(t, "import { Modelo, mezcla, paso, semilla } from './util.js';", "import { Modelo, mezcla, paso, semilla, tope } from './util.js';");
  t = cambia(t, "puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : 1;", "puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : (q.a ?? 1);");
  // El camino: su cama de piedra por tramos, sin raya. Lo encendido pasa por encima, también en los puentes.
  t = entre(t, '  const G = new T.Group(), cama = barrido(camino,', '  // Lo recorrido: luz', `  const G = new T.Group();
  for (const [de, a] of tramosDe(undefined)) {
    const cama = barrido(camino, [[-1.2, -0.7], [-1.16, 0.0], [-1.02, 0.08], [0, 0.08], [1.02, 0.08], [1.16, 0.0], [1.2, -0.7]], de, a), n = cama.attributes.position.count, col = new Float32Array(n * 3), k = new T.Color('${cama}');
    for (let i = 0; i < n; i++) k.toArray(col, i * 3);
    cama.setAttribute('color', new T.BufferAttribute(col, 3));
    const m = new T.Mesh(cama, mate({ side: T.DoubleSide }));
    m.receiveShadow = true;
    G.add(m);
  }
  G.add(empedrado(${JSON.stringify(piedra)}));
`);
  t = cambia(t, '[[-0.68, 0.13], [0, 0.17], [0.68, 0.13]], 0)', '[[-0.68, 0.2], [0, 0.25], [0.68, 0.2]], 0, camino.length - 1, false)');
  t = entre(t, '  const falta = barrido(', '  return G;\n}\n\n/** Vidrios', '');
  t = entre(t, '  // La cumbre: el observatorio.', '  // El mirador del otro lado del río', '  llegada(m, v, ha, b, rellanos.cumbre);\n  propio(m, v, ha, b);\n');
  t = entre(t, '  // El mirador del otro lado del río', '  const malla = new T.Mesh(m.geometria(), mate()), vidrio', '');
  // Las terrazas de los refugios, de la piedra del valle y más ceñidas.
  t = t.replaceAll("'#b9b7a4'", `'${piedra.losa[1]}'`).replaceAll("'#9aa6a8' : '#84959c'", `'${piedra.muro[1]}' : '${piedra.muro[3]}'`);
  t = cambia(t, 'repisa(t, 5, 3.3);', 'repisa(t, 3.7, 2.7);');
  t = cambia(t, "function puente(m, a, b) {", "export function puente(m, a, b) {");
  t = cambia(t, '  void arroyo;\n  return G;', '  void arroyo;\n  agüita(G, m);\n  return G;');
  return `${t}\n${lee('camino-comun')}\n${lee(cuales)}\nexport { nubesPropias };`;
};
/** La roca que se rompe a su manera: `color` calcula \`piedra\`; `donde`, cuánta roca hay; `bulto`, cómo se levanta. */
const roca = ({ color, donde, bulto = '', cabeza = '' }) => (t) => {
  t = cambia(t, 'float tono(float v, float a, float b){', `${cabeza}\nfloat tono(float v, float a, float b){`);
  t = cambia(t, 'vec3 P = vMundo; float inc = 1. - nm.y;', `vec3 P = vMundo; vec3 fn = normalize(cross(dFdx(vMundo), dFdy(vMundo))); if (dot(fn, cameraPosition - vMundo) < 0.) fn = -fn;
      float inc = 1. - fn.y, muro = smoothstep(.62, .34, fn.y); vec2 tg = normalize(vec2(-fn.z, fn.x) + 1e-4); float uu = dot(P.xz, tg);`);
  t = entre(t, '      float roca = max(smoothstep(lin', '      float nev =', `      float roca = ${donde};\n`);
  t = entre(t, '      vec3 piedra = mix(vec3(', '      vec3 blanco =', color);
  return entre(t, '      float dur = max(roca, nieve*.8);', '  });', `      float dur = max(roca, nieve*.8);\n      nm = normalize(mix(nm, fn, max(roca*.92, nieve*.6)));\n${bulto}\`,\n`);
};
const teleferico = (arriba) => [`ARRIBA = [39.2, 31.6]`, `ARRIBA = [${arriba}]`];
/** Un farol solo donde hay suelo: ni en el aire ni metido en la peña. */
const faroles = [['if (altura(x, z) > q.p.y - 0.75 &&', 'if (!q.que && altura(x, z) < q.p.y + 0.2 && altura(x, z) > q.p.y - 0.95 &&']];
const conNubes = [["import { materialSuelo", "import { nubesPropias } from './camino.js';\nimport { materialSuelo"], [/G\.add\(im\);|G\.add\(im, segunda\(\)\);/, (q) => `${q} G.add(nubesPropias());`]];
const sinHito = (cual) => (t) => cambia(t, `propiosEn(...["${cual}",`, `soloCarro(...["${cual}",`).replace("import { propiosEn } from './calles.js';", "import { propiosEn } from './calles.js';\nconst soloCarro = (...a) => { const g = propiosEn(...a); g.children[0].visible = false; return g; };");

const GRANITO = {
  donde: 'smoothstep(.30, .38, inc + (hn - .5)*.10 + (hf - .5)*.10)*smoothstep(8., 13., P.y)',
  color: `      // Granito: bloques altos partidos por grietas a plomo, con pocas fracturas de través y lloraderas oscuras.
      float ca = floor(fn.x*3.1)*7.3 + floor(fn.z*2.3)*3.1;
      vec3 g3 = lascas(vec2(uu*.36 + ca, P.y*.062 + ca)), g4 = lascas(vec2(uu*.95 - ca, P.y*.19 + 3.*ca));
      vec3 piedra = mix(vec3(.46,.36,.34), vec3(.72,.60,.52), g3.y);
      piedra = mix(piedra, mix(vec3(.34,.27,.29), vec3(.80,.70,.60), g4.y), .34);
      piedra *= mix(1., mix(.62, 1., smoothstep(.02, .10, g3.z)), muro);
      piedra *= mix(1., mix(.86, 1., smoothstep(.0, .06, g4.z)), muro);
      float llora = smoothstep(.62, .78, ruido(vec2(uu*.85 + ca, P.y*.05)))*muro; piedra = mix(piedra, piedra*vec3(.60,.58,.66), llora*.7);
      piedra = mix(piedra, vec3(.70,.60,.52), (1. - muro)*.6);
      // Cada cara, su tono: la que mira al sol, clara; la que le da la espalda, fría y oscura.
      piedra *= mix(vec3(.60,.60,.74), vec3(1.16,1.10,1.02), smoothstep(-.35, .75, fn.x*.75 + fn.z*.35 + (azar1(vec2(ca, 3.)) - .5)*.35));
`,
  bulto: '      nm = normalize(nm + roca*muro*(vec3(tg.x, 0., tg.y)*(g3.x - .5)*.75 + vec3(0., (g4.x - .5)*.5, 0.)));',
};
export const montanas = (V) => {
  const con = (base, mas) => { const r = { ...V[base] }; for (const [k, l] of Object.entries(mas)) r[k] = [...(r[k] ?? []), ...l]; return r; };
  V['m-pinar'] = con('pinar', {
    'terreno.js': [terreno('pinar')],
    'camino.js': [piezas('pinar-piezas', { cama: '#f3e4cc', piedra: { losa: ['#e9d9c0', '#d9c6ab', '#f3e6d0', '#cdb99f'], grada: ['#f3e6d0', '#d9c6ab'], borde: ['#9b8c86', '#b3a398', '#857873'], muro: ['#efdfc6', '#dccbb0', '#f6ead4', '#cfbda2'] } })],
    'suelo.js': [roca(GRANITO), (t) => cambia(t, 'nieve = 47', 'nieve = 99')],
    'teleferico.js': [teleferico([62, 25])],
    'faroles.js': faroles,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('pino')],
  });
};
