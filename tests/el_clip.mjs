// (602) El clip de diez segundos: el archivo es un MP4 que el navegador vuelve a abrir, dura lo que dice y la gente se mueve; y en el modo foto se
// elige, se graba, se corta y se guarda.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

const srv = await servidor('hoy');
/** Abre un MP4 fuera de la app (su política no deja enseñar video) y dice cómo es, y si cambia entre dos momentos. */
const abre = async (b, datos, a, z) => {
  const p = await b.newPage();
  const r = await p.evaluate(async ({ datos, a, z }) => {
    const v = document.createElement('video'), c = new OffscreenCanvas(36, 64), x = c.getContext('2d', { willReadFrequently: true });
    v.muted = true;
    v.src = URL.createObjectURL(new Blob([Uint8Array.from(atob(datos), (q) => q.charCodeAt(0))], { type: 'video/mp4' }));
    await new Promise((f, mal) => { v.onloadeddata = f; v.onerror = () => mal(new Error(v.error?.message ?? 'no abre')); });
    const en = async (t) => { const llega = new Promise((f) => { v.onseeked = f; }); v.currentTime = t; await llega; x.drawImage(v, 0, 0, 36, 64); return x.getImageData(0, 0, 36, 64).data; };
    const d1 = await en(a), d2 = await en(z);
    let cambia = 0; const tonos = new Set();
    for (let i = 0; i < d1.length; i += 4) { cambia += Math.abs(d1[i] - d2[i]) + Math.abs(d1[i + 1] - d2[i + 1]); tonos.add(`${d1[i] >> 4},${d1[i + 1] >> 4},${d1[i + 2] >> 4}`); }
    return { ancho: v.videoWidth, alto: v.videoHeight, dura: v.duration, cambia: cambia / (d1.length / 4), tonos: tonos.size };
  }, { datos, a, z });
  await p.close();
  return r;
};
/** Un archivo en texto, para sacarlo de la página. */
const enTexto = () => { window.enTexto = async (f) => { const b = new Uint8Array(await f.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768)); return btoa(s); }; };

// ── El valle de verdad, en pequeño ──
async function deVerdad() {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const { p, cerrar } = await pagina(b, srv.url, { width: 400, height: 500, dia: '2026-12-22', hora: '10', config: { tresd: '2d' } });
    await p.addInitScript(enTexto);
    await p.goto(`${srv.url}/ambiente`, { waitUntil: 'load' });
    const r = await p.evaluate(async () => {
      const V = await import('/valle-3d.js'), { comoGrabar, grabadora } = await import('/clip.js'), lienzo = document.createElement('canvas');
      const v = await V.montar(lienzo, { caja: () => [144, 256], hora: 'dia', vista: 'plaza', t: 20, foto: true, fijo: true, dia: {} }), como = await comoGrabar(144, 256, 10, 6e5), g = grabadora(como);
      const t0 = v.suena.t, entero = await v.rodaje({ ancho: 144, alto: 256, marco: [0, 0, 144, 256], cuadros: 20, por: 10 }, (l) => g.cuadro(l)), pasa = v.suena.t - t0;
      const f = await g.acaba(), corto = await v.rodaje({ ancho: 144, alto: 256, marco: [0, 0, 144, 256], cuadros: 20, por: 10 }, (_, i) => i < 1);
      v.destruye();
      return { entero, corto, pasa, datos: await window.enTexto(f) };
    });
    await cerrar();
    assert.deepEqual([r.entero, r.corto], [true, false]);
    assert.ok(Math.abs(r.pasa - 2) < 0.01, `en el valle pasan los dos segundos del video: ${r.pasa}`);
    const v = await abre(b, r.datos, 0.05, 1.9);
    assert.deepEqual([v.ancho, v.alto, v.dura], [144, 256, 2]);
    assert.ok(v.tonos > 25 && v.cambia > 0.4, `se ve la plaza y se mueve: ${JSON.stringify(v)}`);
  } finally { await b.close(); }
}

