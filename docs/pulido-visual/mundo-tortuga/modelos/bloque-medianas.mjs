// Las fiestas medianas de la tortuga (modelos/medianas-*.js): boda, cumpleaños, Cruz de Mayo, Flores y Palmas, circo, cine, fogata y piscuchas, con lo que hay en la playa.
// Solo cambia de qué están hechas las cosas: fechas, horas, guiones, sitios y medidas son los de la app. El mercado del sábado ya lo cambió el bloque del día; aquí se le añaden toldos para la lámina.
export default ({ mas, quita, entre, pares }) => {
  const saca = (...l) => (t) => l.reduce((q, de) => quita(q, de), t);
  mas({
    'enseres.js': [(t) => `import { MANO as DE_MEDIANA, SALE as MEDIANA } from './medianas-mas.js';\n${t}\nObject.assign(EN_MANO, { med: (cual, ...con) => MEDIANA[cual](...con), enMed: (cual, ...con) => DE_MEDIANA[cual](...con) });\n`],
    'enseres-ano.js': [(t) => `import { arcoDeBoda, cruzDePalo, pastelDeTortuga, pinataDeConcha } from './medianas-piezas.js';\nimport { rayaDePapel } from './medianas-mas.js';\n${saca('export function arco(', 'export function cruzDeMayo(', 'export function pastel(', 'export function pinata(', 'export function piscucha(')(t)}\nexport const arco = () => arcoDeBoda(), cruzDeMayo = () => cruzDePalo(), pastel = () => pastelDeTortuga(), pinata = () => pinataDeConcha(), piscucha = (a = ROJO, b = ORO) => rayaDePapel(a, b);\n`],
    'palmas.js': [(t) => `import { arcoDePalma, palmaEnsartada } from './medianas-piezas.js';\n${saca('function palma(i) {', 'function arcoDeFlores() {')(t)}\nconst palma = (i) => palmaEnsartada(i), arcoDeFlores = () => arcoDePalma();\n`],
    'circo.js': [
      (t) => `import { armazonDeVela, aro as aroDeCirco, barril, boyaGigante, tablaCirco, velasDeCarpa } from './medianas-mas.js';\n${saca('function lona() {', 'function armazon() {', 'function rotulo() {')(t)}\nfunction lona() { return velasDeCarpa({ R, alero: ALERO, punta: PUNTA }); }\nfunction armazon() { const G = armazonDeVela({ mastil: MASTIL, R, alero: ALERO, P: [PISTA[0] - LONA[0], PISTA[1] - LONA[1]], RP, yp: YP - YL, suelo: (x, z) => altura(LONA[0] + x, LONA[1] + z) - YL }); G.position.set(LONA[0], YL, LONA[1]); return G; }\nfunction rotulo() { const o = tablaCirco(); o.position.set(0, ALERO + 0.72, R - 0.34); o.rotation.x = -0.28; return o; }\n`,
      pares([['const pelotona = () => enCapa(', 'const pelotona = () => boyaGigante(RB), pelotonaDeAntes = () => enCapa('], ['const aro = () => enCapa(', 'const aro = () => aroDeCirco(RA), aroDeAntes = () => enCapa('], ['const tarima = () => enGrupo(', 'const tarima = () => barril(), tarimaDeAntes = () => enGrupo(']]),
    ],
    'cine.js': [
      (t) => entre(t, '  for (const k of [-1, 1]) {\n    m.cil(0.09, 0.11, alto + 0.12', '  dib.position.y = ABAJO;', '  void [X, alto]; velaDeCine(m);\n'),
      (t) => entre(t, '  for (const a of [PI / 2, PI * 1.17, PI * 1.83]) m.tubo(', '  G.add(arma(m));\n  const carrete', '  void [ROJO, NEGRO]; cuerpoDeLinterna(m);\n'),
      pares([[' : sombras());', ' : sombrasDelMar());']]),
      (t) => `import { cuerpoDeLinterna, sombrasDelMar, velaDeCine } from './medianas-mas.js';\n${t}`,
    ],
    // El concurso de octubre: las diez piscuchas llevan la misma forma de raya. La cola, los hilos y el vuelo son los de la app.
    'concurso.js': [(t) => `import { rayaDelConcurso } from './medianas-mas.js';\n${entre(entre(t, '  for (let i = 0; i < 4; i++) {\n    const [x0, y0] = P[i]', '  for (const y of [0.95, -0.7])', '  rayaDelConcurso(m, [MAD, A, B]);\n'), ', R = 1.05, P = [[0, 1.3]', ', [MAD, A, B]', '')}`],
    'fogata.js': [(t) => `import { hogueraDeMar, lenaDeMar, troncosDeFogata } from './medianas-mas.js';\n${saca('function hoguera() {', 'function troncos(donde) {', 'function lena() {')(t)}\nconst hoguera = () => { const G = hogueraDeMar(); G.add(pavesas()); return enCapa(G); }, troncos = (l) => troncosDeFogata(l, suelo), lena = () => lenaDeMar();\n`],
  });
};
