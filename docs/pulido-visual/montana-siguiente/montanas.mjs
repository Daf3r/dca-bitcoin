// Las montañas propias (bocetos): cada una cambia el camino, el agua, la roca y la llegada. `VESTIDOS['m-pinar']`, etc.; las lee bocetos.mjs.
// Se cosen al vuelo en la copia, encima del vestido de cada valle. Nada de esto entra en la app.
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { CONTORNOS } from './contornos.mjs';
import { orillaDelPuerto } from './puerto-orilla.mjs';
import { ceibas } from './ceiba.mjs';
import { olas } from './ola.mjs';
import { paradasDeLaOla } from './ola-paradas.mjs';
import { tortugas } from './tortugas.mjs';
import { pinares } from './pinares.mjs';
import { remiendos } from './remiendo.mjs';
import { barrioDelRemiendo } from './remiendo-barrio.mjs';
import { llegadasDelRemiendo } from './remiendo-llegadas.mjs';
import { paradasDelRemiendo } from './remiendo-paradas.mjs';
import { paradasDelVolcan } from './volcan-paradas.mjs';
import { paradasDeLaCeiba } from './ceiba-paradas.mjs';
import { volcanes } from './volcan.mjs';

/** Los guiones y los sitios de los vecinos tal como quedaron en la app con el lote 20: se leen de su commit, porque esta rama guarda el valle de antes, sobre el que se cosen los bocetos. */
const EN_LA_APP = 'bffebb8e', deLaApp = (f) => () => execFileSync('git', ['show', `${EN_LA_APP}:valle3d/fuente/${f}`], { cwd: new URL('.', import.meta.url), encoding: 'utf8', maxBuffer: 1 << 25 });
const VECINOS_DE_HOY = Object.fromEntries(['guiones.js', 'momentos.js', 'camina.js', 'enseres.js', 'circo.js', 'concurso.js', 'fin-de-ano.js'].map((f) => [f, deLaApp(f)]));
/** Los comentarios de JS los quita el compilador; los de los sombreadores van dentro de un texto y viajarían: se quitan aquí, con la sangría. */
const sinNotas = (t) => t.replace(/(^|\s)\/\/ [^\n]*/g, '$1').replace(/\n\s+/g, '\n');
const lee = (n) => { const t = readFileSync(new URL(`./montes/${n}.js`, import.meta.url), 'utf8'); return n.startsWith('remiendo') ? sinNotas(t) : t; };
/** Cambia un texto por otro y falla si no está. */
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
const entre = (t, de, a, por) => { const i = t.indexOf(de), j = t.indexOf(a, i); if (i < 0 || j < 0) throw new Error(`no encuentro «${de.slice(0, 60)}» … «${a.slice(0, 60)}»`); return t.slice(0, i) + por + t.slice(j); };

