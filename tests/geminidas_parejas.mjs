// (669) La noche de las Gemínidas los tres osos bajan de la cumbre a la manta y vuelven a subir. En cada mapa el camino mide distinto, y con el mismo tiempo para todos en el reino iban a más de
// un metro por cuadro y daban un tirón al pisar el sendero. Ande «Tú» por donde ande, van parejos y no se rozan. Sin navegador; necesita npm ci --prefix valle3d.
const nada = new Proxy(() => nada, { get: (_o, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'width' ? 10 : k === 'data' ? new Uint8ClampedArray(4) : nada), set: () => true });
/** @type {any} */ (globalThis).document = { createElement: () => ({ width: 1, height: 1, getContext: () => nada, style: {} }), hidden: false, fonts: { status: 'loaded' } };
const { build } = await import('../valle3d/mundos.mjs'), { abs, max, min } = Math, CUADRO = 1 / 60;
/** Metros por cuadro, y cuánto puede cambiar esa velocidad de un cuadro al siguiente. */
const TOPE = 0.95, TIRON = 0.2;
let mal = 0;
const cumple = (/** @type {boolean} */ si, /** @type {string} */ que) => { console.log(`${si ? '✓' : '✗'} ${que}`); if (!si) mal++; };
for (const [mundo, nombre] of [['', 'el valle'], ['reino', 'el reino'], ['remiendo', 'el mundo remendado']]) {
  process.env.MUNDO = mundo;
  const { outputFiles } = await build({
    stdin: { contents: "export { vida } from './vida.js'; export { mirador } from './geminidas.js'; export { enCamino } from './terreno.js';", resolveDir: new URL('../valle3d/fuente', import.meta.url).pathname },
    write: false, bundle: true, format: 'esm', platform: 'browser', logLevel: 'error',
  });
  const { vida, mirador, enCamino } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString('base64')}`);
  let rapido = 0, tiron = 0, cerca = 999, baja = 0, sube = 0;
  for (const saldo of [0, 0.3, 0.6, 1]) {
    const g = vida(), c = mirador(g), tres = ['camisita', 'guia', 'chiquitin'].map((q) => g.todos.find((/** @type {any} */ s) => s.quien === q)), yo = enCamino(saldo).s, van = [0, 0, 0];
    let antes = tres.map((s) => s.obj.position.clone());
    for (let n = 0; n < 160 / CUADRO; n++) {
      const u = n * CUADRO, si = u > 1 && u < 80;
      c.mueve(100 + u, CUADRO, si, { s: 100 + u, yo, alto: false, deUna: false });
      tres.forEach((s, i) => {
        const p = s.obj.position, d = p.distanceTo(antes[i]);
        rapido = max(rapido, d); tiron = max(tiron, abs(d - van[i])); van[i] = d;
        if (d > 0.002) { if (si) baja = max(baja, u - 1); else sube = max(sube, u - 80); }
        for (const o of tres.slice(0, i)) cerca = min(cerca, p.distanceTo(o.obj.position) / ((s.obj.scale.x + o.obj.scale.x) / 2)); // en unidades de su cuerpo, que mide 100
      });
      antes = tres.map((s) => s.obj.position.clone());
    }
  }
  cumple(rapido < TOPE, `en ${nombre} van a ${rapido.toFixed(2)} m por cuadro como mucho (hasta ${TOPE})`);
  cumple(tiron < TIRON, `en ${nombre} no dan tirones (${tiron.toFixed(2)}, hasta ${TIRON})`);
  cumple(cerca > 50, `en ${nombre} ninguno se mete en otro (${cerca.toFixed(0)}, desde 50)`);
  cumple(baja < 40 && sube < 60, `en ${nombre} tardan ${baja.toFixed(0)} s en bajar y ${sube.toFixed(0)} en subir`);
}
process.exit(mal ? 1 : 0);