// ── El modo foto ──
async function enLaApp() {
  const b = await chromium.launch();
  try {
    const { p, foto, cerrar } = await pagina(b, srv.url, { width: 1000, height: 700, dia: '2026-12-22', hora: '10', config: { tresd: '3d' } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.addInitScript(enTexto);
    await p.addInitScript(() => {
      window.clips = [];
      const crea = URL.createObjectURL;
      URL.createObjectURL = (x) => { if (x instanceof File) window.clips.push(x); return crea.call(URL, x); };
      HTMLAnchorElement.prototype.click = () => {};
      // La tarjeta de mentira no pinta: el cuadro sale de un lienzo liso, y solo hay que ver que se graba lo que dura.
      const De = window.VideoFrame, liso = new OffscreenCanvas(1080, 1920);
      liso.getContext('2d').fillRect(0, 0, 1080, 1920);
      window.VideoFrame = new Proxy(De, { construct: (C, [, o]) => new C(liso, o) });
    });
    await p.goto(`${srv.url}/ambiente`, { waitUntil: 'load' });
    await p.waitForFunction(() => document.documentElement.hasAttribute('data-tresd') && !document.getElementById('am-foto').hidden);
    await p.evaluate(() => document.getElementById('am-foto').click());
    await p.getByRole('button', { name: 'Clip', exact: true }).click();
    const marco = await p.locator('#am-marco').boundingBox();
    assert.ok(Math.abs(marco.width / marco.height - 9 / 16) < 0.01 && marco.y >= 0 && marco.height < 700, 'el marco es de historia, y cabe');
    assert.match(await p.locator('#ac-dice').innerText(), /Solo el paisaje, sin sonido/);
    assert.ok(await p.locator('#ac-formatos').isHidden());
    await foto('clip-listo');
    // Se corta: no queda nada a medias, y el lienzo vuelve a su sitio.
    const boton = p.locator('#ac-guarda');
    assert.equal((await boton.innerText()).trim(), 'Grabar 10 segundos');
    await boton.click();
    await p.waitForFunction(() => /Grabando: 1 de 10/.test(document.getElementById('ac-dice').textContent));
    await foto('clip-grabando');
    assert.equal((await boton.innerText()).trim(), 'Cortar');
    await boton.click();
    await p.waitForFunction(() => !document.documentElement.hasAttribute('data-am-graba'));
    assert.deepEqual([await p.locator('.valle-3d').evaluate((n) => n.style.width), (await boton.innerText()).trim()], ['', 'Grabar 10 segundos']);
    // Entero: se guarda, y al mover la luz ya no vale.
    await boton.click();
    await p.waitForFunction(() => document.getElementById('ac-dice').textContent === 'Tu clip está listo.');
    await foto('clip-hecho');
    await boton.click();
    const c = await p.evaluate(async () => { const f = window.clips.at(-1); return { nombre: f.name, tipo: f.type, datos: await window.enTexto(f) }; });
    assert.deepEqual([c.nombre, c.tipo], ['valle-2026-12-22.mp4', 'video/mp4']);
    const v = await abre(b, c.datos, 1, 9);
    assert.deepEqual([v.ancho, v.alto, v.dura], [1080, 1920, 10]);
    await p.evaluate(() => { const l = document.getElementById('ac-luz'); l.value = '18'; l.dispatchEvent(new Event('input')); });
    assert.equal((await boton.innerText()).trim(), 'Grabar 10 segundos');
    // Y la foto sigue donde estaba.
    await p.getByRole('button', { name: 'Foto', exact: true }).click();
    assert.equal((await boton.innerText()).trim(), 'Guardar foto');
    assert.ok(await p.locator('#ac-formatos').isVisible());
    await cerrar();
  } finally { await b.close(); }
}
try {
  await Promise.all([deVerdad(), enLaApp()]);
  console.log('OK 602 · el clip: diez segundos en vertical, se mueve, se corta y se guarda');
} finally { srv.parar(); }
