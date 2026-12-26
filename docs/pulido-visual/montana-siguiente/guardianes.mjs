// Los tres guardianes del mundo remendado, para verlos sin tocar la app ni los otros mapas: el vestido `m-remiendo-g`, su mundo con los diez y con ellos tres.
//   node guardianes.mjs postales m-remiendo-g tomas/guardianes.json /tmp/x      como `bocetos.mjs`: fotos del valle
//   node guardianes.mjs pesa-vivo.mjs m-remiendo-g tomas/guardianes.json       lo que pesan de verdad; y `en-la-app.mjs m-remiendo-g <carpeta>`, dentro de la app
//   node guardianes.mjs hoja /tmp/g.png aros metal sol                          como `remendado-hoja.mjs`: seis lados, el contorno y a 90 px (`CARA=1`, `NOCHE=1`, `TAM=420`)
// Otra sesión que los quiera en su mapa: `import { conGuardianes } from './guardianes.mjs'` (ya trae a los diez).
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { conGente } from './remendado-osos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), lee = (n) => readFileSync(join(aqui, `montes/${n}.js`), 'utf8');
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`guardianes: no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
const pares = (l) => Object.assign((t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), { pares: l });

/** Lo que el motor de los osos aprende para ellos: piezas con hueso propio (aros, rieles), los pies plantados y el cuerpo que se inclina. Los demás siguen igual. */
const OSOS = pares([
  ["const SENTADOS = new Set(['rey-trono', ", `${lee('guardianes-gente')}\nconst SENTADOS = new Set(['rey-trono', `],
  ["for (const g of m.partes.slice(n)) firmes.set(g, de === 'mano'", "for (const g of m.partes.slice(n)) firmes.set(g, m.conserva && g.attributes.hueso.array[0] % 100 >= 60 ? g.attributes.hueso.array[0] : (m.conserva && g.attributes.hueso.array[0] >= 100 ? 100 : 0) + (de === 'mano'"],
  ["de === 'codo' ? HIJO[m.hueso] : m.hueso); }, l);", "de === 'codo' ? HIJO[m.hueso] : m.hueso)); }, l);"],
  ['    if (v >= 20) { reparteDeMas(', '    if (v >= 60) { si[i * 4] = v - 20; sw[i * 4] = 255; continue; }\n    if (v >= 20) { reparteDeMas('],
  ['demas: m.demas, vuelo: m.vuelo }', 'demas: m.demas, vuelo: m.vuelo, piezas: m.piezas }'],
  ['  else if (art.vuelo) huesosDeFalda(b);\n', '  else if (art.vuelo) huesosDeFalda(b);\n  if (art.piezas) for (let i = 0; i < art.piezas.length; i++) { const h = new T.Bone(); b[0].add(h); b.push(h); }\n'],
  ['const anima = gestos(quien, b, puntos, art, { fase, giro, dy });', 'const anima = conPiezas(gestos(quien, b, puntos, art, { fase, giro, dy }), quien, b, art);'],
  ['if (vColor.r < -5.) outgoingLight', 'if (vColor.r < -20.) outgoingLight = vec3(vColor.r + 30., vColor.gb); else if (vColor.r < -5.) outgoingLight'],
  ['import { huesosDeFalda, huesosDeMas,', 'import { conPiezas, huesosDeFalda, huesosDeMas,'],
]);
const GESTOS = [
  pares([
    ['vuela: flota = 0, bota = 0 } = {}) => {', 'vuela: flota = 0, bota = 0, planta = 0, huellas, inclina: echa = 0, esquina = 0 } = {}) => {'],
    ['      if (bota) fd.rotation.x -= 0.6 * bota;', '      if (planta) plantaPies(planta, cu, [[pi, fi, 5], [pd, fd, 6]], base, undefined, huellas); else if (art.piezas) pi.scale.y = pd.scale.y = 1;\n      if (echa) { cu.rotation.x += echa; cu.rotation.y += esquina; }\n      if (bota) fd.rotation.x -= 0.6 * bota;'],
  ]),
  (t) => `${t}\n${lee('guardianes-motor')}`,
];
/** El otro mundo se entera: donde cada uno lo sostiene, su borde cede un poco, se le pega un filo de luz y le corren ondas. Va en su mismo sombreador: no cuesta un dibujo más. */
const CIELO = (t) => {
  const v = t.slice(t.indexOf('vTel = smoothstep(1.05'), t.indexOf('gl_Position = projectionMatrix*viewMatrix*vec4(C + (r*vL.x')).replaceAll(/\/\*.*?\*\//g, '');
  if (v.length < 200) throw new Error('guardianes: no encuentro el otro mundo');
  const suelta = v.replace('vec3 C =', 'C =').replace('vec3 f = normalize(C - cameraPosition), r = ', 'vec3 f = normalize(C - cameraPosition); r = ').replace(', u = cross(r, f);', '; u = cross(r, f);').replace('float R =', 'R =');
  return `${pares([
    ['/** Dónde está y cuánto mide al pie y en la cumbre.', "/** Los guardianes: la palma de cada uno, las dos del sol y cuánto empuja cada quien. */\nexport const GUARDA = { uGuarda: { value: [0, 1, 2].map(() => new T.Vector3(0, -99, 0)) }, uMano: { value: [0, 1].map(() => new T.Vector3()) }, uFuerza: { value: new T.Vector3() } };\n/** Dónde está y cuánto mide al pie y en la cumbre."],
    ['uTu: U.uTu, uNiebla: U.uNiebla }', 'uTu: U.uTu, uNiebla: U.uNiebla, ...GUARDA }'],
    ['varying vec2 vL; varying float vCre, vTel; uniform float uTu; void main(){', 'varying vec2 vL; varying float vCre, vTel; uniform float uTu; uniform vec3 uGuarda[3]; flat varying vec2 vG[3]; void main(){'],
    ['gl_Position = projectionMatrix*viewMatrix*vec4(C + (r*vL.x', 'for (int i = 0; i < 3; i++) { vec3 w = uGuarda[i] - cameraPosition; w = cameraPosition + w*dot(C - cameraPosition, f)/dot(w, f) - C; vG[i] = vec2(dot(w, r), dot(w, u))/R; } gl_Position = projectionMatrix*viewMatrix*vec4(C + (r*vL.x'],
    ['fragmentShader: `varying vec2 vL; varying float vCre, vTel;', 'fragmentShader: `varying vec2 vL; flat varying vec2 vG[3]; uniform vec3 uFuerza; varying float vCre, vTel;'],
    // Donde lo sostienen: el borde cede, le corren ondas y se le pega un filo de luz.
    ['if (e < .02) {\n', `if (e < .02) {
          vec2 l0 = l; float r0 = r; vec3 toca = vec3(0.); float cede = 0.;
          for (int i = 0; i < 3; i++) {
            vec2 g = normalize(vG[i]); float co = dot(d, g), F = uFuerza[i]*step(-90., vG[i].y), ab = exp((co - 1.)*(i == 1 ? 7. : i == 2 ? 11. : 15.)), D = length(l - vG[i]*min(1., 1.02/length(vG[i]))); vec3 K = i == 0 ? vec3(1.,.66,.18) : i == 1 ? vec3(.72,.42,1.) : vec3(1.,.80,.40);
            cede += .042*F*ab*smoothstep(.55, 1., r); toca += K*F*(exp(-pow((r - .985)*42., 2.))*ab*(i == 2 ? .95 : .70) + smoothstep(.45, 1., sin(D*(i == 0 ? 40. : 30.) - t*2.2))*exp(-D*(i == 2 ? 5. : 5.2))*.32*step(r, 1.) + exp(-D*D*(i == 2 ? 9. : 13.))*(i == 2 ? .24 : .10));
          }
          l *= 1. + cede; r *= 1. + cede;
`],
    ['c *= 1. - .62*smoothstep(-.17, .0, e);\n', 'l = l0; r = r0; c += toca*smoothstep(.0, -.08, e);\nc *= 1. - .62*smoothstep(-.17, .0, e);\n'],
  ])(t)}\nexport const LARGO_T = largos.at(-1), OTRO_T = OTRO;\nexport const EN_OTRO = \`void otro(out vec3 C, out vec3 r, out vec3 u, out float R, out float vTel, out float vCre){ ${suelta} }\`;`;
};
/**
 * La sombra del que lleva el sol: cae en la capucha del rey, del lado del otro mundo. Es más grande que él y más oscura de lo que debería, con su melena y su capa; de noche tiene dos ojitos, parpadea y a
 * ratos mira para otro lado. La pinta la misma capa: se pega a la tela y no cuesta ni un triángulo.
 */
const SOMBRA = /* glsl */ `uniform float uSombra;
float elG(vec2 p, vec2 c, vec2 r){ return length((p - c)/r) - 1.; }
vec3 sombraG(vec3 c, vec3 P){
  if (P.x < 32. || P.x > 45. || P.y < 40. || P.y > 57. || P.z < -13. || P.z > 7.) return c;
  float s = -P.z/.979; vec2 p = vec2(P.x - 37.7 - .165*s, P.y - 47.3 - .118*s)/vec2(5.4, 6.2); float t = uTiempo; vec2 q = vec2(abs(p.x), p.y); p.x += .014*sin(p.y*5. + t*.9)*(1. - p.y);
  float d = min(elG(p, vec2(0., .38), vec2(.40, .36)), elG(q, vec2(.30, .74), vec2(.14))); d = min(d, max(abs(p.x) - mix(.78, .24, smoothstep(-1., .3, p.y)), max(-.95 - p.y - .05*sin(p.x*13. + t*.7), p.y - .3))*2.2); d = min(d, elG(q, vec2(.42, .10), vec2(.30, .11)));
  c = mix(c, mix(c*.10 + vec3(.020, .012, .055), vec3(.004, .003, .014), uNoche), smoothstep(.07, -.05, d)*mix(.90, .94, uNoche)*uSombra);
  float g = fract(t/7.3), pa = 1. - smoothstep(0., .012, g)*(1. - smoothstep(.022, .034, g)), m = .035*sin(floor(t/4.7)*2.3);
  return c + vec3(1., .74, .26)*1.5*(1. - smoothstep(-.18, .14, elG(vec2(abs(p.x - m), p.y), vec2(.150, .40), vec2(.066, .100*pa + .001))))*smoothstep(.35, .8, uNoche)*uSombra;
}`;
const CAPA = pares([
  ['function capaDeMundos() {', `const SOMBRA_G = ${JSON.stringify(SOMBRA)};\nfunction capaDeMundos() {`],
  ['uniform float uReloj, uTu, uNevada; ${RUIDO}\\n${TELA}`', 'uniform float uReloj, uTu, uNevada; ${RUIDO}\\n${TELA}\\n${SOMBRA_G}`'],
  ['1.3*exp(-pow(length(P - vec3(25.4,48.6,8.))/5.5, 2.)));`', '1.3*exp(-pow(length(P - vec3(25.4,48.6,8.))/5.5, 2.))); outgoingLight = sombraG(outgoingLight, vMundo);`'],
]);
/**
 * De lejos (detalle.js) se les puede quitar más que a los osos de la plaza: desde la portada miden 80 puntos. Medio punto en el cuerpo y tres cuartos en el contorno; de cerca vuelven enteros.
 * `LEJOS=1` los deja así en cualquier foto u hoja, para mirar cómo se ven con lo que se ahorra.
 */
const HOLGURA = [0.5, 0.75];
const DETALLE = pares([['(q.oso ? HOLGURA_OSO *', '(q.oso ? (q.o.userData.holgura ?? HOLGURA_OSO) *']]);
const SUELTA = pares([['  linea.layers.set(1);\n  obj.scale', `  if (art.piezas || art.demas) [cuerpo.userData.holgura, linea.userData.holgura] = ${JSON.stringify(HOLGURA)};\n  linea.layers.set(1);\n  obj.scale`]]);
const LEJOS = pares([['  moldes.set(clave, [g, c,', `  if (m.conserva) [g, c].forEach((q, i) => { const a = q.attributes, z = simplifica({ pos: a.position.array, indice: q.index.array, nor: a.normal.array, col: a.color?.array, cw: a.color?.itemSize, ck: a.color?.normalized ? 1 / 255 : 1, si: a.skinIndex.array, sw: a.skinWeight.array, otras: Object.entries(a).filter(([k]) => !['position', 'normal', 'color', 'skinIndex', 'skinWeight', 'uv'].includes(k)).map(([, b]) => [b.array, b.itemSize]) }, ${JSON.stringify(HOLGURA)}[i] * 1.25); let n; do n = z.next(); while (!n.done); if (n.value) q.setIndex([...n.value]); });\n  moldes.set(clave, [g, c,`],
  ["import { conPiezas,", "import { simplifica } from '../../app/static/detalle-3d.js';\nimport { conPiezas,"]]);
const COLORES = pares([['  uTu: { value: 0 },', '  uSombra: { value: 1 }, // la del que lleva el sol (guardianes.js)\n  uTu: { value: 0 },']]);
/** Y la escena: se arman al final, viven con lo demás y no salen en el espejo del lago. */
const MONTAR = pares([
  ["import { visitas } from './visitas.js';", `import { visitas } from './visitas.js';\nimport { guardianes } from '${join(aqui, 'montes/guardianes.js')}';`],
  ['  e.add(glo.grupo, ult.grupo);\n', '  e.add(glo.grupo, ult.grupo);\n  const gua = guardianes({ alPoner: sinEspejo });\n  e.add(gua.grupo);\n'],
  ['    mom?.remata(reloj);\n', '    mom?.remata(reloj);\n    gua.mueve(reloj, { aspecto: cam.aspect, ojo: cam.position, ...globalThis.guardia });\n'],
]);
/** El mismo mapa, con los diez y los tres. */
export const conGuardianes = (V) => {
  const g = conGente(V), mas = (k, ...n) => ({ [k]: [...(g[k] ?? []), ...n] });
  const osos = { ...g, ...mas('osos.js', OSOS, SUELTA, ...(process.env.LEJOS ? [LEJOS] : [])), ...mas('gestos.js', ...GESTOS) };
  if (!g['camino.js']) return osos; // la hoja de los modelos: sin montaña
  return { ...osos, ...mas('camino.js', CIELO, CAPA), ...mas('materiales.js', COLORES), ...mas('detalle.js', DETALLE), ...mas('montar.js', MONTAR) };
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === 'postales' || process.argv[2].endsWith('.mjs')) {
    const { VESTIDOS } = await import('./vestidos.mjs'), otro = process.argv[2] === 'postales' ? 'bocetos.mjs' : process.argv.splice(2, 1)[0];
    VESTIDOS['m-remiendo-g'] = conGuardianes(VESTIDOS['m-remiendo-a']);
    await import(`./${otro}`);
  } else {
    // La hoja de los diez, con ellos tres dentro.
    const paso = join(aqui, `.guardianes-${process.pid}.mjs`);
    await writeFile(paso, cambia(await readFile(join(aqui, 'remendado-hoja.mjs'), 'utf8'), "import { conGente, enchufe } from './remendado-osos.mjs';", "import { enchufe } from './remendado-osos.mjs';\nimport { conGuardianes as conGente } from './guardianes.mjs';"));
    try { process.exitCode = spawnSync(process.argv[0], [paso, ...process.argv.slice(2)], { stdio: 'inherit' }).status; } finally { await rm(paso, { force: true }); }
  }
}
