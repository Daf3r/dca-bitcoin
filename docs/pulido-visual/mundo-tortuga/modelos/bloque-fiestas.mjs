// Las fiestas de la tortuga (modelos/fiestas-*.js). Se cosen a la app con parches cortos: qué toca lo dice la fecha; los guiones, las horas y los sitios de la app no cambian.
export default ({ mas, quita, entre, cambia, pares }) => {
  mas({
    'materiales.js': [pares([
      ['  uTu: { value: 0 },', '  uFiA: { value: new T.Color("#ffb02e") }, uFiK: { value: new T.Vector3() }, // las fiestas: el color del arrecife encendido y hasta dónde va (x, de 0 a 1; y, cuánta luz)\n  uTu: { value: 0 },'],
      ['varying vec3 vMundo; uniform vec4 uLamp[29];\\n', 'varying vec3 vMundo; uniform vec4 uLamp[29]; uniform vec3 uFiA, uFiK;\\n'],
    ])],
    // El arrecife se enciende por dentro, franja por franja, de abajo hacia arriba. Solo en la meta.
    'suelo.js': [(t) => t.replaceAll('smoothstep(uTu + 1., uTu - 1.5, vSendero)*uFaroles*.42*(.35 + diffuseColor.rgb*1.6);`', `smoothstep(uTu + 1., uTu - 1.5, vSendero)*uFaroles*.42*(.35 + diffuseColor.rgb*1.6);
      if (uFiK.y > .001) { float fy = vMundo.y - 31.6, fb = fract(fy/3.9), fh = fy/27., fe = step(length((vMundo.xz - vec2(3., -8.))/vec2(43., 40.)), 1.)*smoothstep(-.6, .4, fy)*smoothstep(fh, fh + .02, uFiK.x)*(1. - smoothstep(.55, .9, vZona.w)), ff = exp(-pow((fh - uFiK.x + .03)*16., 2.))*step(uFiK.x, .995);
        float lu = dot(diffuseColor.rgb, vec3(.33)); vec3 fo = uFiA*(.62 + 1.25*lu)*mix(.66, 1.2, smoothstep(.0, .8, fb)) + vec3(1.,.92,.66)*smoothstep(.74, .86, fb)*smoothstep(1., .93, fb)*.55; outgoingLight = mix(outgoingLight, fo + vec3(1.,.86,.5)*ff*.5, fe*uFiK.y*mix(.78, .93, uNoche)); }\``)],
    // Dónde está cada placa y la orilla del caparazón: lo dice quien las hace.
    'camino.js': [pares([
      ['alDerecho(g[0], V(0.01, 0, 0).N); m.pon(...g);\n}\nfunction carey(m) {', 'alDerecho(g[0], V(0.01, 0, 0).N); m.pon(...g); PLACAS_T.push({ V, M, F, alto, c: V(0.01, alto, 0) });\n}\nexport const PLACAS_T = [], ALA_T = []; // para las fiestas: cada placa y la orilla de los pétalos\nfunction carey(m) {\n  PLACAS_T.length = ALA_T.length = 0;'],
      ['if (t === 5) C.multiplyScalar(0.45);', 'if (l === 4) ALA_T.push({ x, y, z, a: a % 360 > 220 ? (a % 360) - 360 : a % 360 }); if (t === 5) C.multiplyScalar(0.45);'],
    ])],
    'enseres.js': [(t) => `import { DE_FIESTA } from './fiestas-mano.js';\n${t}\nObject.assign(EN_MANO, DE_FIESTA);\n`],
    // La alfombra de los dos días de silencio: misma medida, mismo sitio, de arena teñida.
    'enseres-ano.js': [(t) => `import { alfombraDeArena } from './fiestas-santa.js';\nimport { floresEnConcha, velitasEnConcha } from './fiestas-comun.js';\nexport { voladores } from './fiestas-meta.js';\n${quita(quita(quita(quita(t, 'export function voladores('), 'export function alfombra('), 'export function velitas('), 'export function flores(')}\nexport const alfombra = (L, A) => alfombraDeArena(L, A), flores = (l) => floresEnConcha(l), velitas = (l) => velitasEnConcha(l);\n`],
    // Con el bloque del día, los dos días de silencio los guardan tres de los diez, quietos; aquí se les devuelve la alfombra y las flores de la app, y se paran en su orilla y no encima.
    'guiones.js': [(t) => t.replace("  ...TURNO_FIJO,\n", "  ...TURNO_FIJO, 'ss-silencio': 'silencio',\n")],
    'momentos.js': [(t) => t.replace(/(delDia\(\{[^\n]*nombres \}\);)/, "$1\n  { const tres = GUION['dia-callado'], santo = GUION.silencio; GUION.silencio = () => { const g = tres(), z = [-38.4, -33.4, -28.4]; return { ...g, estan: Object.fromEntries(Object.entries(g.estan).map(([q, [, , ...l]], i) => [q, [z[i], 101.2, ...l]])), saca: santo().saca }; }; }")],
    // El árbol peinado de la plaza le quedaba delante al de Navidad: mientras dura la época, no está.
    'vegetacion.js': [["  G.userData.despeja = despejador(G); // (631)", "  G.userData.despeja = despejador(G); // (631)\n  G.userData.guardaArbol = (si) => { arbol.visible = !si; };"]],
    'montar.js': [pares([
      ["import { ARBOL, cohetes, NACE, navidad } from './navidad.js';", "import { ARBOL, cohetes, NACE, navidad } from './navidad.js';\nimport { fiestasDeLaTortuga } from './fiestas-todas.js';"],
      ['  const fiesta = { value: 0 }, ancho', '  const fie = fiestasDeLaTortuga(); e.add(fie);\n  const fiesta = { value: 0 }, ancho'],
      ['    far.pon(Boolean(dia.navidad));', '    far.pon(Boolean(dia.navidad));\n    fie.pon(dia); veg.userData.guardaArbol(Boolean(dia.navidad));'],
      ['    nev.mueve(reloj, frio.nevada, frio.nieva, ', '    fie.mueve(reloj, op.doce ? op.doce() : (dia.doce ?? (dia.turno === "f31-doce" ? 45 : -600)) + reloj);\n    nev.mueve(reloj, frio.nevada, frio.nieva, '],
    ])],
    'navidad.js': [
      (t) => `import { arbolDeRed, nacimientoDeConcha, pascuaDeMar } from './fiestas-navidad.js';\n${t}\nexport { carita as figuraCarita };\n`,
      (t) => quita(quita(t, 'function nacimiento(m, v, ve,'), 'function pascua(m, x, y, z,'),
      pares([
        ['g = mergeVertices(new T.IcosahedronGeometry(1, 1).deleteAttribute(\'uv\'))', 'g = mergeVertices(new T.IcosahedronGeometry(1, 0).deleteAttribute(\'uv\').deleteAttribute(\'normal\')); g.setAttribute(\'normal\', g.attributes.position)'], // cada bombilla, de veinte caras y no de ochenta: mide seis puntos en la portada
        ['  arbol(m, ve, lu, ARBOL, 9.4);', '  arbolDeRed(m, ve, lu, ARBOL, 9.4);'],
        ['  nacimiento(m, v, ve, NACE[0]', '  nacimientoDeConcha(m, v, ve, NACE[0]'], [') pascua(m, x, PISO, z, k,', ') pascuaDeMar(m, x, PISO, z, k,'],
      ])],
  });
  void [entre, cambia];
};
