// (636) El pueblo que crece, dentro de la app: el pueblo que toca hoy está en la portada, un día viejo enseña el de ese día, y quien no debe saber por dónde va el
// saldo (el Modo ambiental, las visitas, la ventanita) ve el de siempre. Aquí no se pinta: se mira qué recibió el valle. Las cuentas están en tests/pueblo_crece.mjs.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';

const sinPintar = () => { const gl = WebGL2RenderingContext.prototype; for (const k of Object.getOwnPropertyNames(gl)) if (/^draw(Elements|Arrays)/.test(k)) gl[k] = () => {}; };
const srv = await servidor('largo'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
/** Abre la app un día, con el valle en 3D, y deja a mano lo que se le pide al valle: `pide` guarda el pueblo de cada día que se le pone. */
async function abre(dia, op = {}) {
  const x = await pagina(b, srv.url, { width: 1000, height: 640, hoy: dia, dia, hora: '16.2', config: { tresd: '3d', ...op.config }, ...op });
  x.p.setDefaultTimeout(90_000);
  await x.p.addInitScript(sinPintar);
  await x.p.route('**/valle-3d.js*', async (r) => {
    const q = await r.fetch(), cuerpo = await q.text(), sale = cuerpo.match(/([\w$]+) as montar\}/);
    assert.ok(sale, 'el valle ya no exporta `montar`');
    const espia = `const __montar=async(...a)=>{const v=await ${sale[1]}(...a);window.valles=[...(window.valles||[]),v];window.pide=[a[1]?.dia?.pueblo??null];for(const k of ['ponDia','postal','fotoDelDia']){const f=v[k];v[k]=(...l)=>{const d=k==='ponDia'?l[0]:l[1].dia;if('pueblo' in d)window.pide.push(d.pueblo??null);return f(...l);};}return v;};`;
    await r.fulfill({ response: q, body: `${cuerpo.replace(sale[0], '__montar as montar}')}\n${espia}` });
  });
  return x;
}
const listo = (p) => p.waitForFunction(() => window.valles?.length && document.documentElement.hasAttribute('data-tresd'), null, { polling: 100 });
const ultimo = (p) => p.evaluate(() => window.pide.at(-1));
const hay = (p) => p.evaluate(() => window.valles.at(-1).hayCalle);