const terreno = (forma, retoca = (q) => q) => (t) => {
  t = cambia(t, 'function monteEn(x, z) {', 'function monteDeHoy(x, z) {');
  t += `\n/** (bocetos) La montaña de hoy, para verla a lo lejos: su camino, a qué distancia queda un punto y su ladera. */\nexport function deHoy() { const h = (x, z) => Math.max(monteDeHoy(x, z), 0.3), c = cinta(puntosDe(RUTA), 0.8, 9, h, 0.1, 1.75); return { camino: c, cerca: cerca(c, 5), alto: monteDeHoy }; }\n`;
  t = cambia(t, '/**\n * (517) La orilla de acá', `${lee('terreno-comun').replace('/*FORMA*/', () => retoca(lee(forma)))}\n/**\n * (517) La orilla de acá`);
  t = cambia(t, 'export const camino = cinta(puntosDe(RUTA), 0.8, 9, base, 0.1, 1.75);', 'export const camino = cintaPlanta(FORMA.ruta, 0.7, base, { suave1: 7, ancho: FORMA.ancho ?? ((y) => mezcla(1, 0.8, tope(y / 58))), ladea: (y) => mezcla(0.1, 0.4, tope((y - 12) / 24)) });');
  // Un puente o una rama pasan por encima: abajo no dejan tierra pisada ni luz.
  t = cambia(t, 'const c = caminoCerca(x, z), senda =', 'const c1 = caminoCerca(x, z), c = c1 && camino[c1.i].que && c1.y - o > 2.2 ? null : c1, senda =');
  // Al camino se le corta la peña por arriba y se le hace su repisa por abajo. Un puente o un túnel no tocan el suelo.
  t = entre(t, '  const c = caminoCerca(x, z);\n  return c ?', '};\nconst trozos', `  const c = caminoCerca(x, z);
  if (!c || camino[c.i].que) return h;
  const a = ANCHO * camino[c.i].a;
  return h > c.y ? mezcla(c.y - 0.12, h, paso(a * 1.05 + 0.5, a * 1.05 + 1.7, c.d)) : mezcla(c.y - 0.12, h, paso(a * 1.12, a * 1.12 + (FORMA.talud ?? 1.9), c.d));\n`);
  t = entre(t, "rellano('cabana', 872", 'const conRellanos', `for (const [n, [x, z, r, orla, largo]] of Object.entries(FORMA.rellanos)) { const p = new T.Vector3(x, FORMA.piso?.[n] ?? conC(x, z), z); rellanos[n] = p; if (!FORMA.sueltos?.includes(n)) listaRellanos.push({ p, r, orla, largo }); }\n`);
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
/** El camino de losas en vez de asfalto, con lo recorrido encendido por encima. */
const empiedra = ({ cama, piedra }) => (t) => {
  // Ni asfalto, ni raya, ni tira de luz: se encienden las propias losas (montes/caminos.js), que van en la malla de los refugios.
  t = entre(t, '  const G = new T.Group(), cama = barrido(camino,', '  return G;\n}\n\n/** Vidrios', '  const G = new T.Group();\n');
  t = cambia(t, "import { altura, camino, rellanos,", "import { largos, lejosDelCamino, altura, camino, rellanos,");
  return agua(t);
};
/** Las losas y el muro van en la misma malla que los refugios. Se cose al final: hasta ahí, otros buscan esa línea. */
const enLaMalla = ({ cama, piedra }) => (t) => cambia(t, 'const malla = new T.Mesh(m.geometria(), mate()), vidrio', `empedrado(${JSON.stringify({ cama, ...piedra })}, m);\n  const malla = new T.Mesh(m.geometria(), mate({}, MECE)), vidrio`);
/** El agua que cae: hebras de varios anchos que se juntan y se parten, orillas rotas y espuma. Y todo el río, en una sola malla. */
const agua = (t) => {
  t = cambia(t, "vT = tipo; vMundo = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',\n    fragmentShader: `varying vec2 vS;", "vT = tipo; vec3 p = position; if (tipo > 1.5) p.y += .10*sin(uTiempo*2.6 + position.x*4. + position.z*3.); vMundo = p; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }',\n    fragmentShader: `varying vec2 vS;");
  t = cambia(t, "attribute float tipo; varying vec2 vS;", "attribute float tipo; uniform float uTiempo; varying vec2 vS;");
  t = cambia(t, 'float s = abs(vS.x); float v = mix(1.1, 5.2, vT); float y = vS.y*mix(1., .55, vT) - uTiempo*v;', 'float s = abs(vS.x), cae = clamp(vT, 0., 1.); float v = 1.1; float y = vS.y - uTiempo*v;');
  t = cambia(t, 'ruido(vec2(vS.x*mix(4.5, 8., vT), y*.8)); c = mix(c, uEspuma, smoothstep(mix(.70,.36,vT), mix(.84,.70,vT), f)*mix(.62, .95, vT));', 'ruido(vec2(vS.x*4.5, y*.8)); c = mix(c, uEspuma, smoothstep(.70, .84, f)*.62);');
  t = cambia(t, '*.30*(1. - vT);', '*.30;');
  return cambia(t, '      gl_FragColor = vec4(conNiebla(c, vMundo), 1.);\n      #include <tonemapping_fragment>\n      #include <colorspace_fragment>\n      }`,\n  });\n  const cinta', `      if (cae > .01) {
        float tu = ruido(vec2(vS.x*1.7 + 3., vS.y*.42 - uTiempo*1.3)) - .5;
        float h = ruido(vec2(vS.x*1.9 + tu*1.5, vS.y*.24 - uTiempo*1.1))*.50 + ruido(vec2(vS.x*5.3 + tu*2.6 + 7., vS.y*.55 - uTiempo*2.2))*.32 + ruido(vec2(vS.x*13. + tu*3.4, vS.y*1.3 - uTiempo*3.7))*.18;
        vec3 cc = mix(mix(uRio, uRioBajo, .35), mix(uRio, uEspuma, .52), smoothstep(.36, .47, h)); cc = mix(cc, uEspuma, smoothstep(.49, .57, h));
        c = mix(c, cc, cae);
        if (vT > .9 && vT < 1.5) { float bo = (vT > 1.1 ? .15 : s) + (ruido(vec2(vS.y*1.1 - uTiempo*2.4, vS.x*2. + 11.)) - .5)*.55; if (bo > .92) discard; }
        if (vT > 1.5) c = mix(mix(uRio, uEspuma, .62), uEspuma, smoothstep(.30, .55, ruido(vMundo.xy*2.4 - vec2(0., uTiempo*1.4))));
      }
      gl_FragColor = vec4(conNiebla(c, vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }\`,
  });
  const cinta`).replace("g.setAttribute('tipo', new T.BufferAttribute(new Float32Array(p.count).fill(0), 1));", "g.setAttribute('tipo', new T.BufferAttribute(Float32Array.from({ length: p.count }, (_, k) => { const i = Math.floor(k / n), u = c[Math.max(0, i - 2)].p, w = c[Math.min(c.length - 1, i + 2)].p; return 0.9 * paso(0.4, 1.1, (u.y - w.y) / (Math.hypot(u.x - w.x, u.z - w.z) || 1)); }), 1)); // en lo empinado, el agua se pone blanca");
};
/** Los dos de los lados, con las patas colgando del borde: un vaivén corto, cada una a su paso. */
const CUELGAN = [(t) => cambia(t, "      fi.rotation.set(0.05 * sin(f * 1.1) + 0.05, 0, 0.05 * sin(f * 0.7));", "      if (quien !== 'guia') for (const [p, l, q] of [[pi, -1, 0], [pd, 1, 1.7]]) { const v = sin(f * 1.35 + q) * 0.5 + 0.5; p.rotation.set(0.4 + 0.34 * v * paso(-0.3, 0.5, sin(f * 0.21)), 0, 0); }\n      fi.rotation.set(0.05 * sin(f * 1.1) + 0.05, 0, 0.05 * sin(f * 0.7));")];
/** El farolito de los tres, más adentro de su asiento. */
const FAROLITO = [(t) => cambia(t, 'fz = o.z + 1.75;', 'fz = o.z + 1.12;')];
/** Los letreros de las etapas, siempre al filo del camino: antes que clavarlo lejos en la pared, se corre unos metros. */
const LETREROS = [(t) => {
  t = cambia(t, 'if (ds > 2 || ds < -abajo) continue;', 'if (ds > 6 || ds < -Math.max(abajo, 6) || camino[i].que) continue;');
  t = cambia(t, 'for (const d of junto ? [2, 2.5, 3.1, 3.8] : [2, 2.5, 3.1]) {', 'for (const d of junto ? [1.5, 2, 2.5, 3.1] : [1.5, 1.9, 2.4]) {');
  t = cambia(t, 'lejosDelCamino(x, z) < 1.6', 'lejosDelCamino(x, z) < 1.42');
  return cambia(t, 'Math.abs(y - p.y) * 0.7', 'Math.max(0, Math.abs(y - p.y) - 0.35) * 6');
}];
/** En el teléfono, el nombre de un campamento no se sale por la izquierda. */
const ROTULOS = [(t) => cambia(t, '    return enPantalla(p ?? tu.p, dx, dy);', "    const r = enPantalla(p ?? tu.p, dx, dy);\n    if (an < 600 && /^c/.test(k)) { const x = k === 'cima' ? Math.min(141, Math.max(112, an * 0.362)) : 99; if (k === 'cima' && r[0] < x - 6) r[1] -= 21; r[0] = Math.max(r[0], x); }\n    return r;")];
/** Lo de todas: las patas que cuelgan, el farolito, los letreros y los rótulos. */
const CLAROS = [(t) => cambia(cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { sinMatas } from './terreno.js';"), 'const libre = (x, z, r) => lejos', 'const libre = (x, z, r) => !sinMatas(x, z) && lejos')];
/** La hora de verdad, en segundos dentro de la hora: lo suyo de cada montaña se mueve igual en todos los aparatos, sin importar cuándo se abrió la app. */
const RELOJ = { m: [(t) => cambia(t, '  uTiempo: { value: 0 },', '  uTiempo: { value: 0 }, uReloj: { value: 0 },')], v: [(t) => cambia(t, '    U.uTiempo.value = reloj;', '    U.uTiempo.value = reloj;\n    U.uReloj.value = (((reloj + desfase) % 3600) + 3600) % 3600;')] };
const COMUN = { 'materiales.js': RELOJ.m, 'gestos.js': CUELGAN, 'vida.js': FAROLITO, 'letreros.js': LETREROS, 'montar.js': [...ROTULOS, ...RELOJ.v], 'vegetacion.js': CLAROS };
const piezas = (cuales, { cama, piedra, bandera }, retoca = (q) => q) => (t) => {
  t = cambia(t, "import { Modelo, mezcla, paso, semilla } from './util.js';", "import { Modelo, mezcla, paso, semilla, tope } from './util.js';");
  t = cambia(t, "puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : 1;", "puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : (q.a ?? 1);");
  t = empiedra({ cama, piedra })(t);
  t = entre(t, '  // La cumbre: el observatorio.', '  // El mirador del otro lado del río', '  llegada(m, v, ha, b, rellanos.cumbre);\n  propio(m, v, ha, b);\n');
  t = entre(t, '  // El mirador del otro lado del río', '  const malla = new T.Mesh(m.geometria(), mate()), vidrio', '');
  t = enLaMalla({ cama, piedra })(t);
  // Las terrazas de los refugios, de la piedra del valle y más ceñidas.
  t = t.replaceAll("'#b9b7a4'", `'${piedra.losa[1]}'`).replaceAll("'#9aa6a8' : '#84959c'", `'${piedra.muro[1]}' : '${piedra.muro[3] ?? piedra.muro[0]}'`);
  t = cambia(t, 'repisa(t, 5, 3.3);', 'repisa(t, 3.7, 2.7);');
  if (bandera) t = cambia(t, 'b.push([t.x + 2.7, t.y, t.z - 0.9, 8.8,', `b.push([t.x + ${bandera[0]}, t.y, t.z + ${bandera[1]}, ${bandera[2]},`);
  t = cambia(t, "function puente(m, a, b) {", "export function puente(m, a, b) {");
  t = cambia(t, '  void arroyo;\n  return G;', '  void arroyo;\n  agüita(G, m);\n  unSoloRio(G, m);\n  return G;');
  return `${t}\n${lee('camino-comun')}\n${lee('caminos')}\n${retoca(lee(cuales))}\nexport { nubesPropias };`;
};
/** La roca que se rompe a su manera: `color` calcula \`piedra\`; `donde`, cuánta roca hay; `bulto`, cómo se levanta. */
const roca = ({ color, donde, bulto = '', cabeza = '', talla = 'max(roca*.92, nieve*.6)', musgo }) => (t) => {
  if (musgo != null) t = cambia(t, '*.55*step(inc, .55)', `*${musgo}`); // el musgo del pie, en manchas con su orilla: a medias se veía como vidrio verde
  t = cambia(t, 'float tono(float v, float a, float b){', `${cabeza}\nfloat tono(float v, float a, float b){`);
  t = cambia(t, 'vec3 P = vMundo; float inc = 1. - nm.y;', `vec3 P = vMundo; vec3 fn = normalize(cross(dFdx(vMundo), dFdy(vMundo))); if (dot(fn, cameraPosition - vMundo) < 0.) fn = -fn;
      float inc = 1. - fn.y, muro = smoothstep(.62, .34, fn.y); vec2 tg = normalize(vec2(-fn.z, fn.x) + 1e-4); float uu = dot(P.xz, tg);`);
  t = entre(t, '      float roca = max(smoothstep(lin', '      float nev =', `      float roca = ${donde};\n`);
  t = entre(t, '      vec3 piedra = mix(vec3(', '      vec3 blanco =', color);
  t = cambia(t, 'mix(.8, .25, roca)', 'mix(.8, .04, roca)'); // el camino no pinta de tierra la peña de abajo
  return entre(t, '      float dur = max(roca, nieve*.8);', '  });', `      float dur = max(roca, nieve*.8);\n      nm = normalize(mix(nm, fn, ${talla}));\n${bulto}\`,\n`);
};
const teleferico = (arriba) => [`ARRIBA = [39.2, 31.6]`, `ARRIBA = [${arriba}]`];
// Cada farol es una semana (509): los mismos 76 que hoy, en todas las montañas. De pie sobre el borde, uno de cada lado, a distancia pareja y fuera de las vueltas.
const FAROLES = [(t) => entre(t, '/** Dónde cabe un poste:', '/** El resplandor de los que se avivan', `/** Dónde va cada poste: sobre el borde del camino, uno a cada lado por turno, a distancia pareja. Los que caerían en una vuelta, un puente o un túnel se corren al recto más cercano. */
function sitios() {
  const CUANTOS = 76, L = largos.at(-1), en = [], T0 = (i) => camino[Math.max(0, Math.min(camino.length - 1, i))];
  const curva = camino.map((_, i) => { const a = T0(i - 2), b = T0(i + 2); return Math.hypot(b.t.x - a.t.x, b.t.z - a.t.z) / (b.p.distanceTo(a.p) || 1); });
  const vale = camino.map((c, i) => i > 2 && i < camino.length - 3 && [c, T0(i - 1), T0(i + 1)].every((q) => !q.que || q.que === 'rama') && curva[i] < 0.2); // sobre una rama también caben
  // Metros de camino donde sí cabe un poste: se reparten parejos sobre eso.
  const rectos = []; let R = 0; camino.forEach((c, i) => { if (vale[i]) { R += i ? largos[i] - largos[i - 1] : 0; rectos.push([R, i]); } });
  for (let k = 0; k < CUANTOS; k++) {
    const i = rectos.find(([q]) => q >= ((k + 0.5) / CUANTOS) * R)?.[1] ?? rectos.at(-1)[1], q = camino[i], l = k % 2 ? 1 : -1, d = 1.04 * (q.a ?? 1) + 0.2;
    en.push({ x: q.p.x + q.w.x * d * l, y: q.p.y + q.k * d * l + 0.06, z: q.p.z + q.w.z * d * l, s: largos[i] });
  }
  void L; void altura; void lejosDelCamino;
  return en;
}
`), (t) => cambia(t, "const poste = new Modelo().cil(0.12, 0.075, 1.75, '#2c3d4d', { y: -0.1, n: 6 }).cil(0.17, 0.17, 0.07, '#22303d', { y: 0.8, n: 6 }).geometria();", `// Un farolito de verdad: su pie, el poste, el platito, el vidrio apagado y su techito. Apagado también se ve que es un farol.
  const poste = new Modelo().cil(0.15, 0.12, 0.16, '#33424e', { y: 0.06, n: 7 }).cil(0.055, 0.07, 0.72, '#3c4d5a', { y: 0.44, n: 6 }).cil(0.08, 0.17, 0.09, '#33424e', { y: 0.79, n: 7 }).cil(0.12, 0.12, 0.27, '#c3ced1', { y: 0.96, n: 7 }).cil(0.24, 0.04, 0.17, '#33424e', { y: 1.17, n: 7 }).geometria();`)];
/** La tierra pisada a los lados del camino: se deshace en la hierba, sin filo, y no es de color cartón. */
const TIERRA = [(t) => cambia(t, 'c = mix(c, mix(c, vec3(.50,.36,.21), mix(.8, .04, roca)), smoothstep(.5, .75, sen + (hf - .5)*.35));', `float pis = smoothstep(.30, 1.25, sen + (hf - .5)*.55 + (fbm(P.xz*.55 + 4.) - .5)*.9);
      c = mix(c, mix(c, mix(vec3(.44,.36,.20), prado, .30), mix(.72, .04, roca)), pis);`),
  (t) => cambia(t, 'smoothstep(.5, .75, sen))));', '.7*pis)));')];
const conNubes = [["import { materialSuelo", "import { nubesPropias } from './camino.js';\nimport { materialSuelo"], [/G\.add\(im\);|G\.add\(im, segunda\(\)\);/, (q) => `${q} G.add(nubesPropias());`],
  // La del fondo es la que ya se subió: la de hoy, con su propio terreno (piezas/de-hoy.js).
  (t) => cambia(t, '.map(montanaLejos)', '.map(deHoyLejos)').replace("import { fbm, mezcla, paso, ruido, semilla, tabla, tinta } from './util.js';", "import { fbm, mezcla, paso, ruido, semilla, tabla, tinta, tope } from './util.js';\nimport { deHoy, PICO } from './terreno.js';"),
  (t) => `${t}\n${readFileSync(new URL('./piezas/de-hoy.js', import.meta.url), 'utf8')}`];
/** Sin la pieza que iba en la montaña; y el carro de cada valle, fundido con las casas: una malla, sus vidrios y su luz con los del pueblo (4 dibujos menos). */
const sinHito = (cual) => (t) => {
  let pone = null; void cual;
  t = t.replace(/\n {2}G\.add\(propiosEn\(\.\.\.(\[.*?\])\)\);/, (_, l) => { const [, , , , carro, [x, z, ry] = [-8.6, 110.6, -0.3]] = JSON.parse(l); pone = { carro, x, z, ry }; return ''; });
  if (!pone) throw new Error('no encuentro el carro del pueblo');
  t = t.replace("import { propiosEn } from './calles.js';", "import { TRANSPORTE } from './calles.js';");
  return cambia(t, '  const quieto = new T.Mesh(m.geometria(), mate())', `  { const { carro, x, z, ry } = ${JSON.stringify(pone)}, y = altura(x, z) + 0.02, hc = [], c = Math.cos(ry), s = Math.sin(ry);
    m.en({ x, y, z, ry }, () => v.en({ x, y, z, ry }, () => TRANSPORTE[carro](m, v, m, hc, semilla(carro.length * 13))));
    for (const [a, b, d, r] of hc) hal.push([x + a * c + d * s, y + b, z - a * s + d * c, r]); }
  const quieto = new T.Mesh(m.geometria(), mate())`);
};

const GRANITO = {
  musgo: 'smoothstep(.55, .60, ruido(P.xz*.42 + P.y*.21))*smoothstep(.60, .52, inc)',
  donde: 'smoothstep(.33, .35, inc + (hn - .5)*.10 + (hf - .5)*.10)*smoothstep(8., 13., P.y)',
  color: `      // Granito: bloques altos partidos por grietas a plomo, con pocas fracturas de través y lloraderas oscuras.
      float ca = floor(fn.x*3.1 + .37)*7.3 + floor(fn.z*2.3 + .41)*3.1;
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
const BASALTO = {
  musgo: 'smoothstep(.55, .60, ruido(P.xz*.42 + P.y*.21))*smoothstep(.60, .52, inc)',
  donde: 'max(max(smoothstep(.385, .405, inc + (hn - .5)*.12), smoothstep(19., 25., P.y + (hn - .5)*15. + (hf - .5)*5.)), smoothstep(12.6, 10.6, abs(P.x - 28.6))*smoothstep(4., 8., P.z)*smoothstep(35., 32., P.z + hn*3.))*smoothstep(10., 14., P.y)',
  color: `      // Basalto: por fuera, coladas negras; el color es solo de adentro: capas de fuego viejo y, abajo, el reflejo del agua.
      vec2 qv = (P.xz - vec2(27., -6.))/vec2(21., 15.); float dentro = smoothstep(1.02, .97, length(qv))*smoothstep(24., 28., P.y);
      float ca = floor(fn.x*3.1 + .37)*7.3 + floor(fn.z*2.3 + .41)*3.1;
      vec3 g3 = lascas(vec2(uu*.42 + ca, P.y*.17 + ca)), g4 = lascas(vec2(uu*1.05 + 2.*ca, P.y*.05 - ca));
      vec3 piedra = mix(vec3(.030,.030,.046), vec3(.105,.098,.125), g3.y);
      piedra = mix(piedra, vec3(.150,.140,.165), smoothstep(.55, .8, ruido(P.xz*.16 + P.y*.05))*(1. - muro)*.8);
      float capa = P.y*.42 + (hn - .5)*1.3 + sin(uu*.12)*.3, n1 = azar1(vec2(floor(capa), 4.)), bo = smoothstep(.0, .12, fract(capa))*smoothstep(1., .9, fract(capa));
      vec3 capas = n1 < .28 ? vec3(.66,.27,.11) : n1 < .52 ? vec3(.42,.13,.08) : n1 < .76 ? vec3(.80,.45,.18) : vec3(.27,.13,.14); capas *= mix(.72, 1., bo)*mix(.86, 1.08, g3.y);
      vec3 colu = mix(vec3(.06,.055,.08), vec3(.17,.15,.17), g4.y)*mix(.45, 1., smoothstep(.02, .14, g4.z));
      piedra = mix(piedra, mix(colu, capas, smoothstep(33., 37., P.y + (hn - .5)*3.)), dentro);
      // Un filo rojizo, apenas, donde la boca se rompió.
      piedra = mix(piedra, vec3(.24,.085,.055), smoothstep(43., 54., P.y + (hn - .5)*8.)*(1. - dentro)*smoothstep(.62, .8, g3.x)*.7);
      piedra *= mix(1., mix(.62, 1., smoothstep(.02, .10, g3.z)), muro*(1. - dentro));
      piedra *= mix(vec3(.70,.72,.94), vec3(1.42,1.36,1.32), smoothstep(-.35, .75, fn.x*.75 + fn.z*.35 + (azar1(vec2(ca, 3.)) - .5)*.3));
      // La luz del agua, que baila en la pared.
      float baile = 1. - abs(ruido(vec2(uu*.34 + uTiempo*.16, P.y*.62 - uTiempo*.22)) + ruido(vec2(uu*.5 - uTiempo*.13, P.y*.8 + uTiempo*.11)) - 1.)*2.1;
      baile = max(baile, 0.); piedra += vec3(.03,.42,.38)*dentro*smoothstep(43., 30., P.y)*(.20 + .30*baile*baile);
`,
  bulto: '      nm = normalize(nm + roca*muro*(vec3(tg.x, 0., tg.y)*(mix(g3.x, g4.x, dentro) - .5)*.7));',
};
// La concha: las mismas placas que levanta el terreno (montes/tortuga.js), con sus anillos, sus rayas de miel y musgo en lo plano.
const CONCHA = {
  musgo: '0.',
  talla: '0.',
  donde: 'step(length((P.xz - vec2(14., -4.))/vec2(P.x < 14. ? 56. : 32., 40.)), 1.085)*smoothstep(7., 9.5, P.y)',
  color: `      float LL = P.x < 14. ? 56. : 32.; vec2 qv = (P.xz - vec2(14., -4.))/vec2(LL, 40.); float q0 = clamp(length(qv), .0001, .9999), ee = mix(.72, .95, smoothstep(0., 1., clamp(-qv.x/q0, 0., 1.)));
      // En los cortes del camino la planta engaña: se promedia con lo que diría la altura, y la junta no sale en zigzag.
      float qh = sqrt(max(0., 1. - pow(clamp((P.y - 9.6)/42., 0., 1.), 1./ee))), qR = clamp(mix(q0, qh, .78*smoothstep(1.02, .96, q0)*smoothstep(.22, .40, q0)), .0001, .9999), qf = asin(qR)/1.5708; vec2 dv = qv/length(qv), UV = dv*qf, AB = vec2(UV.x*LL*1.38, 42.*pow(1. - qR*qR, ee));
      // Las mismas placas de montes/tortuga.js: cinco grandes, las de la cresta y las del borde.
      const vec2 CT[16] = vec2[16](vec2(-36.5,22.0), vec2(-21.9,22.0), vec2(-7.3,22.0), vec2(7.3,22.0), vec2(21.9,22.0), vec2(-29.2,34.6), vec2(-14.6,34.6), vec2(0.0,34.6), vec2(14.6,34.6), vec2(-58.4,9.4), vec2(-43.8,9.4), vec2(-29.2,9.4), vec2(-14.6,9.4), vec2(0.0,9.4), vec2(14.6,9.4), vec2(29.2,9.4));
      float da = 99., db = 99., cual = 0.; vec2 dl = vec2(0.);
      for (int i = 0; i < 16; i++) { vec2 e = AB - CT[i]; float d = length(e); if (d < da) { db = da; da = d; cual = float(i); dl = e; } else if (d < db) db = d; }
      float gi = (atan(qv.y, qv.x)/3.14159)*13., gg = fract(gi), orla = smoothstep(.928, .932, qR), canto = mix(min(db - da, (.93 - qR)*230.), min((qR - .93)*150., min(gg, 1. - gg)*11.), orla);
      cual = mix(cual, 20. + floor(gi), orla); float az1 = azar1(vec2(cual, 7.));
      canto += (ruido(AB*.42) - .5)*.55 + (ruido(AB*1.5) - .5)*.2;
      // Cada placa, de su verde: unas aceituna, otras más hondas; dorada en el medio y con la panza alumbrada desde arriba, que es lo que la hace ver abombada.
      vec3 piedra = az1 < .34 ? vec3(.072,.150,.082) : az1 < .67 ? vec3(.125,.180,.062) : vec3(.090,.205,.090); piedra = mix(piedra, mix(vec3(.330,.330,.100), vec3(.215,.330,.120), azar1(vec2(cual, 3.))), smoothstep(1.2, 8.5, canto)*.80);
      piedra *= mix(1. + .30*clamp(dl.y/8., -1., 1.), 1., orla);
      // Sus años, apenas: tres o cuatro líneas por placa que se borran a ratos.
      float ano = canto*.62 + az1*3., linea = smoothstep(.10, .0, abs(fract(ano) - .5))*smoothstep(.8, 1.8, canto)*smoothstep(.42, .62, ruido(AB*.16 + cual*3.));
      piedra *= 1. - .16*linea; piedra *= .86 + .28*ruido(AB*.75 + az1*9.); piedra = mix(piedra, piedra*vec3(1.30,1.20,.94), smoothstep(.56, .80, ruido(vec2(atan(dl.y, dl.x)*3.2 + cual, length(dl)*.25)))*.4);
      if (orla > .5) piedra = mix(piedra, vec3(.40,.42,.20), smoothstep(1.005, 1.02, length(qv))*.8);
      // El borde de cada placa, apenas más claro; la junta, un surco con tierra.
      piedra = mix(mix(piedra, vec3(.44,.48,.21), .62), piedra, smoothstep(1.05, 1.75, canto)); piedra = mix(vec3(.036,.066,.032), piedra, smoothstep(.55, .85, canto));
      // La vida: musgo en las juntas, a tramos; manchas en lo plano; y arriba, zacate de verdad, que es lo primero que se ve de un cerro.
      float jun = smoothstep(2.0, .5, canto + (hf - .5)*1.3)*smoothstep(.34, .52, ruido(AB*.21 + 2.) + (hn - .5)*.4), man = smoothstep(.60, .70, ruido(UV*5.4 + 11.)*.72 + hn*.34 + (hf - .5)*.10)*smoothstep(.55, .75, nm.y);
      float lomo = smoothstep(39., 48., P.y + (hn - .5)*13. + (hf - .5)*5.), mus = max(max(jun, man), lomo);
      piedra = mix(piedra, mix(vec3(.105,.225,.060), vec3(.200,.330,.085), hf), max(jun, man*.85)*(1. - lomo));
      roca *= 1. - lomo;
`,
};
// El cerro de la ceiba: tierra y pasto; de roca, nada.
const CERRO = { musgo: '0.', talla: '0.', donde: '0.', color: '      vec3 piedra = vec3(.16,.22,.09);\n' };
// Los picos bajo las islas: pizarra azul en caras grandes y la nieve donde se puede posar.
const PICOS = {
  musgo: '0.', talla: 'roca*.85',
  donde: 'smoothstep(14.5, 16.5, P.y + (hn - .5)*4.)*smoothstep(.26, .40, inc + (g2.x - .5)*.22 + (hf - .5)*.10)',
  color: `      float ca = floor(fn.x*2.6)*7.3 + floor(fn.z*2.1)*3.1; vec3 g3 = lascas(vec2(uu*.20 + ca, P.y*.13 + ca)), g4 = lascas(vec2(uu*.7 - ca, P.y*.4 + 3.*ca));
      vec3 piedra = mix(vec3(.085,.170,.290), vec3(.270,.430,.590), g3.y); piedra = mix(piedra, mix(vec3(.06,.13,.24), vec3(.40,.56,.68), g4.y), .3); piedra *= .82 + .18*smoothstep(.0, .06, g3.z);
      piedra *= mix(vec3(.70,.76,.92), vec3(1.22,1.16,1.06), smoothstep(-.35, .8, fn.x*.7 + fn.z*.35));
`,
};
// El hielo de la ola: franjas que siguen su curva, una dentro de otra, con su línea blanca; grietas finas, nieve en lo plano y una luz que sube por dentro cada medio minuto.
const FRANJAS = `float vuelta(float f){ float t = fract(uReloj/30.)*40. - 7.; return smoothstep(4.2, .0, abs(26. - t - f)); }
vec3 franjas(vec3 P, float f, float ny){
  float w = f + (ruido(P.xz*.11 + P.y*.07) - .5)*1.1 + (ruido(P.xy*.45) - .5)*.16, c = floor(w), q = fract(w), a = azar1(vec2(c, 5.)), an = ruido(vec2(c*3.1, (P.x + P.y)*.12));
  vec3 h = a < .28 ? vec3(.10,.38,.62) : a < .54 ? vec3(.20,.56,.76) : a < .82 ? vec3(.42,.76,.87) : vec3(.05,.27,.50);
  // Cada franja es una capa: honda de un lado, casi blanca del otro, con su línea de aire que se corta a ratos.
  h = mix(h*.86, h*1.22 + vec3(.05,.08,.08), smoothstep(.0, .95, q)); h = mix(h, vec3(.84,.95,.985), smoothstep(.15*an + .02, .0, q)*.9);
  h = mix(h, vec3(.70,.90,.96), smoothstep(.06, .0, abs(q - .30 - an*.3))*step(.5, azar1(vec2(c, 9.)))*smoothstep(.35, .6, an)*.7);
  // Adentro: burbujas y velos de aire; por fuera, unas pocas grietas cortas.
  float ve = ruido(vec2(w*2.2, (P.x + P.y)*.22)); h = mix(h, h*1.2 + .06, smoothstep(.56, .80, ve)*.7);
  vec3 l = lascas(P.xy*vec2(.17,.14) + P.z*.09); h += vec3(.16,.17,.16)*smoothstep(.045, .010, l.z)*smoothstep(.56, .72, ruido(P.xy*.085 + P.z*.06)); h *= .95 + .10*l.x;
  h = mix(h, vec3(.93,.96,.99), smoothstep(.86, 1.06, ny + (ruido(P.xz*.34) - .5)*.5)*.9);
  return h; }`;
const LASCAS_DE = () => { const t = readFileSync(new URL('../../../valle3d/fuente/suelo.js', import.meta.url), 'utf8'), i = t.indexOf('vec3 lascas('); if (i < 0) throw new Error('no encuentro lascas'); return t.slice(i, t.indexOf('\n}', i) + 2); };
const OLEAJE = {
  musgo: '0.',
  talla: '0.',
  cabeza: `uniform float uReloj;\n${FRANJAS}`,
  donde: 'smoothstep(3.4, 5., P.y - 12. + (hn - .5)*2.)*step(-46., P.z)*smoothstep(35., 32.5, P.z + (hn - .5)*3.)*smoothstep(-33., -24., P.x + (hn - .5)*8.)*step(P.x, 40.)',
  color: `      float tz = P.z > -2. ? 1. - pow(clamp((P.z + 2.)/37., 0., 1.), 1.3) : 1.; float fr = (1. - tz)*25. + max(0., -2. - P.z)*.34 - ((P.x - 6.)/max(tz, .05))*.028;
      vec3 piedra = franjas(P, fr, 0.);
      // La nieve se acostó en vetas, a lo largo de la ola; abajo asoma más hielo que arriba.
      float ve2 = ruido(vec2(fr*.62 + 3., (P.x + P.y)*.045)) + .30*(ruido(vec2(fr*1.9, (P.x + P.y)*.11)) - .5), ni = smoothstep(.40, .50, ve2 + clamp((P.y - 27.)*.0095, -.13, .26) + (hf - .5)*.09); ni = max(ni, smoothstep(4.6, 2.2, 4.7 + 26.6*tz - P.x + (hn - .5)*1.6));
      piedra = mix(piedra, mix(vec3(.93,.96,.985), vec3(.77,.88,.955), smoothstep(.42, .0, fract(fr*.62 + .5*ruido(vec2(fr*.3, (P.x + P.y)*.06))))*(.35 + .65*hn)), ni); piedra = mix(piedra, vec3(.70,.85,.93), smoothstep(.0, .5, ni)*smoothstep(1., .5, ni)*.6);
`,
};
// La de hoy, sin tocar su perfil: caras grandes con zonas rotas, y la nieve solo donde se puede posar.
const CARAS = {
  donde: 'max(smoothstep(lin - .5, lin + .5, P.y), smoothstep(.40, .46, inc + (g2.x - .5)*.12)*smoothstep(1.2, 3., P.y))',
  color: `      fn = normalize(mix(nm, fn, .5));
      float ca = floor(fn.x*2.6)*7.3 + floor(fn.z*2.1)*3.1, rota = smoothstep(.52, .66, ruido(P.xy*vec2(.10, .13) + 5.));
      vec3 g3 = lascas(vec2(uu*.17 + ca, P.y*.10 + ca)), g4 = lascas(vec2(uu*.62 - ca, P.y*.34 + 3.*ca));
      float punta = smoothstep(51.5, 53., P.y), nieve0 = nieve;
      vec3 p0 = mix(vec3(.130,.235,.330), vec3(.300,.440,.520), g1.y); p0 = mix(p0, mix(vec3(.085,.170,.275), vec3(.42,.53,.58), g2.y), .42); p0 *= .88 + .12*smoothstep(.0, .09, g1.z);
      vec3 piedra = mix(vec3(.150,.255,.345), vec3(.335,.470,.545), g3.y);
      piedra = mix(piedra, mix(vec3(.085,.165,.27), vec3(.44,.55,.60), g4.y), .16 + .42*rota);
      piedra *= mix(1., .80 + .20*smoothstep(.0, .05, g3.z), muro)*mix(1., .86 + .14*smoothstep(.0, .08, g4.z), rota);
      piedra *= mix(vec3(.62,.68,.86), vec3(1.26,1.18,1.06), smoothstep(-.35, .8, fn.x*.7 + fn.z*.35 + (azar1(vec2(ca, 3.)) - .5)*.25));
      piedra = mix(piedra, piedra*vec3(.82,1.02,.86), (1. - smoothstep(18., 32., P.y))*.55);
      // La nieve: arriba, la de siempre; más abajo, posada en las repisas.
      nieve = max(nieve*smoothstep(\${n(nieve)} + 2., \${n(nieve)} + 9., P.y + (hn - .5)*5.), smoothstep(.60, .69, fn.y + (g2.x - .5)*.08)*smoothstep(\${n(nieve)} - 8., \${n(nieve)} + 1., P.y + (hn - .5)*9.));
      nieve *= 1. - .92*smoothstep(.56, .42, fn.y)*smoothstep(\${n(nieve)} + 17., \${n(nieve)} + 11., P.y);
      nieve = mix(nieve, nieve0, punta); piedra = mix(piedra, p0, punta);
`,
  bulto: '      nm = normalize(nm + roca*(1. - nieve)*(1. - punta)*(vec3((g3.x - .5)*.8, (g3.y - .5)*.35, (g3.y - .5)*.45) + rota*vec3((g4.y - .5)*.5, (g4.x - .5)*.3, (g4.x - .5)*.35)));',
};
// Granito claro, con nieve en las orillas de lo alto y hierba en las de abajo.
const DE_HOY = { cama: '#8d8a86', piedra: { nieve: 33, losa: ['#b9ad9c', '#a3998c', '#c9bda9'], grada: ['#bdb1a0', '#a99e90', '#cbbfac'], muro: ['#b9bdb8'], bordillo: ['#a9b3b5', '#c0c5c2', '#96a3a8', '#b6bdbc'], canto: { tonos: ['#8fa0a8', '#a9b6ba', '#77888f', '#c2cbcc'], cubre: 0.5, alto: 0.24 }, mata: ['#4f9a48', '#77b356', '#3d8547'], hastaMata: 19 } };
/** Los borradores de la primera montaña: un cuerpo esculpido (montes/cuerpo-comun.js y montes/cuaja.js) sobre el pie de hoy, con el observatorio y la bandera de siempre. */
const LASCAS_JS = (q) => q.replace('/*LASCAS*/', LASCAS_DE);
const esculpida = (n, { cama = '#8d8a86', piedra, observatorio = true, de = n, retoca = (q) => q }) => [
  (t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';\nimport { ruido } from './util.js';"),
  (t) => { const d0 = '  // La cumbre: el observatorio.', a = '  // El mirador del otro lado del río', i = t.indexOf(d0), j = t.indexOf(a), obs = t.slice(i, j); t = piezas(`${de}-piezas`, { cama, piedra }, (q) => `${cocida(n, LASCAS_JS(lee('cuaja')))}\n${observatorio ? 'function llegada() {}\n' : ''}${retoca(q)}`)(t); return observatorio ? cambia(t, '  llegada(m, v, ha, b, rellanos.cumbre);\n', obs.replace('repisa(o, 4.3, 3.4, true)', 'repisa(o, 3.9, 3.1, true)')) : t; }];
/** Con qué se esculpió cada cuerpo: si cambia una de estas fuentes, lo cocido ya no vale y se vuelve a esculpir al abrir. */
export const huellaDe = (n) => createHash('sha1').update(['cuerpo-comun', 'terreno-comun', n].map(lee).join()).update(lee('cuaja').split('/** Una malla con sus datos')[0].split('function cuaja(')[1]).update(n === 'cielo-a' ? lee('cielo-comun') + lee('cielo-a-piezas').match(/const quieta.*|const VECINOS.*/g).join() : n === 'reino' ? lee('reino-ropa') + lee('reino-piezas').match(/const VECINOS.*/)[0] : n.startsWith('ceiba-') ? lee('ceiba-comun') + lee(`${n}-piezas`).match(/const quieta.*/)[0] : '').digest('hex').slice(0, 12);
const cocida = (n, t) => { const f = new URL(`./montes/${n}.cocido`, import.meta.url); if (process.env.CRUDO || !existsSync(f)) return t.replace('/*COCIDO*/', ''); const [h, d] = readFileSync(f, 'utf8').split('\n'); if (h !== huellaDe(n)) { console.warn(`${n}: el cuerpo cambió; falta «node cuece.mjs ${n}»`); return t.replace('/*COCIDO*/', ''); } t = t.replace('/*COCIDO*/', d); return d[0] === '~' ? t.replace(/  const nx = Math\.ceil[\s\S]*?return \{ P, N, I \};\n/, '') : t; }; // ya cocido, el molde no viaja
const cuerpoDe = (n, retoca = (q) => q) => terreno(n, (q) => `${lee('cuerpo-comun')}\n${retoca(q)}`);
export const montanas = (V) => {
  const con = (base, mas) => { const r = { ...V[base] }; for (const [k, l] of Object.entries(mas)) r[k] = [...(r[k] ?? []), ...l]; return r; };
  V['m-hoy'] = {
    'terreno.js': [(t) => cambia(t, '  return z > -40 ? -suave(-h, -techo(x, z), 0.7) : h;', `  // Repisas: escalones anchos y desiguales, que en el filo no se notan para que el perfil sea el de siempre.
  const rep = paso(19, 29, h) * paso(52, 46, h) * paso(0.06, 0.42, s);
  if (rep > 0) { const u = h / 6.6 + (ruido(x * 0.055 + 3, z * 0.055) - 0.5) * 1.9 + abanico * 0.34, f = u - Math.floor(u); h += rep * 6.6 * (paso(0.34, 0.8, f) - f) * 0.92; }
  return z > -40 ? -suave(-h, -techo(x, z), 0.7) : h;`),
      (t) => cambia(t, 'export const camino = cinta(puntosDe(RUTA), 0.8, 9, base, 0.1, 1.75);', 'export const camino = cinta(puntosDe(RUTA), 0.8, 9, base, 0.1, 1.75);\nfor (const c of camino) c.a = mezcla(1, 0.7, tope(c.p.y / 56));'),
      (t) => cambia(t, 'if (h > 42) return 1.05;\n    if (h > 16) return 1.75;', 'if (h > 17) return 1.15;'),
      // El tajo del río bajo el puente colgante: el agua cae detrás y sigue por el fondo. La silueta no lo nota.
      (t) => cambia(t, 'const conRellanos = (x, z) => {\n  let h = conC(x, z);', `/** El fondo del tajo: del salto de atrás hasta donde el río vuelve a su cauce. */
const fondoTajo = (z) => mezcla(26, 24.4, paso(21, 32, z));
const tajo = (x, z, h) => {
  const k = paso(20.4, 21.1, z) * paso(33.5, 31, z), u = tope(((x - 17.4) * 8.5 - (z - 27.4) * 3.7) / 85.9), q = Math.hypot(x - 17.4 - u * 8.5, z - 27.4 + u * 3.7);
  // Por donde pasa el puente, la peña le deja aire.
  if (q < 2.6 && x > 18.4) h = Math.min(h, mezcla(27.1 + 1.2 * paso(0.86, 1, u), h, paso(1.5, 2.6, q)));
  if (k <= 0 || x < 15 || x > 28) return h;
  const c = 21.2 + Math.sin(z * 0.7) * 0.25, d = Math.abs(x - c) + (ruido(x * 0.5, z * 0.4) - 0.5) * 0.9;
  return Math.min(h, mezcla(h, mezcla(fondoTajo(z) - 0.1, h, paso(1.7, 3.5, d)), k));
};
const conRellanos = (x, z) => {
  let h = tajo(x, z, conC(x, z));`),
      (t) => cambia(t, 'export const rioBajo = cinta(', `for (const q of rioAlto) if (q.p.z > 20.9 && q.p.z < 33) { const y = fondoTajo(q.p.z) + 0.12; if (y < q.p.y) { q.p.y = y; q.k = 0; } }
export const rioBajo = cinta(`)],
    'camino.js': [(t) => cambia(t, "import { Modelo, mezcla, paso, semilla } from './util.js';", "import { Modelo, mezcla, paso, semilla, tope } from './util.js';"), (t) => cambia(t, "puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : 1;", "puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : (q.a ?? 1);"),
      empiedra(DE_HOY), (t) => `${t}\n${lee('camino-comun')}\n${lee('caminos')}\n${lee('hoy-piezas')}`,
      (t) => entre(t, '  puente(m, sale.p', '  const malla = ', `  puenteCuelga(m, new T.Vector3(sale.p.x, sale.p.y + 0.12, sale.p.z).addScaledVector(hacia, 1.2), new T.Vector3(mi.x, mi.y + 0.16, mi.z).addScaledVector(hacia, -2.95));
  mirador(m, v, ha, mi);
  asiento(m, rellanos.osos, { arriba: '#eef5fb', tapa: ['#f7fbff', '#e6eff7'], hielo: true, ancho: [5.3, 4.7] });
  nacimiento(m, rellanos.osos);
`),
      (t) => cambia(t, '  // El salto: una cortina que cae del final', `  // El salto de detrás del puente, y la espuma donde pega.
  const arr = rioAlto.filter((q) => q.p.z < 20.9).at(-1).p, aba = rioAlto.find((q) => q.p.z > 21.6).p;
  G.add(new T.Mesh(cortina([arr.x, arr.y + 0.05, arr.z], [aba.x, aba.y - 0.1, aba.z + 0.5], 0.7, 1.1, 0.9), m), new T.Mesh(remanso(aba.x, aba.y + 0.06, aba.z + 0.9, 1.7, 1.3), m));
  // El salto: una cortina que cae del final`), enLaMalla(DE_HOY),
      (t) => cambia(t, '  void arroyo;\n  return G;', '  void arroyo;\n  unSoloRio(G, m);\n  return G;'),
      (t) => cambia(t, "cinta(rioAlto, 0.42, 0.8, -0.3, 'inicio', 0.42)", 'cinta(rioAlto.slice(NACE()), 0.8, 0.8, -0.3, false, 0.42)')],
    'gestos.js': CUELGAN, 'vida.js': FAROLITO,
    'vegetacion.js': [(t) => cambia(t, "if (y < 0.1 || y > 44 ||", "if (y < 0.1 || y > 27 ||"), (t) => cambia(t, 'if (n.p.y > 41 ||', 'if (n.p.y > 23 ||')],
    'suelo.js': [roca(CARAS), ...TIERRA, (t) => cambia(t, '      float claro = max(', `      // El aire: hacia arriba, lo de siempre se ve un poco más lejos y más claro.
      c = mix(c, mix(vec3(.62,.80,.90), vec3(.16,.24,.42), uNoche), smoothstep(16., 40., P.y)*smoothstep(54., 46., P.y)*(1. - nieve)*.15);
      float claro = max(`),
      (t) => cambia(t, 'float sen = max(vZona.y, 0.)*(1. - nieve);', 'float sen = max(vZona.y, 0.)*(1. - nieve)*smoothstep(27., 19., P.y);'),
      (t) => cambia(t, 'mix(vec3(.24,.23,.17), vec3(.42,.39,.29), g2.y)*(.8 + .4*hf)', 'mix(mix(vec3(.24,.23,.17), vec3(.42,.39,.29), g2.y), mix(vec3(.10,.17,.23), vec3(.20,.29,.35), g2.y), smoothstep(20., 27., P.y))*(.8 + .4*hf)')],
    'faroles.js': FAROLES,
  };
  V['m-piedra'] = con('piedra', {
    'terreno.js': [terreno('piedra')],
    'camino.js': [(t) => cambia(t, "from './util.js';\nimport { UA }", "from './util.js';\nimport { ruido } from './util.js';\nimport { UA }"), // Losa negra de lava y el canto claro, casi entero: así se lee sobre la roca oscura.
      piezas('piedra-piezas', { cama: '#3a343c', piedra: { losa: ['#6a626c', '#5a535d', '#79707a', '#4f4953'], grada: ['#79707a', '#635b66'], muro: ['#8d7f80', '#7a6e73', '#9c8d8b', '#6b6068'], canto: { tonos: ['#f0dfbb', '#dcc69c', '#f8ecd2', '#cdb58a'], cubre: 0.94, alto: 0.34 }, zanca: ['#e6d3ab', '#d6c096', '#f0e0bd'], bordillo: ['#d9c49c', '#e6d3ab', '#cdb78d'], fin: 3, mata: ['#5f9a3f', '#8abf50', '#4a8436'], hastaMata: 15 } }, (q) => q.replace('/*POZAS*/', () => lee('piedra').match(/const POZAS = (\[.*?\]);/)[1]))],
    ...COMUN,
    'suelo.js': [roca(BASALTO), ...TIERRA],
    'teleferico.js': [teleferico([70, 26])],
    'faroles.js': FAROLES,
    'cielo.js': [(t) => cambia(t, '[7, 296, 1660, 250, 9, 21], ', '')], // una nube que asomaba, a medias, entre los dientes del borde
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('arco')],
  });
  V['m-tortuga'] = con('costa', {
    'terreno.js': [terreno('tortuga')],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { junta, pendiente } from './terreno.js';\nimport { ruido } from './util.js';"), // Arena apisonada con conchas, y piedritas de playa en el canto.
      piezas('tortuga-piezas', { cama: '#e9d3a2', piedra: { arena: true, losa: ['#ecdcbd', '#dcc8a4', '#f5e8cf', '#cfba96'], grada: ['#f0dfbb', '#e0ca9c'], muro: ['#d3c089', '#c9b384', '#e6d4a8', '#b8a273'], muroPie: '#2f6b4a', fin: 3, canto: { tonos: ['#fbf0dc', '#e9c9a8', '#cdb48c', '#f4d9cc', '#b9a27c'], cubre: 0.42, alto: 0.2 }, concha: ['#fff4e4', '#f6b9a2', '#ffd9b8', '#f3e0f0'], mata: ['#57a84c', '#86c25a', '#3f8f45'], hastaMata: 60 } })],
    ...COMUN,
    'suelo.js': [roca(CONCHA), ...TIERRA,
      // La luz de las losas, corta y dorada: sobre el verde, la naranja de siempre dejaba una mancha café.
      (t) => cambia(t, 'vec3(1.,.42,.10)*vZona.w*vZona.w*', 'vec3(1.,.74,.26)*pow(vZona.w, 5.)*')],
    'teleferico.js': [teleferico([31, 37])],
    'faroles.js': FAROLES,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('molino')],
  });
  V['m-pinar'] = con('pinar', {
    'terreno.js': [terreno('pinar')],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { filos } from './terreno.js';"), // Piedra con musgo y, a ratos, tablones de pino.
      piezas('pinar-piezas', { cama: '#6b5a4c', piedra: { losa: ['#ddccb4', '#c9b79f', '#ebdcc6', '#b7a792'], grada: ['#e6d6bd', '#cbb99f'], muro: ['#b9a698', '#a59286', '#c8b6a5', '#94827a'], canto: { tonos: ['#a3948b', '#bcada0', '#8b7d76', '#cfc2b2'], cubre: 0.45, alto: 0.24 }, tablas: [27, 9.5], fin: 3, musgo: ['#6fa04a', '#88b457', '#5a8b40'], mata: ['#5c8f45', '#7dab55', '#4a7c3c'], hastaMata: 60 }, bandera: [-2.5, -1.6, 9.6] })],
    ...COMUN,
    'suelo.js': [roca(GRANITO), ...TIERRA, (t) => cambia(t, 'nieve = 47', 'nieve = 99')],
    'teleferico.js': [teleferico([62, 25])],
    'faroles.js': FAROLES,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('pino')],
  });
  // El frío llega hasta el fondo: el cafetal escarchado, las lomas de la otra orilla pálidas y azuladas, y el pie de la montaña que ya se subió, nevado.
  const HELADA = {
    suelo: [(t) => t.replaceAll('mix(vec3(.42,.27,.12), vec3(.30,.47,.12), smoothstep(.3, .5, s))', 'mix(vec3(.60,.71,.76), vec3(.88,.94,.96), smoothstep(.3, .5, s))'),
      (t) => { const i = t.indexOf('function suelo_hoy'), j = t.indexOf('\nfunction ', i + 9), f = t.slice(i, j); return t.slice(0, i) + [['mix(vec3(.150,.335,.120), vec3(.235,.430,.130)', 'mix(vec3(.52,.68,.70), vec3(.66,.79,.80)'], ['vec3(.36,.52,.16)', 'vec3(.80,.89,.90)'], ['mix(vec3(.050,.190,.140), vec3(.085,.255,.150)', 'mix(vec3(.36,.55,.60), vec3(.50,.67,.71)']].reduce((q, [a, b]) => cambia(q, a, b), f) + t.slice(j); }],
    lejos: [["abajo: '#6f9c86', arriba: '#87a7a4'", "abajo: '#a3c0cf', arriba: '#c6d9e3'"], ["abajo: '#4f8a72', arriba: '#6aa286'", "abajo: '#93b5c6', arriba: '#bcd3de'"], ["abajo: '#3d7a5c', arriba: '#5b9a70'", "abajo: '#86acbd', arriba: '#b4cfda'"], ["abajo: '#5c9a55', arriba: '#3f7f52'", "abajo: '#d6e5eb', arriba: '#a2c2cc'"], ["color: '#2f6f55' }), n)", "color: '#6b9aa0' }), n)"]],
  };
  V['m-ola'] = con('nieve', {
    'terreno.js': [terreno('ola')],
    'camino.js': [(t) => cambia(t, "from './util.js';\nimport { UA }", "from './util.js';\nimport { ruido } from './util.js';\nimport { UA }"), // Tablones del barco sobre la nieve pisada.
      piezas('ola-piezas', { cama: '#b9c9d3', piedra: { losa: ['#e6d2b0', '#d3bb95', '#f1e2c6'], grada: ['#c99a62', '#b88650', '#d8ab74'], muro: ['#c3dbe8', '#a9cbdd', '#dbeaf2', '#93bbd2'], muroPie: '#6fa9cb', bordillo: ['#f4f8fa', '#e8eff3', '#fdfefe'], canto: { tonos: ['#ffffff', '#e9f2f7', '#d3e4ee'], cubre: 0.6, alto: 0.2 }, tablas: [13, 9.6], fin: 3, mata: ['#cfe0e4', '#e6f1f4'], hastaMata: 14 } }, (q) => q.replace('/*FRANJAS*/', () => `${LASCAS_DE()}\nuniform float uReloj;\n${FRANJAS}`))],
    ...COMUN,
    'suelo.js': [roca(OLEAJE), ...TIERRA, ...HELADA.suelo],
    'teleferico.js': [teleferico([62, 22])],
    'faroles.js': FAROLES,
    'lejania.js': [...HELADA.lejos, ...conNubes],
    'pueblo.js': [sinHito('cristales')],
  });
  V['m-islas'] = con('nieve', {
    'terreno.js': [terreno('islas')],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';\nimport { ruido } from './util.js';"), // Losas de hielo azul en los picos; en el aire, un témpano por escalón.
      piezas('islas-piezas', { cama: '#b9c9d3', piedra: { losa: ['#9ccde4', '#84bfdb', '#b5dced', '#74b2d2'], grada: ['#b5dced', '#8fc8e2'], muro: ['#5f9fc6', '#79b3d3', '#4a89b4', '#8cc0dc'], muroPie: '#3f7dab', bordillo: ['#f4f8fa', '#e0eef5', '#fdfefe'], canto: { tonos: ['#ffffff', '#d3ecf8', '#a9d8ec'], cubre: 0.6, alto: 0.24 }, nieve: 14, fin: 3, mata: ['#cfe0e4', '#e6f1f4'], hastaMata: 14 }, bandera: [2.8, -1, 8] })],
    ...COMUN,
    // La sombra de cada isla, suave, en la nieve de abajo: es lo que las hace flotar.
    'suelo.js': [roca(PICOS), ...TIERRA, ...HELADA.suelo, (t) => cambia(t, 'diffuseColor.rgb = c*mix(', `float som = 0.; ${[[25, 14, 12, 10], [9, 6, 13, 10], [37, 2, 18, 13], [61, 4, 11, 9]].map(([x, z, a, b]) => `som = max(som, smoothstep(1.2, .35, length((P.xz - vec2(${x}., ${z}.))/vec2(${a}., ${b}.))));`).join(' ')}
      c *= mix(vec3(1.), vec3(.34,.47,.72), som*.85);
      diffuseColor.rgb = c*mix(`)],
    'teleferico.js': [teleferico([66, 26])],
    'faroles.js': FAROLES,
    'lejania.js': [...HELADA.lejos, ...conNubes],
    'pueblo.js': [sinHito('cristales')],
  });
  V['m-rio'] = con('piedra', {
    'terreno.js': [terreno('rio')],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';\nimport { ruido } from './util.js';"), // Guijarros claros de río, con su bordillo de cantos.
      piezas('rio-piezas', { cama: '#8d7a5c', piedra: { losa: ['#e9d8b8', '#d8c39c', '#f4e8d0', '#c9b48e'], grada: ['#d8c39c', '#c9b48e'], muro: ['#b9a98f', '#a3937a', '#cbbca2', '#8f8069'], muroPie: '#6f6450', bordillo: ['#f0e2c6', '#e2cfab'], canto: { tonos: ['#f8efdc', '#e2cfab', '#cfc6b8'], cubre: 0.7, alto: 0.24 }, fin: 3, mata: ['#5f9a3f', '#8abf50', '#4a8436'], hastaMata: 60 }, bandera: [2.8, -1, 8] }),
      // Aquí todo el río va al revés: de la laguna para arriba.
      (t) => { const i = t.indexOf('export function rio()'), j = t.indexOf('const cinta', i); return t.slice(0, i) + t.slice(i, j).replaceAll('- uTiempo', '+ uTiempo') + t.slice(j); }],
    ...COMUN,
    'suelo.js': [roca(CERRO), ...TIERRA],
    'teleferico.js': [teleferico([74, 26])],
    'faroles.js': FAROLES,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('arco')],
  });
  V['m-arco'] = con('costa', {
    'terreno.js': [terreno('arco')],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';\nimport { ruido } from './util.js';"), // Lajas claras con el borde encalado: blanco sobre el prado, se ve de lejos.
      piezas('arco-piezas', { cama: '#c9b48e', piedra: { losa: ['#ead9b8', '#dcc79f', '#f3e6cb', '#cfb88e'], grada: ['#dcc79f', '#cfb88e'], muro: ['#f1e2c4', '#e0a26c', '#f8eed9', '#d98868'], muroPie: '#c66e57', bordillo: ['#fffaf0', '#f4ecdc', '#fffdf6'], canto: { tonos: ['#fffaf0', '#f4ecdc', '#fffdf6'], cubre: 0.96, alto: 0.3 }, fin: 3, mata: ['#57a84c', '#86c25a', '#3f8f45'], hastaMata: 60 }, bandera: [-3.4, 1.6, 8] })],
    ...COMUN,
    'suelo.js': [roca(CERRO), ...TIERRA],
    'teleferico.js': [teleferico([14.2, 51.6]), ['[[0.41, 7.7], [0.73, 9.2]]', '[[0.4, 7.7], [0.8, 9.2]]']],
    'faroles.js': FAROLES,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('molino')],
  });
  V['m-ceiba'] = con('pinar', {
    'terreno.js': [terreno('ceiba')],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';\nimport { ruido } from './util.js';"), // Rodajas de tronco sobre la tierra; de la raíz para arriba, tablas.
      piezas('ceiba-piezas', { cama: '#6b4f38', piedra: { rodaja: ['#a56b41', '#8a5a36', '#b57a4a'], losa: ['#e8c691', '#d9b27a', '#f1d6a8', '#c99f68'], grada: ['#d9b27a', '#c99f68'], muro: ['#a98560', '#8f6d4c', '#bb966e', '#7b5b3f'], muroPie: '#5a4a34', bordillo: ['#7a5a3e', '#8f6d4c'], canto: { tonos: ['#a99a86', '#8f806c', '#c0b19a'], cubre: 0.3, alto: 0.2 }, musgo: ['#6fa04a', '#88b457', '#5a8b40'], mata: ['#5c8f45', '#7dab55', '#4a7c3c'], hastaMata: 60 }, bandera: [2.8, -1, 8.4] })],
    ...COMUN,
    'suelo.js': [roca(CERRO), ...TIERRA, (t) => cambia(t, 'nieve = 47', 'nieve = 99')],
    'teleferico.js': [teleferico([62, 25])],
    'faroles.js': FAROLES,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('pino')],
  });
  // ── Los borradores de la primera montaña ──
  const PRIMERA = (n, { piedra, tele = [62, 25], suelo = [], ...o }) => con('hoy', {
    'terreno.js': [cuerpoDe(n)], 'camino.js': esculpida(n, { piedra, ...o }), ...COMUN, 'suelo.js': [roca(CERRO), ...TIERRA, ...suelo], 'teleferico.js': [teleferico(tele)], 'faroles.js': FAROLES,
    // La sierra nevada de detrás la tapaba la montaña de hoy; con otra silueta asomaba por los huecos.
    'lejania.js': [conNubes[0], [/G\.add\(im, segunda\(\)\);/, 'G.add(im); G.add(nubesPropias()); void segunda;']],
  });
  V['m-luz'] = PRIMERA('luz', { piedra: { losa: ['#cfd8dd', '#b9c5cc', '#dfe6e9'], grada: ['#c3cdd3', '#aebbc3'], muro: ['#8fa0a8', '#a9b6ba', '#77888f', '#9babb2'], bordillo: ['#dfe6e9', '#c9d3d8'], canto: { tonos: ['#e8eff3', '#c9d5dc', '#aebcc5'], cubre: 0.6, alto: 0.24 }, fin: 3, mata: ['#4f9a48', '#77b356', '#3d8547'], hastaMata: 40 } });
  V['m-pueblo'] = PRIMERA('pueblo', { piedra: { losa: ['#d9c6a4', '#cbb58f', '#e6d6b8'], grada: ['#d3bf9b', '#c4ad86'], muro: ['#b9a98f', '#a3937a', '#cbbca2', '#8f8069'], bordillo: ['#fbf4e4', '#f1e6cf'], canto: { tonos: ['#fbf4e4', '#e9dcc0', '#d3c3a2'], cubre: 0.6, alto: 0.24 }, fin: 3, mata: ['#4f9a48', '#77b356', '#3d8547'], hastaMata: 60 } });
  V['m-cuerno'] = PRIMERA('cuerno', { piedra: { losa: ['#d5d2d6', '#c0bdc6', '#e6e3e4'], grada: ['#c9c6cd', '#b5b2bd'], muro: ['#96929f', '#aeabb6', '#7f7b89', '#a29eab'], bordillo: ['#eceaec', '#d2cfd6'], canto: { tonos: ['#eceaec', '#d2cfd6', '#b9b5c0'], cubre: 0.6, alto: 0.24 }, fin: 3, mata: ['#4f9a48', '#77b356', '#3d8547'], hastaMata: 60 } });
  V['m-oso'] = PRIMERA('oso', { piedra: { losa: ['#cfd3d6', '#b9bfc5', '#e0e3e4'], grada: ['#c5cacf', '#b0b7be'], muro: ['#8f9aa3', '#a7b1b8', '#77838d', '#9aa5ad'], bordillo: ['#e6e9ea', '#cdd3d7'], canto: { tonos: ['#e6e9ea', '#cdd3d7', '#b4bcc3'], cubre: 0.6, alto: 0.24 }, fin: 3, mata: ['#4f9a48', '#77b356', '#3d8547'], hastaMata: 60 } });
  // El reino: en vez de la cabaña y la torre de troncos, su casa de guardia y su espadaña; y quienes viven ahí, de una pieza.
  V['m-reino'] = PRIMERA('reino', { tele: [50, 32], observatorio: false, piedra: { losa: ['#d8cbb0', '#c7b897', '#e7dcc4'], grada: ['#d3c5a7', '#c2b290'], muro: ['#aba797', '#96968c', '#c2bba6', '#84867f'], bordillo: ['#f6edd8', '#e6d8b8'], canto: { tonos: ['#f6edd8', '#e2d3b2', '#cbbb98'], cubre: 0.6, alto: 0.24 }, fin: 3, mata: ['#4f9a48', '#77b356', '#3d8547'], hastaMata: 60 } });
  // Lo que una puerta tapa no cuenta para el saldo: «Tú» lo cruza caminando y ningún saldo lo deja ahí.
  const PUERTAS = (t) => cambia(t, 's = mezcla(p[k] + (k ? 4.5 : 1.5), p[k + 1], v - k);', 's = deVisto(mezcla(visto(p[k] + (k ? 4.5 : 1.5)), visto(p[k + 1]), v - k));').replace('export function enCamino(', `/** Los metros de camino a la vista hasta \`s\`, y al revés. */
const visto = (s) => FORMA.ocultos.reduce((q, [a, b]) => q - Math.min(b - a, Math.max(0, s - a)), s), deVisto = (q) => FORMA.ocultos.reduce((s, [a, b]) => (s >= a ? s + b - a : s), q);
export const OCULTOS = FORMA.ocultos;
export function enCamino(`);
  V['m-reino']['terreno.js'].push(PUERTAS);
  // Las losas y los barandales no se repiten en el espejo del agua, como lo demás pequeño del valle; la peña y las murallas, sí.
  V['m-reino']['camino.js'].push([/malla\.castShadow = malla\.receiveShadow = true;\n  return \{ malla, vidrio, halos/, 'malla.castShadow = malla.receiveShadow = true; malla.layers.set(1);\n  return { malla, vidrio, halos']);
  V['m-reino']['camino.js'].push((t) => cambia(t, "import { SUYO } from './terreno.js';", "import { PARADAS, SUYO } from './terreno.js';\nimport { estatua, estatuaLigera, pielYLinea } from './osos.js';\nimport { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';"),
    ['b.push([t.x + 2.7, t.y, t.z - 0.9, 8.8,', 'b.push([...((q) => [q[0], 31.4, q[1]])([-17.6, 9.2]), 7.6,'], ['  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }, () => cabana(m, v));\n', ''], (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', '  b.push([...((q)', ''));
  // Al subir a sentarse con los tres, le hacen sitio a brinquitos: sus puntos de caída iban en metros del valle de hoy; aquí, desde su balcón.
  V['m-reino']['en-rueda.js'] = [["import { mezcla, paso } from './util.js';", "import { rellanos } from './terreno.js';\nimport { mezcla, paso } from './util.js';\n\nconst DX = rellanos.osos.x - 22.79, DZ = rellanos.osos.z - 11.23;"], ['x = mezcla(x, a, w); z = mezcla(z, b, w);', 'x = mezcla(x, a + DX, w); z = mezcla(z, b + DZ, w);']];
  // De noche, cada bandera izada tiene su luz al pie: la de la cumbre, siempre, porque es la meta; las de los campamentos, cuando se llega.
  V['m-reino']['camino.js'].push(["cabezaV: 'attribute float hueso; uniform vec3 uIza;',", "cabezaV: 'attribute float hueso; uniform vec3 uIza; varying float vIza;', cabeza: 'varying float vIza;', brillo: 'outgoingLight += diffuseColor.rgb*vec3(1.,.80,.58)*uNoche*vIza*.85;',"], ["transformed.x -= fb*(1. - smoothstep(0., .5, iza));", "vIza = iza; transformed.x -= fb*(1. - smoothstep(0., .5, iza));"]);
  // Un vecino que se ve a más de cien metros no necesita los puntos de uno que saluda en la plaza.
  const LIGERA = (t) => `${t}\nexport function estatuaLigera(quien, k = 0.26) { const d = calidad.detalle, de = moldes.get(quien); calidad.detalle = k; moldes.delete(quien); const r = estatua(quien); calidad.detalle = d; de ? moldes.set(quien, de) : moldes.delete(quien); return r; }`;
  V['m-reino']['osos.js'] = [...(V['m-reino']['osos.js'] ?? []), LIGERA];
  // De noche, cada bandera izada tiene su luz al pie.
  const IZADA = [["cabezaV: 'attribute float hueso; uniform vec3 uIza;',", "cabezaV: 'attribute float hueso; uniform vec3 uIza; varying float vIza;', cabeza: 'varying float vIza;', brillo: 'outgoingLight += diffuseColor.rgb*vec3(1.,.80,.58)*uNoche*vIza*.85;',"], ["transformed.x -= fb*(1. - smoothstep(0., .5, iza));", "vIza = iza; transformed.x -= fb*(1. - smoothstep(0., .5, iza));"]];
  // ── Las islas del cielo: dos composiciones, en bloques. ──
  // La tierra cortada, en capas de color; los campos de flores, en franjas alrededor del hueco; y detrás del lago, un mar de nubes.
  const CORTE = { musgo: '0.', talla: 'roca*.8', donde: 'smoothstep(.40, .50, inc + (hf - .5)*.12)*smoothstep(2.4, 4., P.y)', cabeza: 'float azarUno(float i){ return fract(sin(i*91.7 + 3.1)*437.5); }',
    color: `      float vv = P.y*.52 + (ruido(P.xz*.13) - .5)*2.4 + (hn - .5)*.8, ii = floor(vv), aa = azarUno(ii);
      vec3 piedra = aa < .3 ? vec3(.70,.30,.235) : aa < .58 ? vec3(.86,.50,.36) : aa < .8 ? vec3(.94,.76,.56) : vec3(.45,.215,.27); piedra *= (.90 + .16*hf)*mix(.76, 1., smoothstep(.0, .12, fract(vv)));\n` };
  const CAMPOS = ([cx, cz], [rx, rz]) => [(t) => cambia(t, '      // Huerto: surcos de tierra y hojas.', `      prado = mix(prado, vec3(.33,.55,.22), .55);
      { vec2 d = (P.xz - vec2(${cx}., ${cz}.))/vec2(${(rx / rz).toFixed(3)}, 1.); float R = length(d), an = atan(d.y, d.x), se = an*3.1 + ruido(P.xz*.05)*.8, cuadro = floor(se), v = R/3. + cuadro*3.7 + (ruido(P.xz*.09) - .5)*.8, i = floor(v), f = fract(v), a = azarUno(i + cuadro*7.);
        vec3 fl = a < .24 ? vec3(.50,.30,.78) : a < .44 ? vec3(.93,.45,.62) : a < .60 ? vec3(.98,.76,.24) : a < .74 ? vec3(.97,.93,.86) : a < .88 ? vec3(.95,.50,.30) : vec3(.36,.60,.26); fl = mix(vec3(.24,.46,.18), fl, smoothstep(.10, .22, f)*smoothstep(.98, .86, f)*(.62 + .38*ruido(P.xz*3.1))); 
        float don = smoothstep(${rz + 5}., ${rz + 8}., R)*smoothstep(${rz + 60}., ${rz + 57}., R)*smoothstep(-20., -16., P.x)*smoothstep(78., 70., P.x)*smoothstep(.06, .10, fract(se))*smoothstep(1., .94, fract(se))*smoothstep(.42, .30, inc)*(1. - step(9., P.x)*step(P.x, 29.)*step(67., P.z)*step(P.z, 83.5))*(1. - smoothstep(.02, .2, max(vZona.y, max(vZona.x, -vZona.y))))*smoothstep(.7, 1.3, P.y);
        prado = mix(prado, fl, don); }
      // Huerto: surcos de tierra y hojas.`)];
  // Los campos de «La flota»: franjas parejas que siguen la curva de la loma, como la lavanda. Entre una y otra, su orilla de hierba; adentro, los surcos.
  const EN_FRANJAS = ([cx, cz], [rx, rz]) => [(t) => cambia(t, '      // Huerto: surcos de tierra y hojas.', `      prado = mix(prado, vec3(.36,.57,.24), .5);
      { vec2 d = (P.xz - vec2(${cx}., ${cz}.))/vec2(${(rx / rz).toFixed(3)}, 1.); float R = length(d), v = R/4.3 + (ruido(P.xz*.04) - .5)*.5, i = floor(v), f = fract(v), k = mod(i, 6.);
        vec3 fl = k < .5 ? vec3(.55,.36,.80) : k < 1.5 ? vec3(.40,.62,.27) : k < 2.5 ? vec3(.96,.78,.30) : k < 3.5 ? vec3(.44,.66,.30) : k < 4.5 ? vec3(.93,.52,.66) : vec3(.37,.60,.27);
        fl *= mix(1., .80 + .28*smoothstep(.25, .6, abs(fract(v*5.) - .5)*2.), smoothstep(150., 70., length(cameraPosition - P))*.5 + .5); fl = mix(vec3(.30,.52,.21), fl, smoothstep(.03, .10, f)*smoothstep(.97, .90, f));
        float don = smoothstep(${rz + 4}., ${rz + 6}., R)*smoothstep(${rz + 58}., ${rz + 52}., R)*smoothstep(-19., -15., P.x)*smoothstep(80., 70., P.x)*smoothstep(.46, .32, inc)*(1. - step(9., P.x)*step(P.x, 29.)*step(66., P.z)*step(P.z, 84.))*(1. - smoothstep(.02, .2, max(vZona.y, max(vZona.x, -vZona.y))))*smoothstep(.7, 1.3, P.y);
        prado = mix(prado, fl, don*.94); }
      // Huerto: surcos de tierra y hojas.`)];
  const COPAS = [(t) => cambia(t, 'export function pino(n = 9) {', `export function pino() { const m = new Modelo(); m.cil(0.13, 0.2, 1.9, '#7b5140', { y: 0.7, n: 5 }); for (const [u, v, w, r] of [[0, 2.55, 0, 1.12], [0.72, 1.95, 0.2, 0.8], [-0.68, 2.05, -0.12, 0.74]]) m.pon(new T.IcosahedronGeometry(r, 1), ['#b9bcc4', '#ffffff'], { x: u, y: v, z: w }); return m.geometria(); }
function pinoDeSiempre(n = 9) {`), ['C.setHSL(0.40 + az() * 0.06, 0.22 + az() * 0.12, 0.60 + az() * 0.22).getStyle()', "C.set(['#5cb79c', '#7cc79a', '#4fa793', '#b08bdc', '#f09cbc', '#6cc0a4'][Math.floor(az() * 6)]).multiplyScalar(0.8 + az() * 0.25).getStyle()"], ['C.setHSL(0.41 + az() * 0.05, 0.24, 0.50 + az() * 0.22)', "C.set(['#5cb79c', '#7cc79a', '#4fa793', '#6cc0a4'][Math.floor(az() * 4)]).multiplyScalar(0.75 + az() * 0.25)"]], COPAS2 = [(t) => cambia(COPAS[0](t), '[[0, 2.55, 0, 1.12], [0.72, 1.95, 0.2, 0.8], [-0.68, 2.05, -0.12, 0.74]]) m.pon(new T.IcosahedronGeometry(r, 1)', '[[0, 2.5, 0, 1.24], [0.76, 1.9, 0.24, 0.9]]) m.pon(new T.IcosahedronGeometry(r, v > 2 ? 1 : 0)'), ...COPAS.slice(1),
    // Los árboles redondos, con dos bolas al lado en vez de cuatro: de lejos hacen la misma copa y pesan un tercio menos.
    (t) => cambia(cambia(t, "(t) => 0.17 - 0.06 * t, '#7a5438', { n: 7, tramos: 5 }", "(t) => 0.17 - 0.06 * t, '#7a5438', { n: 5, tramos: 3 }"), 'for (let i = 0; i < 4; i++) {\n    const a = i * 1.57 + az();\n    follaje(m, Math.cos(a) * 0.62, 1.72 + az() * 0.5, Math.sin(a) * 0.55, 0.52 + az() * 0.18,', 'for (let i = 0; i < 2; i++) {\n    const a = i * 2.9 + az();\n    follaje(m, Math.cos(a) * 0.66, 1.78 + az() * 0.5, Math.sin(a) * 0.55, 0.62 + az() * 0.18,')];
  const CIELO = [["cielo: ['#5fbccd', '#8fd6db', '#c4ebdf', '#fdebc0', '#ffd9a0']", "cielo: ['#6aa3e0', '#9dc1ee', '#cfd4f4', '#fbdce4', '#ffd3b4']"], ["niebla: '#bfe3dc', nieblaSol: '#ffeec4', nieblaD: 0.00076", "niebla: '#dcd6f0', nieblaSol: '#ffe6d6', nieblaD: 0.00076"], ["nube: '#ffffff', nubeS: '#c9dfe6'", "nube: '#ffffff', nubeS: '#d3cdec'"]];
  // El mar de nubes: donde había lomas y bosque, bancos de nube, unos detrás de otros.
  const MAR = [(t) => `${t}\nfunction bolas(px, s) { let h = 0; for (const [w, a] of [[150, 1], [83, 0.6], [41, 0.28]]) { const u = px / w + s * 1.7, f = u - Math.floor(u) - 0.5; h += a * (0.55 + 0.45 * ruido(Math.floor(u) * 3.3, s)) * Math.sqrt(Math.max(0, 1 - 4 * f * f)); } return h / 1.88; }`.replace("abajo: '#6f9c86', arriba: '#87a7a4'", "abajo: '#c3bfe4', arriba: '#efe6f6'").replace("abajo: '#4f8a72', arriba: '#6aa286'", "abajo: '#cfcbea', arriba: '#fbf3fb'").replace("abajo: '#3d7a5c', arriba: '#5b9a70'", "abajo: '#d8d5f0', arriba: '#ffffff'").replace("abajo: '#5c9a55', arriba: '#3f7f52'", "abajo: '#e6e4f6', arriba: '#ffffff'"),
    [/const b = \(base, amp, k, s\) => \(px\) => [^\n]*/, "const b = (base, amp, k, s) => (px) => base + 10 - bolas(px, s) * amp * 0.9 + 0 * k;"], ['cresta: cr, d: 1250', 'cresta: (px) => 352 - bolas(px * 0.8, 5) * 60, d: 1250'], ['barranco: 0.9', 'barranco: 0'], ['barranco: 0.5', 'barranco: 0'], ['barranco: 0.4', 'barranco: 0'], ['barranco: 0.25', 'barranco: 0'], ['n = 760, im', 'n = 1, im'], (t) => cambia(t, "- (fbm(px * 0.011 + 2, 6, 3) - 0.5) * 22", '- bolas(px, 21) * 22 + 12')];
  // Los cúmulos de delante, sobre el mar: [rumbo, altura de la base en el lienzo, distancia, ancho, bolas, semilla]. De la misma familia que los del cielo: varios lóbulos y base plana.
  const CUMULOS = '[-23.5, 390, 600, 66, 8, 32], [-14, 384, 650, 92, 9, 33], [-4.6, 389, 610, 58, 7, 34], [15.4, 386, 640, 84, 8, 36], [24.6, 390, 600, 60, 8, 37], [34, 385, 650, 100, 9, 38], [46, 389, 610, 76, 8, 39]';
  // El teleférico de este mapa: dos globos amarrados que suben al islote de los amigos por su cabo guía. Sin torres ni pórticos.
  const BARQUILLA = [teleferico([80.8, -14]), ['PISO_B = altura(...enLinea(1.05)) + 0.35', 'PISO_B = 29.3'], ['const TORRES = [2, 3], PORTICOS = [1, 4], APOYOS = [', 'const TORRES = [], PORTICOS = [], APOYOS = ['], ['...[[0.41, 7.7], [0.73, 9.2]].map(([u, h]) => [u, altura(...enLinea(u)) + h])', '...Array.from({ length: 9 }, (_, i) => { const u = (i + 1) / 10; return [u, mezcla(PISO_A, PISO_B, u) + CAE - 2.6 * u * (1 - u) + 0.3]; })'],
    ['const ABRE = [1, 1, 1.42, 1.42, 1, 1];', 'const ABRE = [1, 1, ...Array.from({ length: 9 }, (_, i) => 1 + 0.5 * Math.sin((Math.PI * (i + 1)) / 10)), 1, 1];'], ['* LARGO * 0.035', '* 0'], ['[[0, PISO_A + CAE + 0.1], [2.7 / LARGO, PISO_A + CAE + 0.45]', '[[0, PISO_A + CAE + 0.36], [2.7 / LARGO, PISO_A + CAE + 0.52]'], ['[1 - 5.6 / LARGO, PISO_B + CAE + 0.1], [1, PISO_B + CAE + 0.1]', '[1 - 5.6 / LARGO, PISO_B + CAE + 0.42], [1, PISO_B + CAE + 0.42]'], ["for (const l of [-LADO, LADO]) m.tubo(Array.from({ length: 61 }, (_, i) => cable(i / 60, l).toArray()), 0.05, '#3a4650', { n: 5, tramos: 90, tapas: false });", "for (const l of [-LADO, LADO]) m.tubo(cabo(l), 0.1, '#e9c98b', { n: 5, tramos: 90, tapas: false });"], ['    c.rotation.set(0.035 * Math.sin(t * 1.1 + i) * mueve, RUMBO, 0.03 * Math.sin(t * 0.9 + i * 2) * (0.25 + 0.75 * mueve));', '    c.rotation.set(0.035 * Math.sin(t * 1.1 + i) * mueve, RUMBO, 0.03 * Math.sin(t * 0.9 + i * 2) * (0.25 + 0.75 * mueve));\n    c.position.sub(Q.set(0, ROLDANA, 0).applyEuler(c.rotation)).add(Q.set(0, ROLDANA, 0)); // se mece desde donde está amarrado: la roldana de abajo'], ['f = estacion(m, v, (a, b)', 'f = andenDeGlobos(m, v, giro, (a, b)'], ['[cabina(...ROJA, LLENA, false, ASIENTO), cabina(...AMARILLO, [])]', "[barquilla(['#e2735a', '#fff1da'], '#a7564a', TRES, ASIENTO), barquilla(['#3fa9a5', '#f7c65b'], '#2f7f86', [], ASIENTO)]"], ['const c = cabina(...AMARILLO, [[...SITIO, TALLA, -Math.PI / 2, quien]]);', 'const suyos = pasajeros(VIAJA(quien));'], ['sola = c.children.slice(2);', 'sola = suyos;'], ["import { estatua, pielYLinea } from './osos.js';", "import { estatua, oso, pielYLinea } from './osos.js';"],
    (t) => cambia(t, '  // La escalera de la estación de abajo, hasta el suelo.', "  // Los puntales del andén de arriba, hasta la roca del islote.\n  for (const z of [-11.4, -16.2]) m.tubo([[83.4, PISO_B - 0.3, z], [75.6, PISO_B - 4.8, z - 0.6]], 0.2, '#7a4a32', { n: 6, tramos: 1 });\n  // La escalera de la estación de abajo, hasta el suelo."), (t) => `${t}\n${lee('cielo-a-barquilla')}`];
  for (const k of ['a', 'b']) V[`m-cielo-${k}`] = con('hoy', {
    'terreno.js': [terreno(`cielo-${k}`, (q) => `${lee('cuerpo-comun')}\n${lee('cielo-comun')}\n${q}`)], ...COMUN, 'suelo.js': [roca(k === 'a' ? { ...CORTE, donde: `${CORTE.donde}*max(step(12.5, P.y), smoothstep(31., 28., length((P.xz - vec2(20., 12.))/vec2(1.385, 1.))))` } : CORTE), ...TIERRA, ...(k === 'a' ? EN_FRANJAS([20, 12], [36, 26]) : CAMPOS([25, 9], [35, 29]))], 'teleferico.js': k === 'a' ? BARQUILLA : [teleferico([66, 30])], ...(k === 'a' ? { 'plantas.js': [["const PINO = ['#ffffff', '#d4e6d0', '#e8f2c8', '#bcd8c6']", "const PINO = ['#5cb79c', '#7cc79a', '#4fa793', '#6cc0a4']"]] } : {}), 'faroles.js': FAROLES, 'vegetacion.js': [...COMUN['vegetacion.js'], ...(k === 'a' ? COPAS2 : COPAS)], 'horas.js': CIELO, ...(k === 'a' ? { 'osos.js': [...(COMUN['osos.js'] ?? []), LIGERA, (t) => `${t}\n${lee('cielo-a-ropa')}`], 'cielo.js': [['[29, 292, 1540, 330, 11, 8], ', `[23.4, 300, 1540, 200, 8, 8], ${CUMULOS}, `]], 'montar.js': [...COMUN['montar.js'], [': 99; if', ": k === 'c1M' ? 88 : 99; if"], (t) => cambia(t, 'cu.y + 6.5', 'cu.y + 17.6'), ['c100k: [rellanos.cabana, -3.3, 2.6]', 'c100k: [rellanos.cabana, -1.6, -3.9]'], ['c1M: [rellanos.torre, -2.9, 4.3]', 'c1M: [rellanos.torre, -12, 7.2]'], ['cima: [rellanos.cumbre, -4.4, 5.4]', 'cima: [rellanos.cumbre, -6.4, 16.2]'], ['nev.mueve(reloj, frio.nevada, frio.nieva, ', 'nev.mueve(reloj, frio.nevada, 0, ']] } : {}),
    'camino.js': [...esculpida(`cielo-${k}`, { de: k === 'a' ? 'cielo-a' : 'cielo', observatorio: k !== 'a', piedra: { losa: ['#f3e3c3', '#e6d0a6', '#fbf0d8'], grada: ['#eeddb9', '#e0c897'], muro: ['#d79a78', '#c5806a', '#e6b48c', '#b56d60'], bordillo: ['#fff6e2', '#f3dfb8'], canto: { tonos: ['#fff6e2', '#ecd6ad', '#d8b98e'], cubre: 0.6, alto: 0.24 }, fin: 3, mata: ['#5fae6a', '#a77bd6', '#ee8fb4'], hastaMata: 60 } }),
      (t) => entre(t, '  m.en({ x: c.x + 0.2, y: c.y + 0.14, z: c.z - 0.4, s: 1.12 }, () => cabana(m, v));', '  // 1M: la torre vigía sobre patas.', ''), (t) => entre(t, '  m.en({ x: t.x, y: t.y + 0.14, z: t.z - 0.3, s: 1.08 }, () => {', k === 'a' ? '  llegada(m, v, ha, b, rellanos.cumbre);' : '  // La cumbre: el observatorio.', ''),
      ...(k === 'a' ? [...IZADA, ['  repisa(c, 5.7, 3.9);\n', ''], ['  repisa(t, 3.7, 2.7);\n', ''], (t) => cambia(t, "import { SUYO } from './terreno.js';", "import { SUYO } from './terreno.js';\nimport { estatuaLigera, pielYLinea } from './osos.js';\nimport { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';")] : [])],
    'lejania.js': [conNubes[0], [/G\.add\(im, segunda\(\)\);/, 'G.add(im); G.add(nubesPropias()); void segunda;'], ...MAR] });
  volcanes(V, { PUERTAS, con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre });
  paradasDelVolcan(V, { lee, cambia });
  remiendos(V, { PUERTAS, con, lee, terreno, esculpida, roca, CERRO, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre, MAR, CUMULOS });
  paradasDelRemiendo(V, { lee, cambia }); llegadasDelRemiendo(V, { lee, cambia }); barrioDelRemiendo(V, { lee, cambia });
  pinares(V, { con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, GRANITO, conNubes, teleferico, cambia, entre });
  tortugas(V, { con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre });
  olas(V, { con, lee, terreno, piezas, roca, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre, OLEAJE, FRANJAS, LASCAS_DE });
  paradasDeLaOla(V, { lee, cambia });
  ceibas(V, { PUERTAS, con, lee, terreno, esculpida, roca, CERRO, COMUN, TIERRA, FAROLES, conNubes, teleferico, cambia, entre });
  paradasDeLaCeiba(V, { lee, cambia });
  // ── El pueblo de abajo. «a»: el de hoy, con detalles del reino. «b»: vestido entero. Nadie se muda y no falta ningún lugar. ──
  const VALLE = readFileSync(new URL('./montes/reino-valle.js', import.meta.url), 'utf8'), [DETALLES, ENTERO] = VALLE.split('/*VESTIDO*/\n');
  const todosLos = (pares) => (t) => pares.reduce((q, [de, a]) => { if (!q.includes(de)) throw new Error(`reino: no encuentro «${de.slice(0, 80)}»`); return q.replaceAll(de, a); }, t);
  const KIOSCO = ["AZ = '#1c9c9c', AZO = '#157d80'", "AZ = '#35539f', AZO = '#27408a'"];
  const LUCES = ['  // El puesto de frutas, bancas y una bicicleta.', `  for (const [a, b, c, n] of [[[-36.9, Y + 3.9, 95.7], [-29.1, Y + 3.9, 95.6], 0.75, 14], [[-29.1, Y + 3.9, 95.6], [-22.4, Y + 3.9, 97.3], 0.65, 12]]) banderola(m, a, b, c, n);
  for (const [x, z] of [[-47.6, 95.6], [-36.9, 95.7], [-29.1, 95.6], [-22.4, 97.3], [-55.6, 107.5], [-19.2, 105.4]]) pendon(m, x + 0.62, PISO + 3.5, z + 0.05, 0.56, 1.35);
  for (const [x, z] of [[-11.5, 93.9], [-7.6, 97.4]]) mojon(m, v, hal, x, z);
  // El puesto de frutas, bancas y una bicicleta.`];
  const ESTACION = (t) => todosLos([["TEJA = '#1d7f80'", "TEJA = '#2c4796'"], ["'#1a7274' : '#23908f'", "'#27408a' : '#3a59aa'"], ["'#125a5e'", "'#1f3672'"], ["const C = '#c9553a'", "const C = '#6d7688'"], ["'#a8432e'", "'#565f70'"], ["ROJO = '#dd4a34'", "ROJO = '#35539f'"], ["ROJA = [ROJO, '#9d2f24']", "ROJA = [ROJO, '#e2ad45']"], ["AMARILLO = ['#f0b04a', '#b8742a']", "AMARILLO = ['#8a2f45', '#e2ad45']"]])(t);
  // Las fiestas en la montaña (reino-fiestas.js): se cuelgan según la fecha.
  V['m-reino']['navidad.js'] = [...(V['m-reino']['navidad.js'] ?? []), (t) => `${cambia(cambia(t, "import { brillo, halos } from './camino.js';", "import { ANCLAS, brillo, halos } from './camino.js';"), "from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';")}\n${lee('reino-fiestas')}`];
  V['m-reino']['montar.js'] = [...(V['m-reino']['montar.js'] ?? []), (t) => cambia(cambia(cambia(t, "import { ARBOL, cohetes, NACE, navidad } from './navidad.js';", "import { ARBOL, cohetes, fiestasDelReino, NACE, navidad } from './navidad.js';"), '  const fiesta = { value: 0 }, ancho', '  const fie = fiestasDelReino(); e.add(fie);\n  const fiesta = { value: 0 }, ancho'), '    far.pon(Boolean(dia.navidad));', '    far.pon(Boolean(dia.navidad));\n    fie.pon(dia);')];
  // En el reino no caen copos: a esa distancia son puntos sueltos junto a la bandera. La nieve del suelo y el muñeco siguen.
  V['m-reino']['montar.js'].push(['nev.mueve(reloj, frio.nevada, frio.nieva, ', 'nev.mueve(reloj, frio.nevada, 0, ']);
  // El árbol redondo de la plaza, al otro lado de la curva: donde está hoy tapa al de Navidad. Los pericos lo siguen.
  const ARBOL_EN = [2.8, 97.6];
  V['m-reino']['vegetacion.js'] = [...(V['m-reino']['vegetacion.js'] ?? []), ['export const FLOR = [-15.4, 95.6];', `export const FLOR = [${ARBOL_EN}];`], ['  ocupado.push([FLOR[0], FLOR[1], 3.4]);', '  ocupado.push([FLOR[0], FLOR[1], 3.8], [-15.4, 95.6, 3.4], [-13.7, 92.6, 4.2]);']]; // donde estaba no crece nada: delante del de Navidad, solo pasto
  V['m-reino']['rutas.js'] = [...(V['m-reino']['rutas.js'] ?? []), ['ALMENDRO = [[-15.2, 7.95, 96.9], [-16.7, 7.9, 96.6], [-13.8, 7.95, 96.6]]', `ALMENDRO = [[${ARBOL_EN[0] + 0.2}, 8.25, ${ARBOL_EN[1] + 1.3}], [${ARBOL_EN[0] - 1.3}, 8.2, ${ARBOL_EN[1] + 1}], [${ARBOL_EN[0] + 1.6}, 8.25, ${ARBOL_EN[1] + 1}]]`]];
  // En una meta, los farolitos suben por el cielo libre de la izquierda: ni sobre una bandera ni por encima de lo que dice la tarjeta del saldo.
  V['m-reino']['guiones.js'] = [...(V['m-reino']['guiones.js'] ?? []), ['mezcla(-37 + i * 2.2, 2 + i * 3.4, w ** 1.25) + 1.3 * sin(t * 0.8 + i * 2), mezcla(4.5, 47 + (i % 3) * 4, w), mezcla(101, 30, w)', 'mezcla(-37 + i * 2.2, -39 + i * 3.1, w ** 1.25) + 0.9 * sin(t * 0.8 + i * 2), mezcla(4.5, 30 + (i % 3) * 2.6, w), mezcla(101, 30, w)']];
  // Las cifras: la del millón va en el muro, debajo de «Tú», que al costado no cabe a 390 ni a 320 («1,000 BTC»); la de la meta deja libre el asta.
  V['m-reino']['montar.js'] = [...(V['m-reino']['montar.js'] ?? []), (t) => cambia(cambia(t, 'c1M: [rellanos.torre, -2.9, 4.3]', 'c1M: [rellanos.torre, 3.9, -2.5]'), 'cima: [rellanos.cumbre, -4.4, 5.4]', 'cima: [rellanos.cumbre, -5.8, 5]')];
  V['m-reino-a'] = { ...V['m-reino'], 'pueblo.js': [...(V['m-reino']['pueblo.js'] ?? []), (t) => `${todosLos([KIOSCO, LUCES])(t)}\n${DETALLES}`], 'teleferico.js': [...V['m-reino']['teleferico.js'], ESTACION] };
  const sinFuncion = (t, de, hasta) => entre(t, de, hasta, '');
  /** Dentro de lo que se pone un oso: cambia telas y piezas sin tocar sus manos ni sus gestos. */
  const enTraje = (quien, pares) => (t) => { const i = t.indexOf(`\n  ${quien}(m`, t.indexOf('const VESTIR = {')), f = t.indexOf('\n  },\n', i); if (i < 0) throw new Error(`reino: no encuentro a «${quien}»`); return t.slice(0, i) + todosLos(pares)(t.slice(i, f)) + t.slice(f); };
  const ROPA = readFileSync(new URL('./montes/reino-ropa.js', import.meta.url), 'utf8'), corta = (de, hasta, nuevo) => (t) => entre(t, de, hasta, nuevo);
  const enTrozo = (quien, f) => (t) => { const i = t.indexOf(`\n  ${quien}(m`, t.indexOf('const VESTIR = {')), q = t.indexOf('\n  },\n', i); return t.slice(0, i) + f(t.slice(i, q)) + t.slice(q); };
  const PROPIOS = (t) => `${t}\n${ROPA}`;
  // Quienes viven solo aquí: quien cuida la puerta, quien hierra y quien ordena los libros.
  V['m-reino']['osos.js'].push(PROPIOS);
  const TRAJES = [
    enTraje('panadera', [["'#178489'", "'#35539f'"], ["'#28375a'", "'#27408a'"], ["m.torno([[25.5, -0.5], [28, 0], [28.2, 11], [26, 12]], '#f3ece0', { sz: 0.92, n: 32 });", "m.torno([[25.5, -0.5], [28, 0], [28.2, 11], [26, 12]], '#f3ece0', { sz: 0.92, n: 32 }).torno([[28, 1.6], [29, 2.2], [29, 6.4], [28, 7]], '#35539f', { sz: 0.92, n: 32 });"], ["m.esfera(2.3, '#d9c9ab'", "m.torno([[13, 44.6], [19, 45], [18.6, 48], [12, 52]], ORO, { sz: 0.95, n: 26 }).esfera(2.3, '#d9c9ab'"]]),
    enTraje('abuela', [["'#8f2f4b'", "'#7d69bd'"], ["'#b04263'", "'#9a86d6'"], ["'#2d3163'", "'#27408a'"], ["'#e06a86'", "'#c9bdf0'"], ["'#c74f6e'", "'#b3a3e4'"], ["'#9e3655'", "'#6f5cae'"], ["ROJO, { x: 0.6", "ORO, { x: 0.6"]]),
    enTraje('maestra', [["'#f2a32c'", "'#8a2f45'"], ["[9, 2, ROJO]", "[9, 2, ORO]"], ["[29.5, 2.4, ROJO]", "[29.5, 2.4, ORO]"], ["['#2f8fd0', ROJO][i % 2]", "[ORO, '#fff1d8'][i % 2]"], ["'#f0574a'", "'#fff6e6'"]]),
    enTraje('globero', [["prenda(m, '#fff6e6', 15);", "prenda(m, '#f3e6c8', 15);"], ["'#e0503a', { abre", "'#35539f', { abre"], ["'#b93a28'", "ORO"], ["pantalon: '#1c7280'", "pantalon: '#8a2f45'"]]),
    enTrozo('globero', corta("    m.hueso = CABEZA;\n    m.en({ y: 85.5", "    m.hueso = SUELTO;", "    bonetoR(m, '#8a2f45', '#e2ad45', '#fff6e6');\n")),
    enTraje('musico', [["pantalon: '#232b52'", "pantalon: '#8a2f45'"], ["manga: '#2a3263', puno: ORO, codo: [-29", "manga: '#8a2f45', puno: ORO, codo: [-29"], ["manga: '#2a3263', puno: ORO, codo: [29", "manga: '#35539f', puno: ORO, codo: [29"], ["      saco(m, '#2a3263', { abre: 0.3, y0: 19, escote: 27, filo: ORO });\n", "      sobrevesta(m, '#8a2f45', '#35539f', { bajo: 14, rombo: false });\n"], ["      bufanda(m);\n", "      cuelloDePuntas(m, '#e2ad45', '#f3e6c8');\n"]]),
    enTrozo('musico', (t) => `${t.slice(0, t.indexOf("    sombrero(m, { ala: '#6a2440'"))}    bonetoR(m, '#35539f', '#e2ad45', '#c9bdf0');`),
    enTraje('cartero', [["'#3f78c4'", "'#8a2f45'"], ["pantalon: '#27406f'", "pantalon: '#4a5168'"], ["      m.sin(() => [30, 36, 42].forEach((y) => boton(m, 0, y, 1.5, ORO)));\n", "      sobrevesta(m, '#35539f', '#f3e6c8');\n"], ["'#2d5fa6'", "'#e2ad45'"]]),
    enTrozo('cartero', corta("    gorra(m, { copa: '#4a8ad4'", "    m.hueso = SUELTO;", "    gorroDePico(m, '#27408a', '#8a2f45', '#e2ad45');\n")),
    enTraje('osezna', [["'#f389ab'", "'#b3a3e4'"], ["'#f0608c'", "'#e2ad45'"], ["'#d8436f'", "'#c8902f'"], ["ORO, { z: 2.4", "'#fff6e6', { z: 2.4"], ["'#b03a5a'", "'#6f5cae'"]]),
    enTraje('osezno', [["'#e0503a'", "'#35539f'"], ["'#178489'", "'#8a2f45'"], ["'#12696e'", "'#6d2436'"]]),
    enTraje('pescador', [["'#2f6f9a'", "'#35539f'"], ["'#efb63c'", "'#7d5a3a'"], ["'#e9ad33'", "'#7d5a3a'"], ["'#d99a26'", "'#5f4229'"], ["cinta: '#3f8a63'", "cinta: '#8a2f45'"]]),
  ];
  // El juego de piezas del reino, para su lámina: se suma a las casitas, que `postales.mjs` sabe poner en una foto.
  const enseres = (t) => `${cambia(t, "import { saco } from './bodega.js';", "import { saco } from './bodega.js';\nimport { arma } from './enseres.js';\nimport { fuego as fuegoReal } from './enseres-ano.js';\nimport { mezcla } from './util.js';")}\n${lee('reino-enseres')}`;
  V['m-reino-b'] = { 'casitas.js': [enseres], ...V['m-reino'],
    'pueblo.js': [...(V['m-reino']['pueblo.js'] ?? []), (t) => {
      t = sinFuncion(t, 'function casa(m, v, o) {', 'const bloqueCasa = (() => {'); t = sinFuncion(t, '/** Tejado a dos aguas con cumbrera', 'export const arco = (w, h)');
      t = entre(t, '    m.torno([[R, 0], [R, 0.3]', '    m.cil(0.26, 0.2, 0.3, F, { y: 12.05', '    aguja(m, R, F);\n');
      t = cambia(t, 'paso, ruido, semilla } from', 'obra, paso, ruido, semilla } from');
      t = todosLos([KIOSCO, LUCES, ["const CREMA = '#fdf0d6'", "const CREMA = '#efe6d0'"], ["F = '#e27a3f', PIE = '#d9b98a'", "F = '#a99c80', PIE = '#b8ad95'"], ["y: 12.05, n: 12 }).esfera(0.27, '#ffce5a', { y: 12.4, n: 14 })", "y: 14.95, n: 12 }).esfera(0.27, '#ffce5a', { y: 15.25, n: 14 })"], ["y: 13.1, r: 0.03 })", "y: 15.95, r: 0.03 })"], ["y: 13.3, r: 0.03 })", "y: 16.15, r: 0.03 })"],
        ["c = i % 2 ? '#fff3dc' : i % 4 ? AZO : AZ", "c = i % 2 ? '#3f5fae' : i % 4 ? AZO : AZ"], ["perfil = [[R + 0.75, 0], [R + 0.05, 0.62], [R * 0.6, 1.35], [R * 0.24, 2.05], [0.18, 2.5]]", "perfil = [[R + 0.75, 0], [R * 0.86, 0.72], [R * 0.5, 1.7], [R * 0.2, 2.9], [0.12, 3.7]]"], ["y: 6.3, n: 12 }).cil(0.24, 0.02, 0.8, '#ffce5a', { y: 6.82, n: 12 })", "y: 7.4, n: 12 }).cil(0.24, 0.02, 0.8, '#ffce5a', { y: 7.9, n: 12 })"],
        ["P = '#efe3c8', PO = '#cbb894', AZ = '#e08a4f'", "P = '#e6dcc4', PO = '#c6b999', AZ = '#e2ad45'"], ["AZ : '#2f9ba0'", "AZ : '#2c4796'"], ["['#e4b57f', '#dcab74', '#e9bf8b', '#d8a56c', '#e6ba84', '#cf9d68']", "['#d8ccb0', '#cdbf9f', '#e2d8c0', '#c3b596', '#d4c7aa', '#b9ab8d']"], ["k.fillStyle = '#c79560'", "k.fillStyle = '#9c8f76'"], ["'#e2408f' : '#f277b4'", "'#ffffff' : '#d9cdf2'"],
        ["toldo(m, 0.75, 2.62, d / 2 + 0.04, 2.9, 1.0, [TEAL, '#fff4de'])", "toldo(m, 0.75, 2.62, d / 2 + 0.04, 2.9, 1.0, ['#2c4796', '#f3e6c8'])"], ["['#dd4a34', '#fff4de']", "['#8a2f45', '#f3e6c8']"], ["  const deEscuela = escuela(", "  torreon(m, v, -13.2, 78.5, 1.9, 7.6, 0.1); torreon(m, v, -86.5, 69, 2, 8.4, 0.35);\n  const deEscuela = escuela("]])(t);
      return `${t}\n${DETALLES}\n${ENTERO}`;
    }],
    'escuela.js': [todosLos([["CAL = '#fdf3dd', AZUL = '#3f86c6', AZULO = '#2c649e', ORO = '#e2a63c'", "CAL = '#e6dcc4', AZUL = '#35539f', AZULO = '#27408a', ORO = '#e2ad45'"], ["'#fff8e8', { z: D / 2 - 0.4", "'#f1e8d2', { z: D / 2 - 0.4"], ["['#d4573a', '#c84a32', '#dd6a48'][i % 3], { x: -(an", "['#2c4796', '#35539f', '#27408a'][i % 3], { x: -(an"], ["    // El farol de la entrada.", `    for (const s of [-1, 1]) { const tx = s * (W / 2 + 0.1), tz = D / 2 - 0.1; for (let f = 0; f < 5; f++) m.pon(new T.CylinderGeometry(0.66, 0.7, 1.1, 10, 1, true), ['#d9ceb4', '#c6b999', '#e6dcc4'][f % 3], { x: tx, y: -0.6 + f * 1.1, z: tz }); m.cil(0.86, 0.72, 0.3, '#e6dcc4', { x: tx, y: 4.5, z: tz, n: 10 }); for (let f = 0; f < 4; f++) { const g = new T.CylinderGeometry(0.88 * (1 - (f + 1) / 4) + 0.02, 0.88 * (1 - f / 4) + 0.07, 0.6, 8, 1, true).toNonIndexed(); g.computeVertexNormals(); m.pon(g, ['#2c4796', '#35539f', '#27408a', '#3f5fae'][f], { x: tx, y: 4.92 + f * 0.58, z: tz }); } m.pon(new T.ConeGeometry(0.09, 0.5, 6), ORO, { x: tx, y: 7.4, z: tz }); }
    // El farol de la entrada.`]])],
    'teleferico.js': [...V['m-reino']['teleferico.js'], ESTACION, todosLos([["const MAD = '#a9683a', MADO = '#6e4026'", "const MAD = '#cdbf9f', MADO = '#8f8570'"]])],
    'tren.js': [todosLos([["P = '#d8c7a2', PO = '#b7a37f', PC = '#ecdfc0'", "P = '#d2c8b0', PO = '#aa9f88', PC = '#e6dcc4'"], ["m.bloque(L, 0.12, 0.16, PC, { y: VIA + 0.36, z: 1.28 * l, r: 0.03 })", "m.caja(L, 0.36, 0.2, PC, { y: VIA + 0.02, z: 1.28 * l })"], ["m.caja(0.16, 0.6, 0.16, P, {", "m.caja(0.5, 0.92, 0.26, P, {"], ["A = '#1d5f6e', AO = '#17303d', R = '#e0452f'", "A = '#27408a', AO = '#1b2544', R = '#8a2f45'"], ["vagon('#e0563a', '#8f2f2a')", "vagon('#35539f', '#1f3672')"], ["vagon('#1f8f8c', '#155f66')", "vagon('#8a2f45', '#5a1f30')"]])],
    'anden.js': [todosLos([["TEJA = '#c9502f'", "TEJA = '#35539f'"], ["'#b9462a'", "'#27408a'"], ["'#a83f26'", "'#223873'"], ["P = '#d8c7a2', PO = '#b7a37f', PC = '#ecdfc0'", "P = '#d2c8b0', PO = '#aa9f88', PC = '#e6dcc4'"]])],
    'lugares.js': [todosLos([["i % 2 ? '#e2492f' : '#fff6e4'", "i % 2 ? '#35539f' : '#e6dcc4'"], ["[0, 7.67]], '#e2492f', { n: 32 }).torno([[0, 6.83], [0.99, 6.83], [1.0, 6.9], [0.9, 6.94]], '#b5371f'", "[0, 7.67]], '#2c4796', { n: 32 }).torno([[0, 6.83], [0.99, 6.83], [1.0, 6.9], [0.9, 6.94]], '#1f3672'"]])],
    'osos.js': [...V['m-reino']['osos.js'], ...TRAJES],
    // El velero, de velas añil; las palmas de la costa, cipreses; los agaves de delante, espliego.
    'laguna.js': [...(V['m-reino']['laguna.js'] ?? []), todosLos([["(y > 0.1 ? '#fff4dc' : '#1f6f86')", "(y > 0.1 ? '#e6dcc4' : '#27408a')"], ["m.placa(f, 0.08, '#fff7e6'", "m.placa(f, 0.08, '#f3e6c8'"], [".placa(v, 0.08, '#e0503a'", ".placa(v, 0.08, '#35539f'"]])],
    'playa.js': [...(V['m-reino']['playa.js'] ?? []), todosLos([['for (const p of PALMERAS) palmera(h, ...p, az);', 'for (const p of PALMERAS) cipres(h, p[0], p[1], p[2] * 1.05, az);']]), (t) => `${t}\n/** Un ciprés: un huso oscuro, un poco torcido, con el verde a vetas. */\nfunction cipres(m, x, z, alto, az) { const y = arena(x, z) - 0.2, g = az() * 6, P = [[0.18, 0], [0.22, 0.9], [0.8, 1.05], [1.16, 0.2 * alto], [1.12, 0.42 * alto], [0.84, 0.66 * alto], [0.44, 0.88 * alto], [0.1, 1.06 * alto], [0, 1.08 * alto]], V = ['#2a604a', '#2f6b52', '#37795a', '#418763']; m.en({ x, y, z, ry: g, rz: (az() - 0.5) * 0.05 }, () => { m.torno(P, (px, py, pz) => (py < 1 ? '#6b4a33' : V[Math.floor((Math.sin(Math.atan2(pz, px) * 5 + py * 0.7) * 0.5 + 0.5) * 3.99)]), { n: 11 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, t = 0.16 + i * 0.1; m.pon(new T.ConeGeometry(0.42, alto * 0.24, 5), V[i % 4], { x: Math.cos(a) * 0.82 * (1.2 - t), y: alto * t + 0.9, z: Math.sin(a) * 0.82 * (1.2 - t) }); } }); }`],
    'vegetacion.js': [...(V['m-reino']['vegetacion.js'] ?? []), todosLos([["  for (let i = 0; i < 17; i++) m.pon(hoja(), i % 3 ? (i % 2 ? '#2f8f63' : '#46a873') : '#69bd80', { ry: i * 2.4, rx: 0.12 + (i / 17) * 0.95, sx: 1.05, sy: 1.25 - (i / 17) * 0.25 + az() * 0.15, sz: 0.8 });", "  for (let i = 0; i < 15; i++) { const g = i * 2.4, c = 0.1 + (i / 15) * 0.62, h = 1.25 + az() * 0.35, X = Math.sin(g) * Math.sin(c), Z = Math.cos(g) * Math.sin(c), Y = Math.cos(c); m.tubo([[X * 0.1, 0, Z * 0.1], [X * h, Y * h, Z * h]], 0.03, '#7f9f78', { n: 4, tramos: 1, tapas: false }); for (let k = 0; k < 3; k++) m.pon(new T.OctahedronGeometry(0.115 - k * 0.022, 0), ['#8f7ad0', '#a58be0', '#7763ba'][(i + k) % 3], { x: X * (h + k * 0.15), y: Y * (h + k * 0.15), z: Z * (h + k * 0.15), sy: 1.5 }); }"], ["['#ffffff', '#ff8f7a', '#ffd86b', '#f7a6c8', '#ffb35c', '#ff6f61']", "['#ffffff', '#a58be0', '#ffe08a', '#8f7ad0', '#d9cdf2', '#6f8fe0']"]])],
  };
  // ── El puerto del cielo: la mitad de abajo de las islas (montes/cielo-a-puerto.js). Nadie se muda y no falta ningún lugar. ──
  const A = V['m-cielo-a'], CORAL = '#e2735a', TURQ = '#3fa9a5', SOL = '#f7c65b', ROCA = [["P = '#d8c7a2', PO = '#b7a37f', PC = '#ecdfc0'", "P = '#deb08e', PO = '#b97f64', PC = '#f3dcb8'"]];
  V['m-puerto'] = { ...A,
    'pueblo.js': [...(A['pueblo.js'] ?? []), (t) => {
      t = sinFuncion(t, 'function casa(m, v, o) {', 'const bloqueCasa = (() => {'); t = sinFuncion(t, '/** Tejado a dos aguas con cumbrera', 'export const arco = (w, h)'); t = sinFuncion(t, 'export function farol(m, v, x, z, hal) {', '/** Una guirnalda entre dos puntos');
      // El campanario, con cúpula de globo; el kiosco, con medio globo encima.
      t = entre(t, '    m.torno([[R, 0], [R, 0.3]', '    m.cil(0.26, 0.2, 0.3, F, { y: 12.05', '    gajos(m, [[R * 0.86, 0], [R * 1.14, 0.5], [R * 1.22, 1.15], [R * 1.04, 1.9], [R * 0.6, 2.45], [0.2, 2.68], [0, 2.7]], 16, [CORAL, LONA], 10.05); m.pon(new T.TorusGeometry(R * 1.23, 0.05, 4, 20).rotateX(Math.PI / 2), SOGA, { y: 11.2 });\n');
      t = entre(t, "      const c = i % 2 ? '#fff3dc' : i % 4 ? AZO : AZ, geo", "      m.pon(geo, c, { y: 3.72 });", "      const c = i % 2 ? LONA : [CORAL, SOL, TURQ, CORAL, SOL, TURQ, CORAL, TURQ][i / 2], geo = new T.LatheGeometry(perfil.map(([a, b]) => new T.Vector2(a, b)), 2, (i / g) * 6.283 + 0.196, 6.283 / g);\n");
      // La plaza es una cubierta: tablas largas, con sus juntas y sus clavos.
      t = entre(t, "  k.fillStyle = '#c79560';", '  const t = new T.CanvasTexture(c);', `  k.fillStyle = '#8a5638'; k.fillRect(0, 0, 512, 512);
  for (let f = 0; f < 10; f++) { const y = f * 51.2, x0 = (f * 197) % 512; for (const [a, w] of [[x0, 300], [x0 + 300, 212]]) { k.fillStyle = ['#d9ab7c', '#cf9f70', '#e2b88a', '#c99768', '#dcb083', '#d3a476'][Math.floor(az() * 6)]; for (const d of [0, -512]) { k.fillRect(a + d + 1.5, y + 2, w - 3, 47.5); k.save(); k.fillStyle = 'rgba(255,240,210,.2)'; k.fillRect(a + d + 1.5, y + 2, w - 3, 5); k.fillStyle = 'rgba(110,62,38,.16)'; for (let i = 0; i < 3; i++) k.fillRect(a + d + 8, y + 14 + i * 11 + ((f * 7 + i * 5) % 6), w - 16, 1.6); k.fillStyle = '#7a4a32'; for (const [u, v] of [[9, 13], [9, 38], [w - 9, 13], [w - 9, 38]]) { k.beginPath(); k.arc(a + d + u, y + v, 2.6, 0, 7); k.fill(); } k.restore(); } } }
`);
      return `${todosLos([["import { mergeVertices } from", "import { mergeGeometries, mergeVertices } from"], ["import { brillo, halos, prisma, roca, ventana } from './camino.js';", "import { brillo, TRAS, DE_LLUVIA, halos, lonita, palosDeLona, prisma, roca, ventana } from './camino.js';"], ["F = '#e27a3f', PIE = '#d9b98a'", "F = CORAL, PIE = '#d79a78'"], ["y: 12.05, n: 12 }).esfera(0.27, '#ffce5a', { y: 12.4, n: 14 })", "y: 12.8, n: 12 }).esfera(0.27, '#ffce5a', { y: 13.1, n: 14 })"], ["y: 13.1, r: 0.03 })", "y: 13.8, r: 0.03 })"], ["y: 13.3, r: 0.03 })", "y: 14, r: 0.03 })"],
        ["perfil = [[R + 0.75, 0], [R + 0.05, 0.62], [R * 0.6, 1.35], [R * 0.24, 2.05], [0.18, 2.5]]", "perfil = [[R + 0.72, 0], [R + 0.98, 0.7], [R + 0.94, 1.45], [R + 0.44, 2.3], [R * 0.62, 2.95], [R * 0.22, 3.3], [0.16, 3.34]]"], ["y: 6.3, n: 12 }).cil(0.24, 0.02, 0.8, '#ffce5a', { y: 6.82, n: 12 })", "y: 7.14, n: 12 }).cil(0.24, 0.02, 0.8, '#ffce5a', { y: 7.66, n: 12 })"],
        ["letrero(m, H + 1.35, d / 2 - 0.35, pan, '#c13f2c'", "letrero(m, H + 1.1, d / 2 + 0.62, pan, CORAL"], ["letrero(m, H + 1.25, d / 2 - 0.35", "letrero(m, H + 1.1, d / 2 + 0.62"], ["toldo(m, 0.75, 2.62, d / 2 + 0.04, 2.9, 1.0, [TEAL, '#fff4de'])", "toldo(m, 0.75, 2.62, d / 2 + 0.04, 2.9, 1.0, [CORAL, LONA])"], ["['#dd4a34', '#fff4de']", '[CORAL, LONA]'],
        ["const px = X - 3.45 +", "const px = X - 5.8 +"], ["az() < 0.5 ? '#cdbb98' : '#b9a684'", "az() < 0.5 ? '#a86a44' : '#96593a'"], ["i % 2 ? '#e3d3ad' : '#d3c19a'", "i % 2 ? '#d8b083' : '#c79a6a'"], ["  const deEscuela = escuela(", '  puertoQuieto(m, v, hal);\n  const deEscuela = escuela('], ['  G.add(quieto, vid,', '  G.add(aire()); G.add(quieto, vid,']])(t)}\n${lee('cielo-a-puerto')}`;
    }],
    'osos.js': [...(A['osos.js'] ?? []),
      enTraje('panadera', [["'#178489'", "'#e2735a'"], ["'#28375a'", "'#2a7f80'"], ["m.torno([[25.5, -0.5], [28, 0], [28.2, 11], [26, 12]], '#f3ece0', { sz: 0.92, n: 32 });", "m.torno([[25.5, -0.5], [28, 0], [28.2, 11], [26, 12]], '#f3ece0', { sz: 0.92, n: 32 }).torno([[28, 1.6], [29, 2.2], [29, 6.4], [28, 7]], KT, { sz: 0.92, n: 32 });"], ["m.esfera(2.3, '#d9c9ab'", "bufandaAlAire(m, KT, KL, { delante: false, vuela: false }); m.esfera(2.3, '#d9c9ab'"]]),
      enTraje('abuela', [["'#8f2f4b'", "'#e2735a'"], ["'#b04263'", "'#fff1da'"], ["'#2d3163'", "'#2a7f80'"], ["'#e06a86'", "'#f7c65b'"]]),
      enTrozo('abuela', corta("      tela(m, reparte(-19, 19, 12)", "    });\n    m.hueso = CABEZA;", "      chaleco(m, KC, KL, { y0: 25, escote: 35, cuello: false, acolchado: KCO }); bufandaAlAire(m, KS, KL, { vuela: false });\n")),
      enTraje('maestra', [["'#f2a32c'", "'#3fa9a5'"], ["[9, 2, ROJO]", "[9, 2, KS]"], ["[29.5, 2.4, ROJO]", "[29.5, 2.4, KS]"], ["['#2f8fd0', ROJO][i % 2]", "[KS, KC][i % 2]"], ["'#f0574a'", "'#f7c65b'"], ["ORO, { z: 1.8", "KC, { z: 1.8"], ["      m.hueso = SUELTO;", "      bufandaAlAire(m, KC, KL, { delante: false });\n      m.hueso = SUELTO;"]]),
      enTrozo('globero', corta("      saco(m, '#e0503a'", "    });\n    bigote(m", "      chaleco(m, KC, KL, { cuello: false }); bufandaAlAire(m, KS, KL, { delante: false });\n")),
      enTrozo('globero', corta("    m.hueso = CABEZA;\n    m.en({ y: 85.5", "    m.hueso = SUELTO;", "    gorraDeCapitan(m, KL, KTO, '#3a2a2a');\n")), enTraje('globero', [["'#1c7280'", "'#234a6c'"], ["puno: ROJO", "puno: KT"]]),
      enTraje('musico', [["pantalon: '#232b52'", "pantalon: '#31618a'"], ["manga: '#2a3263', puno: ORO, codo: [-29", "rayas: [KL, KT], vueltas: 3, manga: KL, codo: [-29"], ["manga: '#2a3263', puno: ORO, codo: [29", "rayas: [KL, KT], vueltas: 3, manga: KL, codo: [29"], ["      prenda(m, '#fff6e6', 17);\n", "      rayada(m, [KL, KT], 4);\n"], ["      saco(m, '#2a3263', { abre: 0.3, y0: 19, escote: 27, filo: ORO });\n", ''], ["      bufanda(m);\n", "      bufanda(m, KC);\n"]]),
      enTrozo('musico', (t) => `${t.slice(0, t.indexOf("    sombrero(m, { ala: '#6a2440'"))}    gorroDeMar(m, KC, KZ, KS);`),
      enTraje('cartero', [["      m.sin(() => [30, 36, 42].forEach((y) => boton(m, 0, y, 1.5, ORO)));\n", "      m.torno([[anchoTorso(15) + 0.4, 13], [anchoTorso(15) + 3.4, 13.6], [anchoTorso(16) + 3.6, 16], [anchoTorso(17) + 1, 17.4]], KL, { sz: FONDO + 0.02, n: 34 }); m.sin(() => [30, 37].forEach((y) => boton(m, 0, y, 1.5, ORO)));\n"], ["      m.torno([[13, 45], [18.2, 46], [17.6, 49], [12, 52]], '#2d5fa6', { sz: 0.95, n: 24 });", "      m.torno([[13, 43.6], [21, 44], [22.8, 46.4], [21, 49.2], [13, 50.6]], KL, { sz: 0.96, n: 30 });"], ["puno: ORO", "puno: KL"]]),
      enTrozo('cartero', corta("    gorra(m, { copa: '#4a8ad4'", "    m.hueso = SUELTO;", "    gorroDeAire(m, KU, KL);\n")),
      enTraje('osezna', [["'#f389ab'", "'#f59a86'"], ["'#b03a5a'", "'#2a7f80'"], ["base(m, { cola: false", "base(m, { orejas: 'ala', cola: false"]]),
      enTrozo('osezna', (t) => `${t.slice(0, t.indexOf('    m.hueso = CABEZA;\n    m.en({ x: -13'))}    gorroDeLana(m, KT, KL);`),
      enTraje('osezno', [["'#e0503a'", "'#3fa9a5'"], ["'#178489'", "'#e2735a'"], ["'#12696e'", "'#b9503c'"], ["    m.hueso = SUELTO;\n", "    m.hueso = CABEZA; m.en({ y: 81.5, z: -1.4, rx: -0.2 }, () => antiparras(m, KUO, KS, { y: 5.6, z: 26.4, r: 28 }));\n    m.hueso = SUELTO;\n"], ["      peto(m, '#e2735a');\n", "      peto(m, '#e2735a'); bufandaAlAire(m, KS, KL, { delante: false });\n"]]),
      enTraje('pescador', [["'#2f6f9a'", "'#3fa9a5'"], ["cinta: '#3f8a63'", "cinta: '#e2735a'"], ["bota: '#2f7a5c'", "bota: '#2a7f80'"], ["suela: '#1f5540'", "suela: '#1d5a5b'"]]),
    ],
    // La lluvia: las gotas cuelgan del borde de los techos nuevos, medido de cabo a cabo ([x, y, z] y [x, y, z]): la panadería, la casa amarilla, la librería, el puesto de frutas, el campanario y el ruedo del kiosco.
    'detalles.js': [...(A['detalles.js'] ?? []), (t) => cambia(cambia(cambia(t, 'const ALEROS = [[-36.2, -29.7, 3.35, 94.55], [-57.6, -54.9, 7.35, 95.95], [-31.1, -27.8, 2.75, 98.4], [-46.2, -42.2, 4.0, 99.1], [-20.4, -14.6, 3.2, 98.8]];', 'const ALEROS = [[[-36.9, 2.63, 93.2], [-35.5, 2.82, 94.68]], [[-35.5, 2.82, 94.68], [-30.3, 2.82, 94.68]], [[-30.3, 2.82, 94.68], [-29.1, 2.54, 93.5]], [[-28.75, 2.46, 94.26], [-22.85, 2.46, 94.26]], [[-21.78, 2.7, 93.26], [-17.65, 2.7, 94.01]], [[-31.1, 2.6, 98.3], [-27.8, 2.6, 98.3]], [[-57.6, 7.2, 95.75], [-54.9, 7.2, 95.75]], [[-47.04, 3.82, 97.2], [-46.49, 3.82, 98.39]], [[-46.49, 3.82, 98.39], [-45.47, 3.82, 99.21]], [[-45.47, 3.82, 99.21], [-44.2, 3.82, 99.5]], [[-44.2, 3.82, 99.5], [-42.93, 3.82, 99.21]], [[-42.93, 3.82, 99.21], [-41.91, 3.82, 98.39]], [[-41.91, 3.82, 98.39], [-41.36, 3.82, 97.2]]];'), 'largo = ALEROS.reduce((s, a) => s + a[1] - a[0], 0)', 'mide = ([a, b]) => Math.hypot(a[0] - b[0], a[2] - b[2]), largo = ALEROS.reduce((s, a) => s + mide(a), 0)'), 'for (const [a, b, y, z] of ALEROS) for (let i = 0, n = Math.round((150 * (b - a)) / largo); i < n; i++) for (const que of [0, 1]) { p.push(mezcla(a, b, (i + az() * 0.6) / n), y, z + az() * 0.12);', 'for (const q of ALEROS) for (let i = 0, n = Math.round((210 * mide(q)) / largo); i < n; i++) for (const que of [0, 1]) { const t = (i + az() * 0.6) / n, en = (j) => mezcla(q[0][j], q[1][j], t); p.push(en(0), en(1), en(2) + az() * 0.12);')],
    // Las fiestas (cielo-a-fiestas.js): velas, cabos, pasarelas, camino y barco, según la fecha.
    'navidad.js': [...(A['navidad.js'] ?? []), (t) => `${todosLos([["import { brillo, halos } from './camino.js';", "import { ANCLAS, brillo, halos } from './camino.js';"], ["import { ALEROS, PISO, PUERTAS } from './pueblo.js';", "import { ALEROS, BARCO, BOTE, LONAS, PISO, PUERTAS } from './pueblo.js';"], ["from './terreno.js';", "from './terreno.js';\nimport { SUYO } from './terreno.js';"]])(t)}\n${lee('cielo-a-fiestas')}`],
    // «sobre» es la cifra de la cumbre que se ve desde la orilla: por encima de la bandera, no delante.
    'montar.js': [...(A['montar.js'] ?? []), todosLos([['sobre: [rellanos.cumbre, 0, 11]', 'sobre: [rellanos.cumbre, 0, 20]'], ["import { ARBOL, cohetes, NACE, navidad } from './navidad.js';", "import { ARBOL, cohetes, fiestasDeLasIslas, NACE, navidad } from './navidad.js';"], ['  const fiesta = { value: 0 }, ancho', '  const fie = fiestasDeLasIslas(); e.add(fie);\n  const fiesta = { value: 0 }, ancho'], ['    far.pon(Boolean(dia.navidad));', '    far.pon(Boolean(dia.navidad));\n    fie.pon(dia);'], ['nev.mueve(reloj, frio.nevada, 0, ', 'fie.mueve(reloj, op.doce ? op.doce() : (dia.doce ?? (dia.turno === "f31-doce" ? 45 : -600)) + reloj); nev.mueve(reloj, frio.nevada, 0, ']])],
    // En una meta, los farolitos suben por el cielo libre entre el barco y la primera isla: ni sobre una bandera ni por dentro del bote.
    'guiones.js': [...(A['guiones.js'] ?? []), ['mezcla(-37 + i * 2.2, 2 + i * 3.4, w ** 1.25) + 1.3 * sin(t * 0.8 + i * 2), mezcla(4.5, 47 + (i % 3) * 4, w), mezcla(101, 30, w)', 'mezcla(-34 + i * 1.6, -21 + i * 0.8, 1 - (1 - w) ** 2) + 0.9 * sin(t * 0.8 + i * 2), mezcla(4.5, 31 + (i % 3) * 3, w), mezcla(101, 74 - (i % 2) * 4, w)']],
    // El globo de los paseos pasaba a un metro del barco del puerto: su vuelta larga se abre hacia el pueblo en dos puntos.
    'globo.js': [...(A['globo.js'] ?? []), todosLos([['[-47, 63], [-42, 46], [-28, 34]', '[-46, 63.5], [-37.6, 49.4], [-26.4, 36.6]']])],
    // El árbol redondo de la plaza, al otro lado de la curva, como en el reino: tapaba al de Navidad. Los pericos lo siguen.
    'vegetacion.js': [...(A['vegetacion.js'] ?? []), todosLos([['export const FLOR = [-15.4, 95.6];', `export const FLOR = [${ARBOL_EN}];`], ['  ocupado.push([FLOR[0], FLOR[1], 3.4]);', '  ocupado.push([FLOR[0], FLOR[1], 3.8], [-15.4, 95.6, 3.4], [-13.7, 92.6, 4.2]);']])],
    // Dónde se posan el gato y los pájaros: medido con `posa.mjs`. Los techos son más altos que los de teja, y el de la panadería tiene la quilla en z = 91.6.
    'rutas.js': [...(A['rutas.js'] ?? []), todosLos([
      ['ALMENDRO = [[-15.2, 7.95, 96.9], [-16.7, 7.9, 96.6], [-13.8, 7.95, 96.6]]', `ALMENDRO = [[${ARBOL_EN[0] + 0.2}, 8.25, ${ARBOL_EN[1] + 1.3}], [${ARBOL_EN[0] - 1.3}, 8.2, ${ARBOL_EN[1] + 1}], [${ARBOL_EN[0] + 1.6}, 8.25, ${ARBOL_EN[1] + 1}]]`],
      ['CUMBRERA = [[-30.4, 5.3, 91.95], [-32, 5.28, 91.95], [-28.9, 4.88, 91.95]]', 'CUMBRERA = [[-29.6, 6.03, 91.62], [-30.9, 6.24, 91.62], [-27.8, 5.88, 91.4]]'],
      ['techo = [[-32.2, 5.28, 91.95], [-30.2, 5.3, 91.95], [-28.8, 4.9, 91.95]]', 'techo = [[-30.9, 6.24, 91.62], [-29.5, 6, 91.62], [-27.8, 5.88, 91.4]]'],
      ['{ fijo: 0.2 + i * 2.6, oculto: true }, { vuela: techo[i] }', '{ fijo: 0.2 + i * 2.6, oculto: true }, { vuela: techo[i], por: [[techo[i][0] + 0.6, 7.2, 88.2]] }'],
      ['sube(b), { fijo: 1.4, rama: 1 }, { vuela: atras[i] }', 'sube(b), { fijo: 1.4, rama: 1 }, { vuela: atras[i], por: [[techo[i][0] + 0.6, 7.2, 88.2]] }'],
      ['{ fijo: 0.5, rama: 1 }, { vuela: atras[i] }], { ciclo: 0 }', '{ fijo: 0.5, rama: 1 }, { vuela: atras[i], por: [[techo[i][0] + 0.6, 7.2, 88.2]] }], { ciclo: 0 }'],
      ['techo = [-31, 5.3, 91.95], atras = [-27, 1.6, 85.8]', 'techo = [-30.9, 6.24, 91.62], atras = [-27, 1.6, 85.8]'],
      ['guion([{ nace: atras }, { vuela: techo, v }', 'guion([{ nace: atras }, { vuela: techo, v, por: [[-30, 7.4, 88.2]] }'],
      ['{ vuela: atras, v }], { ciclo: 900', '{ vuela: atras, v, por: [[-30, 7.4, 88.2]] }], { ciclo: 900'],
      ['por: [[-35.4, 4.9, 95.6], [-32.6, 6.6, 95]] }', 'por: [[-35.4, 4.9, 95.6], [-32.6, 7.2, 95]] }'], ['por: [[-32.2, 6.4, 95.4], [-35.2, 5.2, 96]] }', 'por: [[-32.2, 7, 95.4], [-35.2, 5.2, 96]] }'],
    ])],
    // El gato: los dos tejados, y los dos escondites de la montaña, que aquí son la casa de las amarras y el andén de los globos. En la app va en app/static/gato.js.
    'escondite.js': [...(A['escondite.js'] ?? []), (t) => todosLos([
      ['tejado: { baja: [[-30.35, 3.95, 89.6], [-30.35, 0.42, 87.6]], via: [] }', 'tejado: { baja: [[-30.35, 4.85, 89.6], [-30.35, 0.42, 87.4]], via: [] }'],
      ['rosada: { baja: [[-22.2, 4.2, 66.6], [-22.2, 1.18, 64.6]], via: [] }', 'rosada: { baja: [[-22.2, 4.95, 66.6], [-22.2, 1.18, 64.2]], via: [] }'],
      ['estacion: { baja: [[39.4, 21.84, 30], [42, 19.72, 26.9]], via: [] }', 'estacion: { baja: [[76.9, 29.34, -16.4]], via: [[74.6, -19.6], [72, -20.4]], llano: 28.9 }'],
      ['cabana: { via: [[-4.6, 48], [-3.3, 46.6], [-3.3, 44], [-4.9, 42.6], [-7.2, 42.6]], llano: 10.12 }', 'cabana: { via: [[-20.1, 13], [-19.9, 10.8], [-17.2, 8.8]], llano: 21.9 }'],
    ])(`${t}\nfor (const [k, en] of Object.entries({ tejado: [-30.35, 6.05, 91.5, 0.05], rosada: [-22.2, 6.36, 68.62, 0.1], cabana: [-18.7, 22.26, 15.2, 0.3], estacion: [78, 29.36, -13.35, 0.1] })) ESCONDITES[k].en = en;\ndelete ESCONDITES.estacion.techo; // el andén de los globos no tiene techo: si llueve, se va\n`)],
    'escuela.js': [...(A['escuela.js'] ?? []), todosLos([["AZUL = '#3f86c6', AZULO = '#2c649e', ORO = '#e2a63c'", `AZUL = '${TURQ}', AZULO = '#2a7f80', ORO = '${SOL}'`], ["'#1f5f8f'", "'#24706f'"], ["['#d4573a', '#c84a32', '#dd6a48'][i % 3], { x: -(an", `['${CORAL}', '#fff1da', '${CORAL}'][i % 3], { x: -(an`]])],
    'tren.js': [...(A['tren.js'] ?? []), todosLos([...ROCA, ["'#cdb98f'", "'#d39c78'"], ["A = '#1d5f6e', AO = '#17303d', R = '#e0452f'", `A = '#2a7f80', AO = '#5b382a', R = '${CORAL}'`], ["vagon('#e0563a', '#8f2f2a'), vagon('#1f8f8c', '#155f66'), vagon('#e0563a', '#8f2f2a')", `vagon('${CORAL}', '#fff1da'), vagon('${TURQ}', '#fff1da'), vagon('${SOL}', '#fff1da')`]])],
    'anden.js': [...(A['anden.js'] ?? []), todosLos([...ROCA, ["'#cdb98f'", "'#d39c78'"], ["VE = '#2f6b5e', VO = '#1f4a42'", `VE = '${TURQ}', VO = '#7a4a32'`], ["TEJA = '#c9502f'", `TEJA = '${CORAL}'`], ["j % 2 === i % 2 ? TEJA : '#b9462a'", "i % 2 ? '#fff1da' : TEJA"], ["'#a83f26'", "'#7a4a32'"], ["'#dccba6'", "'#d79a78'"]])],
  };
  // La orilla: los mismos lugares, con la piel del puerto (puerto-orilla.mjs).
  for (const [f, l] of Object.entries(orillaDelPuerto({ todosLos, entre, lee }))) V['m-puerto'][f] = [...(V['m-puerto'][f] ?? []), ...l];
  // Los vecinos, donde la app los tiene hoy (645): encima de los guiones de antes, y debajo de lo que cambia este mapa.
  for (const [f, de] of Object.entries(VECINOS_DE_HOY)) V['m-puerto'][f] = [de, ...(V['m-puerto'][f] ?? [])];
  // Los contornos: un recorte plano de cada idea, con el valle de fondo.
  const CLARA = { cama: '#f3e4cc', piedra: { losa: ['#e9d9c0', '#d9c6ab', '#f3e6d0', '#cdb99f'], grada: ['#f3e6d0', '#d9c6ab'], borde: ['#9b8c86', '#b3a398', '#857873'], muro: ['#efdfc6', '#dccbb0', '#f6ead4', '#cfbda2'] } };
  for (const [n, { valle, bahia, d }] of Object.entries(CONTORNOS)) V[`c-${n}`] = con(valle, {
    'terreno.js': [terreno('contorno', (q) => q.replace('/*BAHIA*/false', String(!!bahia)))],
    'camino.js': [(t) => `import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';\n${piezas('contorno-piezas', CLARA, (q) => q.replace('/*DIBUJO*/', () => d.replace(/\n\s*/g, '')))(t)}`],
    'teleferico.js': [(t) => cambia(t, 'export function teleferico() {\n  const G = new T.Group()', 'export function teleferico() {\n  const G = new T.Group(); G.visible = false; const nada = 0')],
    'faroles.js': FAROLES,
    'pueblo.js': [sinHito({ pinar: 'pino', piedra: 'arco', costa: 'molino', nieve: 'cristales' }[valle])],
  });
};
