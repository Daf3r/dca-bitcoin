// Las montañas propias (bocetos): cada una cambia el camino, el agua, la roca y la llegada. `VESTIDOS['m-pinar']`, etc.; las lee bocetos.mjs.
// Se cosen al vuelo en la copia, encima del vestido de cada valle. Nada de esto entra en la app.
import { readFileSync } from 'node:fs';
import { CONTORNOS } from './contornos.mjs';

const lee = (n) => readFileSync(new URL(`./montes/${n}.js`, import.meta.url), 'utf8');
/** Cambia un texto por otro y falla si no está. */
const cambia = (t, de, a) => { if (!t.includes(de)) throw new Error(`no encuentro «${de.slice(0, 90)}»`); return t.replace(de, () => a); };
const entre = (t, de, a, por) => { const i = t.indexOf(de), j = t.indexOf(a, i); if (i < 0 || j < 0) throw new Error(`no encuentro «${de.slice(0, 60)}» … «${a.slice(0, 60)}»`); return t.slice(0, i) + por + t.slice(j); };

const terreno = (forma, retoca = (q) => q) => (t) => {
  t = cambia(t, 'function monteEn(x, z) {', 'function monteDeHoy(x, z) {');
  t = cambia(t, '/**\n * (517) La orilla de acá', `${lee('terreno-comun').replace('/*FORMA*/', () => retoca(lee(forma)))}\n/**\n * (517) La orilla de acá`);
  t = cambia(t, 'export const camino = cinta(puntosDe(RUTA), 0.8, 9, base, 0.1, 1.75);', 'export const camino = cintaPlanta(FORMA.ruta, 0.7, base, { suave1: 7, ancho: FORMA.ancho ?? ((y) => mezcla(1, 0.8, tope(y / 58))), ladea: (y) => mezcla(0.1, 0.4, tope((y - 12) / 24)) });');
  // Al camino se le corta la peña por arriba y se le hace su repisa por abajo. Un puente o un túnel no tocan el suelo.
  t = entre(t, '  const c = caminoCerca(x, z);\n  return c ?', '};\nconst trozos', `  const c = caminoCerca(x, z);
  if (!c || camino[c.i].que) return h;
  const a = ANCHO * camino[c.i].a;
  return h > c.y ? mezcla(c.y - 0.12, h, paso(a * 1.05 + 0.5, a * 1.05 + 1.7, c.d)) : mezcla(c.y - 0.12, h, paso(a * 1.12, a * 1.12 + (FORMA.talud ?? 1.9), c.d));\n`);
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
/** El camino de losas en vez de asfalto, con lo recorrido encendido por encima. */
const empiedra = ({ cama, piedra }) => (t) => {
  // El camino: su cama de piedra por tramos, sin raya. Lo encendido pasa por encima, también en los puentes.
  t = entre(t, '  const G = new T.Group(), cama = barrido(camino,', '  // Lo recorrido: luz', `  const G = new T.Group();
`);
  t = cambia(t, '[[-0.68, 0.13], [0, 0.17], [0.68, 0.13]], 0)', '[[-0.68, 0.2], [0, 0.25], [0.68, 0.2]], 0, camino.length - 1, false)');
  t = entre(t, '  const falta = barrido(', '  return G;\n}\n\n/** Vidrios', '');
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
const ROTULOS = [(t) => cambia(t, '    return enPantalla(p ?? tu.p, dx, dy);', "    const r = enPantalla(p ?? tu.p, dx, dy);\n    if (an < 600 && /^c/.test(k)) { const x = k === 'cima' ? Math.min(133, Math.max(112, an * 0.342)) : 99; if (k === 'cima' && r[0] < x - 6) r[1] -= 21; r[0] = Math.max(r[0], x); }\n    return r;")];
/** Lo de todas: las patas que cuelgan, el farolito, los letreros y los rótulos. */
const CLAROS = [(t) => cambia(cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { sinMatas } from './terreno.js';"), 'const libre = (x, z, r) => lejos', 'const libre = (x, z, r) => !sinMatas(x, z) && lejos')];
const COMUN = { 'gestos.js': CUELGAN, 'vida.js': FAROLITO, 'letreros.js': LETREROS, 'montar.js': ROTULOS, 'vegetacion.js': CLAROS };
const piezas = (cuales, { cama, piedra, bandera }, retoca = (q) => q) => (t) => {
  t = cambia(t, "import { Modelo, mezcla, paso, semilla } from './util.js';", "import { Modelo, mezcla, paso, semilla, tope } from './util.js';");
  t = cambia(t, "puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : 1;", "puntas === 'inicio' ? 1 : (a - i + 0.15) / 1.4) : (q.a ?? 1);");
  t = empiedra({ cama, piedra })(t);
  t = entre(t, '  // La cumbre: el observatorio.', '  // El mirador del otro lado del río', '  llegada(m, v, ha, b, rellanos.cumbre);\n  propio(m, v, ha, b);\n');
  t = entre(t, '  // El mirador del otro lado del río', '  const malla = new T.Mesh(m.geometria(), mate()), vidrio', '');
  t = enLaMalla({ cama, piedra })(t);
  // Las terrazas de los refugios, de la piedra del valle y más ceñidas.
  t = t.replaceAll("'#b9b7a4'", `'${piedra.losa[1]}'`).replaceAll("'#9aa6a8' : '#84959c'", `'${piedra.muro[1]}' : '${piedra.muro[3]}'`);
  t = cambia(t, 'repisa(t, 5, 3.3);', 'repisa(t, 3.7, 2.7);');
  if (bandera) t = cambia(t, 'b.push([t.x + 2.7, t.y, t.z - 0.9, 8.8,', `b.push([t.x + ${bandera[0]}, t.y, t.z + ${bandera[1]}, ${bandera[2]},`);
  t = cambia(t, "function puente(m, a, b) {", "export function puente(m, a, b) {");
  t = cambia(t, '  void arroyo;\n  return G;', '  void arroyo;\n  agüita(G, m);\n  unSoloRio(G, m);\n  return G;');
  return `${t}\n${lee('camino-comun')}\n${retoca(lee(cuales))}\nexport { nubesPropias };`;
};
/** La roca que se rompe a su manera: `color` calcula \`piedra\`; `donde`, cuánta roca hay; `bulto`, cómo se levanta. */
const roca = ({ color, donde, bulto = '', cabeza = '', talla = 'max(roca*.92, nieve*.6)' }) => (t) => {
  t = cambia(t, 'float tono(float v, float a, float b){', `${cabeza}\nfloat tono(float v, float a, float b){`);
  t = cambia(t, 'vec3 P = vMundo; float inc = 1. - nm.y;', `vec3 P = vMundo; vec3 fn = normalize(cross(dFdx(vMundo), dFdy(vMundo))); if (dot(fn, cameraPosition - vMundo) < 0.) fn = -fn;
      float inc = 1. - fn.y, muro = smoothstep(.62, .34, fn.y); vec2 tg = normalize(vec2(-fn.z, fn.x) + 1e-4); float uu = dot(P.xz, tg);`);
  t = entre(t, '      float roca = max(smoothstep(lin', '      float nev =', `      float roca = ${donde};\n`);
  t = entre(t, '      vec3 piedra = mix(vec3(', '      vec3 blanco =', color);
  t = cambia(t, 'mix(.8, .25, roca)', 'mix(.8, .04, roca)'); // el camino no pinta de tierra la peña de abajo
  return entre(t, '      float dur = max(roca, nieve*.8);', '  });', `      float dur = max(roca, nieve*.8);\n      nm = normalize(mix(nm, fn, ${talla}));\n${bulto}\`,\n`);
};
const teleferico = (arriba) => [`ARRIBA = [39.2, 31.6]`, `ARRIBA = [${arriba}]`];
/** Un farol solo donde hay suelo: ni en el aire ni metido en la peña. */
// Cada farol es una semana (509): no puede haber menos que hoy. El del lado de la peña se para sobre el suelo en vez de quedar enterrado.
const enPie = ['y: q.p.y + q.k * 1.38 * l * 0.9, z,', 'y: Math.max(q.p.y + q.k * 1.38 * l * 0.9, altura(x, z) - 0.3), z,'];
const faroles = [['if (altura(x, z) > q.p.y - 0.75 &&', 'if (!q.que && altura(x, z) < q.p.y + 1.7 && altura(x, z) > q.p.y - 0.95 &&'], enPie];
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
const BASALTO = {
  donde: 'max(max(smoothstep(.34, .44, inc + (hn - .5)*.12), smoothstep(19., 25., P.y + (hn - .5)*15. + (hf - .5)*5.)), smoothstep(11.5, 9.5, abs(P.x - 28.4))*smoothstep(4., 8., P.z)*smoothstep(35., 32., P.z + hn*3.))*smoothstep(10., 14., P.y)',
  color: `      // Basalto: por fuera, coladas negras; el color es solo de adentro: capas de fuego viejo y, abajo, el reflejo del agua.
      vec2 qv = (P.xz - vec2(27., -6.))/vec2(21., 15.); float dentro = smoothstep(1.02, .97, length(qv))*smoothstep(24., 28., P.y);
      float ca = floor(fn.x*3.1)*7.3 + floor(fn.z*2.3)*3.1;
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
  talla: '0.',
  donde: 'step(length((P.xz - vec2(14., -4.))/vec2(P.x < 14. ? 56. : 36., 40.)), 1.085)*smoothstep(7., 9.5, P.y)',
  color: `      vec2 qv = (P.xz - vec2(14., -4.))/vec2(P.x < 14. ? 56. : 36., 40.); float q0 = clamp(length(qv), .0001, .9999), ee = mix(.72, .95, smoothstep(0., 1., clamp(-qv.x/q0, 0., 1.)));
      // En los cortes del camino la planta engaña: se promedia con lo que diría la altura, y la junta no sale en zigzag.
      float qh = sqrt(max(0., 1. - pow(clamp((P.y - 9.4)/42., 0., 1.), 1./ee))), qR = clamp(mix(q0, qh, .78*smoothstep(1.02, .96, q0)*smoothstep(.22, .40, q0)), .0001, .9999), qf = asin(qR)/1.5708; vec2 UV = qv/length(qv)*qf;
      const vec2 CT[19] = vec2[19](vec2(-0.619, 0.000), vec2(-0.310, 0.000), vec2(0.000, 0.000), vec2(0.310, 0.000), vec2(0.619, 0.000), vec2(-0.464, 0.267), vec2(-0.155, 0.267), vec2(0.155, 0.267), vec2(0.464, 0.267), vec2(-0.464, -0.267), vec2(-0.155, -0.267), vec2(0.155, -0.267), vec2(0.464, -0.267), vec2(-0.310, 0.533), vec2(0.000, 0.533), vec2(0.310, 0.533), vec2(-0.310, -0.533), vec2(0.000, -0.533), vec2(0.310, -0.533));
      float da = 9., db = 9., cual = 0.; vec2 dl = vec2(0.);
      for (int i = 0; i < 19; i++) { vec2 e = UV - CT[i]; float d = length(e); if (d < da) { db = da; da = d; cual = float(i); dl = e; } else if (d < db) db = d; }
      float gi = (atan(UV.y, UV.x)/3.14159)*13., gg = fract(gi), orla = smoothstep(.755, .765, qf), canto = mix(min(db - da, .76 - qf), min(qf - .76, min(gg, 1. - gg)*.22), orla);
      canto = mix(canto, .2, smoothstep(12.5, 10.5, length((P.xz - vec2(15., -3.))*vec2(.85, 1.15)))*smoothstep(33., 35., P.y)); cual = mix(cual, 20. + floor(gi), orla); float az1 = azar1(vec2(cual, 7.));
      float onda = canto + (ruido(UV*9.) - .5)*.010, k1 = smoothstep(.052, .057, onda), k2 = smoothstep(.098, .103, onda), k3 = smoothstep(.150, .155, onda);
      vec3 piedra = mix(vec3(.030,.165,.105), vec3(.050,.215,.115), az1);
      if (orla < .5) { piedra = mix(piedra, piedra*vec3(1.42,1.26,1.12), k1); piedra = mix(piedra, piedra*vec3(1.42,1.24,1.10), k2); piedra = mix(piedra, piedra*vec3(1.55,1.24,1.02), k3); }
      else { piedra = mix(piedra*1.15, vec3(.16,.36,.15), smoothstep(.040, .046, onda)); piedra = mix(piedra, vec3(.24,.45,.17), smoothstep(.075, .081, onda)); piedra = mix(piedra, vec3(.62,.62,.30), smoothstep(1.012, 1.02, length(qv))); piedra = mix(piedra, vec3(.07,.20,.12), muro*smoothstep(1.02, 1.03, length(qv))*step(fract(P.y*.5), .5)*.0); }
      piedra *= .93 + .14*ruido(UV*34.);
      piedra = mix(vec3(.52,.60,.27), piedra, smoothstep(.022, .027, canto)); piedra = mix(vec3(.010,.060,.042), piedra, smoothstep(.011, .015, canto));
      // El musgo: en lo plano y en las juntas, por manchas.
      float mus = smoothstep(.86, .94, nm.y + (hn - .5)*.40 + (hf - .5)*.10)*smoothstep(30., 40., P.y + (hn - .5)*14.);
      roca *= 1. - mus;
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
const DE_HOY = { cama: '#e9ddc8', piedra: { nieve: 33, losa: ['#e2d6c2', '#cfc3b2', '#efe5d3', '#c2b8ab'], grada: ['#efe5d3', '#cfc3b2'], borde: ['#7f929c', '#9aa9ae', '#6d818d'], muro: ['#b9bdb8', '#a3abab', '#c9c9c0', '#929ea2'] } };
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
      empiedra(DE_HOY), (t) => `${t}\n${lee('camino-comun')}\n${lee('hoy-piezas')}`,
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
    'suelo.js': [roca(CARAS), (t) => cambia(t, '      float claro = max(', `      // El aire: hacia arriba, lo de siempre se ve un poco más lejos y más claro.
      c = mix(c, mix(vec3(.62,.80,.90), vec3(.16,.24,.42), uNoche), smoothstep(16., 40., P.y)*smoothstep(54., 46., P.y)*(1. - nieve)*.15);
      float claro = max(`),
      (t) => cambia(t, 'float sen = max(vZona.y, 0.)*(1. - nieve);', 'float sen = max(vZona.y, 0.)*(1. - nieve)*smoothstep(27., 19., P.y);'),
      (t) => cambia(t, 'mix(vec3(.24,.23,.17), vec3(.42,.39,.29), g2.y)*(.8 + .4*hf)', 'mix(mix(vec3(.24,.23,.17), vec3(.42,.39,.29), g2.y), mix(vec3(.10,.17,.23), vec3(.20,.29,.35), g2.y), smoothstep(20., 27., P.y))*(.8 + .4*hf)')],
    'faroles.js': [enPie],
  };
  V['m-piedra'] = con('piedra', {
    'terreno.js': [terreno('piedra')],
    'camino.js': [(t) => cambia(t, "from './util.js';\nimport { UA }", "from './util.js';\nimport { ruido } from './util.js';\nimport { UA }"), piezas('piedra-piezas', { cama: '#e6d2b2', piedra: { losa: ['#dcc8a8', '#cdb795', '#e8d8bb', '#bfa888'], grada: ['#e8d8bb', '#cdb795'], borde: ['#5a525c', '#665a60', '#4a4550'], muro: ['#8d7f80', '#7a6e73', '#9c8d8b', '#6b6068'], muroHasta: 38 } }, (q) => q.replace('/*POZAS*/', () => lee('piedra').match(/const POZAS = (\[\[.*?\]\]);/)[1]))],
    ...COMUN,
    'suelo.js': [roca(BASALTO)],
    'teleferico.js': [teleferico([70, 26])],
    'faroles.js': faroles,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('arco')],
  });
  V['m-tortuga'] = con('costa', {
    'terreno.js': [terreno('tortuga')],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { pendiente } from './terreno.js';\nimport { pielYLinea } from './osos.js';"), piezas('tortuga-piezas', { cama: '#f3e2c2', piedra: { losa: ['#ecdcbd', '#dcc8a4', '#f5e8cf', '#cfba96'], grada: ['#f5e8cf', '#dcc8a4'], borde: ['#a99b80', '#bfb193', '#8f866f'], muro: ['#e4d3b0', '#d2bf9a', '#f0e2c6', '#c2ae8a'] } })],
    ...COMUN,
    'suelo.js': [roca(CONCHA)],
    'teleferico.js': [teleferico([31, 37])],
    'faroles.js': faroles,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('molino')],
  });
  V['m-pinar'] = con('pinar', {
    'terreno.js': [terreno('pinar')],
    'camino.js': [(t) => cambia(t, "from './terreno.js';", "from './terreno.js';\nimport { filos } from './terreno.js';"), piezas('pinar-piezas', { cama: '#f3e4cc', piedra: { losa: ['#e9d9c0', '#d9c6ab', '#f3e6d0', '#cdb99f'], grada: ['#f3e6d0', '#d9c6ab'], borde: ['#9b8c86', '#b3a398', '#857873'], muro: ['#b9a698', '#a59286', '#c8b6a5', '#94827a'] }, bandera: [-2.5, -1.6, 9.6] })],
    ...COMUN,
    'suelo.js': [roca(GRANITO), (t) => cambia(t, 'nieve = 47', 'nieve = 99')],
    'teleferico.js': [teleferico([62, 25])],
    'faroles.js': faroles,
    'lejania.js': conNubes,
    'pueblo.js': [sinHito('pino')],
  });
  // Los contornos: un recorte plano de cada idea, con el valle de fondo.
  const CLARA = { cama: '#f3e4cc', piedra: { losa: ['#e9d9c0', '#d9c6ab', '#f3e6d0', '#cdb99f'], grada: ['#f3e6d0', '#d9c6ab'], borde: ['#9b8c86', '#b3a398', '#857873'], muro: ['#efdfc6', '#dccbb0', '#f6ead4', '#cfbda2'] } };
  for (const [n, { valle, bahia, d }] of Object.entries(CONTORNOS)) V[`c-${n}`] = con(valle, {
    'terreno.js': [terreno('contorno', (q) => q.replace('/*BAHIA*/false', String(!!bahia)))],
    'camino.js': [(t) => `import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';\n${piezas('contorno-piezas', CLARA, (q) => q.replace('/*DIBUJO*/', () => d.replace(/\n\s*/g, '')))(t)}`],
    'teleferico.js': [(t) => cambia(t, 'export function teleferico() {\n  const G = new T.Group()', 'export function teleferico() {\n  const G = new T.Group(); G.visible = false; const nada = 0')],
    'faroles.js': faroles,
    'pueblo.js': [sinHito({ pinar: 'pino', piedra: 'arco', costa: 'molino', nieve: 'cristales' }[valle])],
  });
};
