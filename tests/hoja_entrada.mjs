// 506 · La hoja de la entrada (/entrada.css) sale sola de styles.css: la página se ve exactamente igual que con la hoja entera, y pesa una sexta parte.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { servidor } from './segunda_base.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), s = await servidor('vacio');
const CASOS = [
  [390, 844, { hora: '10', tema: 'claro' }], [390, 664, { hora: '20', tema: 'oscuro', letra: 'muy-grande' }], [320, 640, { hora: '17.8', tema: 'claro', contraste: 'alto' }],
  [768, 1024, { hora: '5.5', tema: 'oscuro' }], [844, 390, { hora: '10', tema: 'claro', efectos: 'esenciales' }], [1024, 768, { hora: '23', tema: 'oscuro' }],
  [1440, 900, { hora: '17.8', tema: 'claro', letra: 'grande' }], [1920, 1080, { hora: '10', tema: 'claro' }], [2560, 1440, { hora: '20', tema: 'oscuro', efectos: 'ninguno', contraste: 'alto' }],
];
/** Todo lo que el navegador calcula de cada pieza de la página, con sus ::before y ::after. */
const mide = () => {
  const salida = {};
  document.querySelectorAll('.login-caja').forEach((f) => { f.hidden = false; });
  document.getElementById('l-aviso').hidden = false;
  for (const a of document.getAnimations()) { a.pause(); a.currentTime = 0; }
  [...document.querySelectorAll('html, body, body *')].forEach((e, i) => {
    for (const pieza of ['', '::before', '::after', '::placeholder']) {
      const c = getComputedStyle(e, pieza || undefined), id = `${i} ${e.localName}#${e.id}.${e.getAttribute('class') ?? ''}${pieza}`;
      if (pieza && pieza !== '::placeholder' && c.content === 'none') continue;
      // Las variables que la entrada no usa pueden faltar; lo que se pinta, no.
      for (const k of c) if (!k.startsWith('--')) salida[`${id} ${k}`] = c.getPropertyValue(k);
    }
  });
  return salida;
};
try {
  await Promise.all(CASOS.map(async ([width, height, prefs]) => {
    const c = await b.newContext({ viewport: { width, height }, isMobile: width < 900, hasTouch: width < 900 }), p = await c.newPage();
    await p.addInitScript((q) => { for (const [k, v] of Object.entries(q)) localStorage.setItem(`libro.${k}`, v); }, prefs);
    await p.goto(`${s.url}/login`);
    await p.evaluate(() => document.fonts.ready);
    // Con el portón ya puesto y sus láminas listas (con «ninguno» no hay).
    await p.locator('#l-usuario').focus();
    if (prefs.efectos !== 'ninguno') await p.waitForSelector('.pt', { state: 'attached' });
    await p.evaluate(() => document.activeElement.blur());
    for (const foco of ['', '#l-clave']) {
      if (foco) await p.focus(foco);
      const suya = await p.evaluate(mide);
      await p.evaluate(() => new Promise((listo) => {
        const l = document.querySelector('link[rel="stylesheet"][href*="entrada.css"]'), otra = l.cloneNode();
        otra.href = l.href.replace('entrada.css', 'styles.css');
        otra.onload = () => { l.disabled = true; listo(); };
        l.after(otra);
      }));
      const entera = await p.evaluate(mide), otras = Object.keys(entera).filter((k) => entera[k] !== suya[k]);
      assert.ok(Object.keys(suya).length > 10000);
      assert.deepEqual(otras.slice(0, 8).map((k) => `${k}: ${suya[k]} → ${entera[k]}`), [], `${width}×${height} ${JSON.stringify(prefs)} ${foco}: igual que con la hoja entera (${otras.length})`);
      await p.evaluate(() => { document.querySelector('link[rel="stylesheet"][href*="entrada.css"]').disabled = false; document.querySelector('link[href*="styles.css"][rel="stylesheet"]').remove(); });
    }
    await c.close();
  }));
  // Con el cliente de Playwright: el fetch de Node se cae a veces con un archivo grande y el proceso ocupado (`assert(!this.paused)`, de undici).
  const c = await b.newContext(), [suya, entera] = await Promise.all(['entrada', 'styles'].map(async (n) => (await (await c.request.get(`${s.url}/${n}.css`)).text()).length));
  assert.ok(suya * 5 < entera, `la hoja de la entrada: ${suya} de ${entera}`);
  console.log(`506 · La hoja de la entrada: ${Math.round(suya / 1000)} de ${Math.round(entera / 1000)} KB, y se ve igual en nueve casos.`);
} finally { await b.close(); s.parar(); }
