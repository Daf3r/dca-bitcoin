// Pone a los tres guardianes en una carpeta del repositorio que ya tenga el mundo remendado como código (la rama del lote 21): copia sus tres módulos a `valle3d/fuente/remiendo/` y hace los cambios
// chicos que piden los demás archivos. Si algo no está tal como se espera, se detiene sin tocar nada.
//   node pon.mjs <carpeta del repositorio>      después: `node valle3d/compilar.mjs --app` y las herramientas de siempre con MUNDO=remiendo
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), repo = process.argv[2];
if (!repo) { console.error('Uso: node pon.mjs <carpeta del repositorio>'); process.exit(1); }
const fuente = join(repo, 'valle3d/fuente');
/** La sombra del que lleva el sol, en la capucha del rey: más grande que él y más oscura de lo debido; de noche tiene dos ojitos, parpadea y a ratos mira para otro lado. Va en la misma capa: ni un triángulo. */
const SOMBRA = `/** (guardianes) La sombra del que lleva el sol: cae en la capucha, del lado del otro mundo. Es más grande que él y más oscura de lo que debería; de noche tiene dos ojitos, parpadea y a ratos mira para otro lado. */
const SOMBRA_G = /* glsl */ \`uniform float uSombra;
float elG(vec2 p, vec2 c, vec2 r){ return length((p - c)/r) - 1.; }
vec3 sombraG(vec3 c, vec3 P){
  if (P.x < 32. || P.x > 45. || P.y < 40. || P.y > 57. || P.z < -13. || P.z > 7.) return c;
  float s = -P.z/.979; vec2 p = vec2(P.x - 37.7 - .165*s, P.y - 47.3 - .118*s)/vec2(5.4, 6.2); float t = uTiempo; vec2 q = vec2(abs(p.x), p.y); p.x += .014*sin(p.y*5. + t*.9)*(1. - p.y);
  float d = min(elG(p, vec2(0., .38), vec2(.40, .36)), elG(q, vec2(.30, .74), vec2(.14))); d = min(d, max(abs(p.x) - mix(.78, .24, smoothstep(-1., .3, p.y)), max(-.95 - p.y - .05*sin(p.x*13. + t*.7), p.y - .3))*2.2); d = min(d, elG(q, vec2(.42, .10), vec2(.30, .11)));
  c = mix(c, mix(c*.10 + vec3(.020, .012, .055), vec3(.004, .003, .014), uNoche), smoothstep(.07, -.05, d)*mix(.90, .94, uNoche)*uSombra);
  float g = fract(t/7.3), pa = 1. - smoothstep(0., .012, g)*(1. - smoothstep(.022, .034, g)), m = .035*sin(floor(t/4.7)*2.3);
  return c + vec3(1., .74, .26)*1.5*(1. - smoothstep(-.18, .14, elG(vec2(abs(p.x - m), p.y), vec2(.150, .40), vec2(.066, .100*pa + .001))))*smoothstep(.35, .8, uNoche)*uSombra;
}\`;
`;
/** Archivo → pares [lo que hay, lo que queda]. */
const CAMBIOS = {
  'osos.js': [
    // Un oso puede traer piezas con hueso propio, quién lo mueve y su propia holgura.
    ["for (const g of m.partes.slice(n)) firmes.set(g, de === 'mano' ? (l < 0 ? MANO_I : MANO_D) : de === 'codo' ? HIJO[m.hueso] : m.hueso); }, l);",
      "for (const g of m.partes.slice(n)) { const v = g.attributes.hueso.array[0], suyo = de === 'mano' ? (l < 0 ? MANO_I : MANO_D) : de === 'codo' ? HIJO[m.hueso] : m.hueso; firmes.set(g, !m.conserva ? suyo : v % 100 >= 50 ? v : suyo + (v >= 100 ? 100 : 0)); } }, l);"],
    ['    if (v >= 20) { reparteDeMas(', '    if (v >= 50) { si[i * 4] = v - 9; sw[i * 4] = 255; continue; } // una pieza suelta, con su propio hueso (guardianes)\n    if (v >= 20) { reparteDeMas('],
    ['demas: m.demas, regazo }]', 'demas: m.demas, regazo, piezas: m.piezas, mueve: m.mueve, holgura: m.holgura }]'],
    ['  else if (art.regazo) huesoDelRegazo(b);\n', '  else if (art.regazo) huesoDelRegazo(b);\n  for (const _ of art.piezas ?? []) { const h = new T.Bone(); b[0].add(h); b.push(h); }\n'],
    ['const anima = gestos(quien, b, puntos, art, { fase, giro, dy });', 'const suyos = gestos(quien, b, puntos, art, { fase, giro, dy }), anima = art.mueve?.(suyos, quien, b, art) ?? suyos;'],
    ['  linea.layers.set(1);\n  obj.scale', '  if (art.holgura) [cuerpo.userData.holgura, linea.userData.holgura] = art.holgura; // detalle.js\n  linea.layers.set(1);\n  obj.scale'],
    ['    if (vColor.r < -5.) outgoingLight', '    if (vColor.r < -20.) outgoingLight = vec3(vColor.r + 30., vColor.gb); else if (vColor.r < -5.) outgoingLight'],
  ],
  'detalle.js': [['(q.oso ? HOLGURA_OSO *', '(q.oso ? (q.o.userData.holgura ?? HOLGURA_OSO) *']],
  'montar.js': [
    ['deUna: FOTO || !cuadro || reposo.matches }))', 'deUna: FOTO || !cuadro || reposo.matches, ojo: cam.position, aspecto: cam.aspect }))'],
    ['      if (ms > 0 && !reposo.matches) sube = ', '      if (ms > 0 && a > altitud) ofi?.compra?.(reloj); // los guardianes empujan con él\n      if (ms > 0 && !reposo.matches) sube = '],
  ],
  'remiendo/gente-diez.js': [["SENTADOS.add('rey-trono');\n}", "SENTADOS.add('rey-trono');\n// Lo que también usan los guardianes (guardianes-gente.js).\nreturn { capaR, careta, cinta, enPecho, faja, hebra, Luz, metal, ojales, rayaR, redondel };\n}"]],
  'remiendo/los-diez.js': [["export { visten } from './gente-diez.js';", "import { visten as vistenDiez } from './gente-diez.js';\nimport { vistenGuardianes } from './guardianes-gente.js';\nexport const visten = (c) => vistenGuardianes({ ...c, ...vistenDiez(c) });"]],
  'remiendo/oficios-diez.js': [
    ["import { aros, brilla,", "import { guardianes } from './guardianes.js';\nimport { aros, brilla,"],
    ['const G = new T.Group(), hechos = {},', 'const G = new T.Group(), gua = guardianes(), hechos = {},'],
    ['  return {\n    grupo: G,\n    mueve(t, { h, dia, deUna, tu }) {', '  G.add(gua.grupo);\n  return {\n    grupo: G, guardianes: gua, compra: gua.compra,\n    mueve(t, { h, dia, deUna, tu, ojo, aspecto }) {'],
    ['      let nuevo = false;\n      antes = t;\n', '      let nuevo = antes === null;\n      antes = t;\n      gua.mueve(t, { h, dia, deUna, tu, ojo, aspecto });\n'],
  ],
  'remiendo/lumbres.js': [['export const PROPIOS = { ', 'export const PROPIOS = { uSombra: { value: 0 }, ']],
  'remiendo/capa.js': [
    ['export function capaDeMundos() {', `${SOMBRA}export function capaDeMundos() {`],
    ['${RUIDO}\\n${TELA}`', '${RUIDO}\\n${TELA}\\n${SOMBRA_G}`'],
    ['1.3*exp(-pow(length(P - vec3(25.4,48.6,8.))/5.5, 2.)));`', '1.3*exp(-pow(length(P - vec3(25.4,48.6,8.))/5.5, 2.))); outgoingLight = sombraG(outgoingLight, vMundo);`'],
  ],
  'remiendo/otro-mundo.js': [
    ['const OTRO = {', 'export const OTRO = {'],
    ['/** La rasgadura: nuestro cielo se rompió', "/** Los guardianes: por dónde toca cada uno, sus palmas (las dos del sol, la de los aros y la del metal), cuánto empuja cada quien y sus dos gestos: la onda de una compra y la vuelta de oro de una meta, de 0 a 1. */\nexport const GUARDA = { uToca: { value: [0, 1, 2].map(() => new T.Vector3(0, -99, 0)) }, uPalma: { value: [0, 1, 2, 3].map(() => new T.Vector3(0, -99, 0)) }, uFuerza: { value: new T.Vector3() }, uGesto: { value: new T.Vector2() } };\nexport const LARGO_T = largos.at(-1);\n/** Lo mismo que hace el sombreador del otro mundo para saber dónde está: su centro, su derecha, su arriba y cuánto mide. */\nexport const EN_OTRO = /* glsl */ `void otro(out vec3 C, out vec3 r, out vec3 u, out float R, out float vTel, out float vCre){ vTel = smoothstep(1.05, .8, projectionMatrix[1][1]/projectionMatrix[0][0]); C = vec3(${OTRO.x}., ${OTRO.y}., ${OTRO.z}.); vec2 M = vec2(27., -5.), q = cameraPosition.xz - M; float az = atan(q.x, q.y), gi = (az - .6*sin(az) - .2*sin(2.*az))*smoothstep(40., 90., length(q)), cg = cos(gi), sg = sin(gi); q = C.xz - M; C.xz = M + vec2(q.x*cg + q.y*sg, q.y*cg - q.x*sg); vec3 f = normalize(C - cameraPosition); r = normalize(cross(f, vec3(0.,1.,0.))); u = cross(r, f); vCre = smoothstep(0., ${LARGO_T.toFixed(1)}, uTu); R = mix(${OTRO.de}., ${OTRO.a}., vCre)*mix(1., .84, vTel); C += (r*.42 - u*.50)*R*vTel; }`;\n/** La rasgadura: nuestro cielo se rompió"],
    ['uTu: U.uTu, uNiebla: U.uNiebla }', 'uTu: U.uTu, uNiebla: U.uNiebla, ...GUARDA }'],
    ['varying vec2 vL; varying float vCre, vTel; uniform float uTu; void main(){', 'varying vec2 vL; varying float vCre, vTel; uniform float uTu; uniform vec3 uToca[3]; flat varying vec2 vG[3]; void main(){'],
    ['gl_Position = projectionMatrix*viewMatrix*vec4(C + (r*vL.x', 'for (int i = 0; i < 3; i++) { vec3 w = uToca[i] - cameraPosition; w = cameraPosition + w*dot(C - cameraPosition, f)/dot(w, f) - C; vG[i] = vec2(dot(w, r), dot(w, u))/R; } gl_Position = projectionMatrix*viewMatrix*vec4(C + (r*vL.x'],
    ['fragmentShader: `varying vec2 vL; varying float vCre, vTel;', 'fragmentShader: `varying vec2 vL; flat varying vec2 vG[3]; uniform vec3 uFuerza; uniform vec2 uGesto; varying float vCre, vTel;'],
    ['if (e < .02) {\n', `if (e < .02) {
          // Donde lo sostienen, el borde cede, se le pega un filo de luz y le corren ondas (quietas si nadie empuja). Con una compra, una onda grande; con una meta, una vuelta de oro por todo el borde.
          vec2 l0 = l; float r0 = r, cede = 0.; vec3 toca = vec3(0.);
          for (int i = 0; i < 3; i++) {
            vec2 g = normalize(vG[i]); float co = dot(d, g), F = uFuerza[i], ab = exp((co - 1.)*(i == 1 ? 7. : i == 2 ? 11. : 15.)), D = length(l - vG[i]*min(1., 1.02/length(vG[i]))), viva = smoothstep(.25, .6, F); vec3 K = i == 0 ? vec3(1.,.66,.18) : i == 1 ? vec3(.72,.42,1.) : vec3(1.,.80,.40);
            cede += .042*F*ab*smoothstep(.55, 1., r); toca += K*F*(exp(-pow((r - .985)*42., 2.))*ab*(i == 2 ? .95 : .70) + smoothstep(.45, 1., sin(D*(i == 0 ? 40. : 30.) - t*2.2))*exp(-D*(i == 2 ? 5. : 5.2))*.32*viva*step(r, 1.) + exp(-D*D*(i == 2 ? 9. : 13.))*(i == 2 ? .24 : .10));
            toca += K*min(F, 1.3)*exp(-pow((D - uGesto.x*1.7)*8., 2.))*.55*uGesto.x*(1. - uGesto.x)*4.*step(r, 1.);
          }
          float vu = fract(.25 - atan(l.y, l.x)/6.28318 - uGesto.y*1.6 + 1.6), cola = pow(1. - vu, 5.)*smoothstep(0., .07, vu)*1.25*smoothstep(0., .08, uGesto.y)*smoothstep(1., .8, uGesto.y); toca += vec3(1., .78, .32)*cola*(exp(-pow((r - .985)*30., 2.))*1.5 + exp(-max(1. - r, 0.)*9.)*.35*step(r, 1.));
          l *= 1. + cede; r *= 1. + cede;
`],
    ['c *= 1. - .62*smoothstep(-.17, .0, e);\n', 'l = l0; r = r0; c += toca*smoothstep(.0, -.08, e);\n          c *= 1. - .62*smoothstep(-.17, .0, e);\n'],
  ],
  // De noche siempre queda uno de guardia: el archivo se pide a toda hora.
  'remiendo/guiones-mundo.js': [["export const losEspera = ({ hora: h = 12, meta = '', turno = '' }) => Boolean(meta) || /^f31-/.test(turno) || (h >= 4 && h < 22);", 'export const losEspera = () => true; // de noche siempre queda un guardián (guardianes.js)']],
};
const salen = Object.entries(CAMBIOS).map(([n, l]) => {
  let t = readFileSync(join(fuente, n), 'utf8');
  for (const [de, a] of l) { if (t.split(de).length !== 2) { console.error(`${n}: esperaba una vez, y hay ${t.split(de).length - 1}: «${de.slice(0, 90)}»`); process.exit(1); } t = t.replace(de, () => a); }
  return [n, t];
});
for (const [n, t] of salen) writeFileSync(join(fuente, n), t);
for (const n of ['guardianes.js', 'guardianes-gente.js', 'guardianes-motor.js']) copyFileSync(join(aqui, n), join(fuente, 'remiendo', n));
console.log(`Listo: ${salen.length} archivos cambiados y 3 nuevos.`);
