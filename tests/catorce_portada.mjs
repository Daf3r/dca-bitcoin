// La entrada con la foto del valle (447, 499): solo hace peticiones públicas, los campos sirven desde el primer momento y en ningún tamaño
// la marca o el osito se meten en el formulario.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import { servidor } from './segunda_base.mjs';

const s = await servidor('portafolio'), b = await chromium.launch();
const capturas = process.env.CAPTURAS;
if (capturas) await mkdir(capturas, { recursive: true });
try {
  for (const [hora, dia, reducido, foto] of [[9, '2026-12-14', false, 'dia'], [18, '2027-03-18', false, 'tarde'], [20, '2027-03-18', true, 'noche']]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: reducido ? 'reduce' : 'no-preference' });
    const p = await ctx.newPage(), errores = [], pedidas = [];
    p.setDefaultTimeout(30000);
    p.on('pageerror', (e) => errores.push(e.message));
    p.on('request', (r) => {
      const u = new URL(r.url());
      pedidas.push(u.pathname);
      if ((/^https?:$/.test(u.protocol) && u.origin !== s.url) || (/^\/api\//.test(u.pathname) && u.pathname !== '/api/estado')) errores.push(u.pathname);
    });
    p.on('response', (r) => { if (r.status() >= 400) errores.push(`${r.status()} ${r.url()}`); });
    await p.addInitScript(({ hora, dia }) => {
      localStorage.setItem('libro.hora', hora);
      localStorage.setItem('libro.dia', dia);
      localStorage.setItem('libro.tema', hora < 18 ? 'claro' : 'oscuro');
      if (hora !== 20) localStorage.setItem('libro.efectos', 'todos');
    }, { hora, dia });
    // Los campos sirven aunque la foto tarde.
    let liberar;
    const paso = new Promise((r) => { liberar = r; });
    await p.route('**/foto-entrada-*', async (ruta) => { await paso; await ruta.continue(); });
    await p.goto(`${s.url}/login`, { waitUntil: 'commit' });
    const usuario = p.locator('#l-usuario');
    try {
      await usuario.fill('visitante');
      assert.ok(await usuario.evaluate((e) => document.activeElement === e));
    } finally { liberar(); }
    await p.waitForLoadState('load');
    assert.equal(await usuario.inputValue(), 'visitante');
    assert.deepEqual(pedidas.filter((x) => /montana|arte-|sierra|parallax/.test(x)), [], 'la entrada no baja la escena dibujada');
    await usuario.fill('');
    await usuario.blur();
    for (const [width, height] of [[390, 844], [390, 664], [320, 640], [360, 780], [430, 873], [768, 1024], [900, 887], [844, 390], [1360, 900], [1920, 1080], [2560, 1440]]) {
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(200);
      const info = await p.evaluate(() => {
        const caja = (q) => document.querySelector(q).getBoundingClientRect(), marca = caja('.marca b'), panel = caja('#f-login'), oso = caja('#l-oso'), letras = document.createRange(), escena = caja('.escena');
        letras.selectNodeContents(document.querySelector('#f-login h1'));
        const titulo = letras.getBoundingClientRect();
        const choque = (a, b) => a.x < b.right - 1 && a.right > b.x + 1 && a.y < b.bottom - 1 && a.bottom > b.y + 1;
        return {
          ancho: document.documentElement.scrollWidth, marca: choque(marca, panel), oso: choque({ x: oso.x + oso.width * .15, right: oso.right - oso.width * .15, y: oso.y, bottom: oso.bottom }, titulo), // la foto del osito trae aire a los lados
          ve: oso.width > 40 && oso.right <= innerWidth + 1, alto: escena.height,
          foto: getComputedStyle(document.querySelector('.escena'), '::before').backgroundImage, dibujos: document.querySelectorAll('.escena svg:not(.marca-ico), #l-oso svg').length,
        };
      });
      const id = `${width}×${height} a las ${hora}: ${JSON.stringify(info)}`;
      if (capturas) await p.screenshot({ type: 'jpeg', quality: 90, path: `${capturas}/entrada-${hora}-${width}.jpg` });
      assert.ok(info.ancho <= width + 1 && !info.marca && !info.oso && info.alto > 120, id);
      assert.ok(new RegExp(`foto-entrada-(alta-)?${foto}\\.webp`).test(info.foto) && !info.dibujos, id);
    }
    assert.deepEqual(errores, []);
    await ctx.close();
  }
  console.log('OK · la entrada con el valle en 3D: once tamaños, tres horas y solo peticiones públicas');
} finally { await b.close(); s.parar(); }