const casos = {
  /** El día antes de que empiece a crecer no hay nada; desde ese día, uno por semana. */
  async portada() {
    for (const [dia, n] of [['2026-12-20', null], ['2027-01-20', 4]]) {
      const { p, abrir, cerrar } = await abre(dia);
      await abrir('/?valle=3d');
      await listo(p);
      const q = await ultimo(p);
      assert.equal(q?.n ?? null, n, `${dia}: ${JSON.stringify(q)}`);
      assert.equal(await hay(p), n !== null);
      // (637) El Diario lo dice en un renglón, sin una cifra.
      const linea = p.locator('#dia-pueblo'), noticia = (await linea.isVisible()) ? await linea.innerText() : '';
      if (n) assert.match(noticia, /^Pueblo\. Llegó la heladera y abrió la heladería\. Después viene la floristería: [^\d]+\.$/); else assert.equal(noticia, '');
      if (n) {
        assert.ok(q.arbol > 5, 'el árbol se plantó en el primer aniversario de la primera compra');
        assert.equal(await p.evaluate(() => window.valles.at(-1).cabezaDe('La costurera') !== undefined), true, 'quien ya llegó anda por ahí y se puede tocar');
        assert.equal(await p.evaluate(() => window.valles.at(-1).cabezaDe('La bombera') === undefined), true, 'quien no ha llegado, no');
      }
      // (637) «Ir a la calle nueva» es un paseo del cartel de la plaza, solo cuando hay calle.
      await p.evaluate(() => /** @type {any} */ (document.querySelector('#m-pueblo')).click());
      const boton = p.locator('.rv-cartel button', { hasText: 'Ir a la calle nueva' });
      await p.locator('.rv-cartel button', { hasText: 'Seguir al gato' }).waitFor();
      assert.equal(await boton.count(), n ? 1 : 0);
      if (n) {
        await boton.click();
        await p.locator('.rv-cartel button', { hasText: 'Volver a la plaza' }).click();
        await boton.waitFor();
        // En el teléfono, los botones van en una fila que se desliza, con su nombre corto: diga lo que diga la plaza, el cartel no pasa de un tercio del alto.
        for (const [width, height] of [[320, 568], [360, 640], [390, 844]]) {
          await p.setViewportSize({ width, height });
          const { peor, chicos, nombres } = await p.evaluate(async () => {
            // Se mide ya asentado: mientras entra, un botón de 48 px puede leerse como 47,99999.
            await Promise.allSettled(document.querySelector('.rv-cartel > div').getAnimations().map((x) => x.finished));
            const { MOMENTOS } = await import('/dia-3d.js'), c = document.querySelector('.rv-cartel > div'), [h, l] = c.querySelectorAll('h2, p'), era = [h.textContent, l.textContent], ellos = c.querySelector('.rv-ellos');
            let peor = [0, ''];
            for (const [k, [t, q]] of Object.entries(MOMENTOS)) { h.textContent = t; l.textContent = q; ellos?.classList.toggle('rv-largo', q.length + (ellos.textContent ?? '').length > 100); const a = c.getBoundingClientRect().height / innerHeight; if (a > peor[0]) peor = [a, k]; }
            [h.textContent, l.textContent] = era;
            const b = /** @type {HTMLElement[]} */ ([...c.querySelectorAll('button')]);
            return { peor, chicos: b.filter((x) => { const r = x.getBoundingClientRect(); return r.width < 48 || r.height < 48; }).length, nombres: b.map((x) => `${x.innerText} · ${x.getAttribute('aria-label')}`) };
          });
          assert.ok(peor[0] <= 1 / 3, `${width}×${height}: ${peor}`);
          assert.equal(chicos, 0);
          assert.ok(nombres.includes('Calle nueva · Ir a la calle nueva'), nombres.join());
          await p.locator('.rv-cartel button', { hasText: 'Entrar a las casas' }).focus();
          assert.ok(await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(), f = document.querySelector('.rv-tira').getBoundingClientRect(); return r.left >= f.left && r.right <= f.right; }), 'el que tiene el foco se ve entero');
        }
      }
      await cerrar();
    }
  },
  /** «El mismo lugar»: la foto de un día viejo lleva el pueblo de ese día. */
  async antes() {
    const { p, abrir, cerrar } = await abre('2027-03-20', { config: { tresd: '3d', pestana: 'historia' } });
    await abrir('/?valle=3d');
    await p.waitForFunction(() => !document.getElementById('dh-lugar').hidden);
    await p.click('#dh-lugar-ver');
    await p.waitForFunction(() => document.querySelector('#d-antes[data-lista]:not([data-llega])'), null, { polling: 100 });
    const hoy = (await p.evaluate(() => window.pide)).findLast(Boolean).n;
    for (const [f, n] of [['2026-11-02', null], ['2027-01-13', 3]]) {
      await p.evaluate(() => { window.pide = []; });
      await p.fill('.ay-fecha', f);
      await p.dispatchEvent('.ay-fecha', 'change');
      await p.waitForFunction(() => window.pide.length, null, { polling: 60 });
      assert.equal((await p.evaluate(() => window.pide[0]))?.n ?? null, n, f);
    }
    assert.ok(hoy > 3, `hoy ya son más: ${hoy}`);
    await cerrar();
  },
  /** El Modo ambiental no conoce el libro: ahí, el pueblo de siempre. */
  async ambiente() {
    const { p, cerrar } = await abre('2027-03-20');
    await p.goto(`${srv.url}/ambiente?valle=3d`).catch(() => {});
    await p.waitForFunction(() => window.valles?.length, null, { polling: 100 });
    assert.deepEqual(await p.evaluate(() => [window.pide.filter(Boolean).length, window.valles.at(-1).hayCalle]), [0, false]);
    await cerrar();
  },
};
try { await Promise.all(Object.entries(casos).filter(([k]) => !process.env.PARTE || process.env.PARTE === k).map(async ([k, f]) => { await f(); console.log(`636 · ${k}: bien`); })); } finally { await b.close(); srv.parar(); }
