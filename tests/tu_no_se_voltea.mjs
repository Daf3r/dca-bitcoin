// (659) «Tú» recorre el camino entero sin voltearse de golpe, en los dos mapas: al llegar a mirar justo hacia atrás, pasaba de un hombro al otro en un paso, y en algunas esquinas
// giraba entero en un palmo. Tampoco el perro que lo acompaña. Parado, siempre mira al frente. Sin navegador; necesita npm ci --prefix valle3d.
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { build } = await import('../valle3d/mundos.mjs'), { PI, abs, max, round, sin } = Math;
const vuelta = (/** @type {number} */ a) => a - 2 * PI * round(a / (2 * PI)), TOPE = 65, PASO = 0.05;
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
for (const [mundo, nombre] of [['', 'el valle'], ['reino', 'el reino']]) {
  process.env.MUNDO = mundo;
  const { outputFiles } = await build({
    stdin: { contents: "export { vida } from './vida.js'; export { companero } from './companero.js'; export { enCamino, enLargo, largos, PARADAS } from './terreno.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname },
    write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error',
  });
  const { vida, companero, enCamino, enLargo, largos, PARADAS } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
  const g = vida(), yo = g.todos.find((/** @type {any} */ s) => s.quien === 'tu'), L = largos.at(-1), n = Math.floor(L / PASO);
  /** Lo que más gira en un metro al ir de un lado a otro, y en qué sitios pasa del tope. */
  const recorre = (/** @type {(s: number, i: number) => number} */ mira, /** @type {number[]} */ camino) => {
    let peor = 0, antes = mira(camino[0], 0), sitio = -99;
    /** @type {string[]} */ const saltan = [];
    camino.slice(1).forEach((s, i) => {
      const y = mira(s, i + 1), giro = (abs(vuelta(y - antes)) * 180) / PI / PASO;
      if (giro > TOPE && abs(s - sitio) > 2) { sitio = s; saltan.push(`${s.toFixed(1)} m`); }
      peor = max(peor, giro); antes = y;
    });
    return { peor, saltan };
  };
  const sube = Array.from({ length: n }, (_, i) => i * PASO), baja = [...sube].reverse(), dice = (/** @type {{ peor: number, saltan: string[] }} */ r) => `${r.peor.toFixed(0)}° por metro (hasta ${TOPE})${r.saltan.length ? `; de golpe en ${r.saltan.length} sitios: ${r.saltan.join(', ')}` : ''}`;
  const de = (/** @type {number} */ s, anda = 1, atras = false) => { const q = enLargo(s); g.ponTu(q, anda, atras); return yo.obj.rotation.y; };
  const va = recorre((s) => de(s), sube), viene = recorre((s) => de(s, 1, true), baja);
  cumple(va.peor <= TOPE, `en ${nombre}, «Tú» sube girando ${dice(va)}`);
  cumple(viene.peor <= TOPE, `en ${nombre}, «Tú» baja girando ${dice(viene)}`);
  // Parado mira al frente: en la plaza, en los campamentos y en cualquier saldo.
  const quieto = [...PARADAS.map((/** @type {number} */ s) => de(s, 0)), ...Array.from({ length: 200 }, (_, i) => de(enCamino(i / 199).s, 0))];
  cumple(quieto.every((y) => abs(vuelta(y)) < 0.35), `en ${nombre}, parado mira siempre al frente (${((max(...quieto.map((y) => abs(vuelta(y)))) * 180) / PI).toFixed(0)}° como mucho)`);
  // Y al arrancar o pararse a media vuelta tampoco cambia de hombro.
  let brusco = 0;
  for (let s0 = 4; s0 < L - 6; s0 += 1.7) { de(s0, 0); let antes = yo.obj.rotation.y; for (let u = 0; u <= 5; u += PASO) { const y = de(s0 + u, sin((PI * u) / 5) ** 0.5); brusco = max(brusco, u > 0.4 && u < 4.6 ? abs(vuelta(y - antes)) : 0); antes = y; } }
  cumple(brusco < 0.25, `en ${nombre}, un trecho corto desde cualquier sitio no lo voltea de golpe (${((brusco * 180) / PI).toFixed(0)}° por palmo)`);
  // El perro va detrás, a su paso, y se sienta cuando «Tú» se para.
  const c = companero(yo), V = 5, DT = PASO / V;
  c.pon('perro');
  let gira = 0, antes = 0, t = 0;
  for (let s = 6; s < L; s += PASO) {
    de(s);
    t += DT;
    c.mueve(t, DT, { s, h: 10 });
    const y = c.grupo.children.find((/** @type {any} */ o) => o.visible && !o.isInstancedMesh).rotation.y;
    if (s > 9) gira = max(gira, (abs(vuelta(y - antes)) * 180) / PI / PASO);
    antes = y;
  }
  cumple(gira <= TOPE, `en ${nombre}, el perro lo sigue girando ${gira.toFixed(0)}° por metro (hasta ${TOPE})`);
}
if (mal) process.exit(1);
console.log('OK');
