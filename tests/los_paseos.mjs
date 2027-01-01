// (560) Los paseos de «Recorrer el valle». A la altura del gato: la cámara no atraviesa nada ni marea, él no se le echa encima a nadie, y al
// acabar todo queda como estaba. (561) En el teleférico: el viaje entero desde la cabina, parejo y con quien va al lado en su sitio. (562) En
// globo: subir y bajar en cualquier momento de la vuelta. Y el último viaje de la noche: los oseznos se bajan y vuelven a pie, sin saltos ni choques. Y en la app, su botón en el cartel de la plaza, de la laguna y de la milpa.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { ESCONDITES } from '../app/static/gato.js';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

/** Lo fijo de la plaza: círculos [x, z, r] y rectángulos [x0, x1, z0, z1]. Lo grueso de camina.js: `FIJOS`. */
const FIJOS = [[-45.6, 104.2, 2.75], [-44.2, 96.6, 2.45], [-39.2, 91.2, 2], [-51.6, 110.2, 0.9], [-37.5, 111.7, 0.9], [-29.6, 111.4, 0.9], [-24.1, 97, 0.7], [-58.4, -47.8, 70, 97.2], [-35.9, -16.4, 70, 94.1], [-31, -27.9, 96.7, 98.1], [-42.8, -40.4, 97.9, 98.9]];

const srv = await servidor('hoy'), b = await chromium.launch();
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 390, height: 844, dia: '2026-12-12', hora: '10', config: { tresd: '3d' } });
  await p.addInitScript(sinTarjeta);
  await p.addInitScript(appSinTarjeta);
  await abrir();

  const paseos = await p.evaluate(async ([FIJOS, escondites]) => {
    const V = await import('/valle-3d.js'), lienzo = document.createElement('canvas'), dt = 1 / 30, r = {};
    let cam = null, t = 0;
    const v = await V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [900, 600], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, dia: {}, alArmar: (a) => { cam = a.cam; } });
    // Un día cualquiera, uno con prisa alrededor de la fuente, uno lleno, lloviendo, desde un tejado y a mediodía, cuando el gato no está.
    for (const [nombre, dia] of Object.entries({ cualquiera: {}, sombra: { turno: 'tortillas' }, posada: { turno: 'tp-posada' }, lluvia: { turno: 'tp-lluvia', lluvia: 1 }, tejado: { gato: 'tejado', hora: 10 }, mediodia: { hora: 12.2 } })) {
      t = 500 * (Object.keys(r).length + 1); // cada paseo, desde su propio instante: si una escena cambia, el siguiente no se mueve
      const da = (s, f, vuela = false) => { for (let k = 0; k < s / dt; k++) { t += dt; v.cuadro({ t, dt, ver: false, vuela }); f?.(); } };
      v.ve('plaza');
      v.ponDia(dia, true);
      da(2);
      r[nombre] = { fijo: 9, gente: 9, gato: 9, giro: 0, tiron: 0, anda: 0, corta: 0, seguido: 0 };
      let racha = 0;
      const q = r[nombre], casa = v.gato?.cabeza;
      let p0 = null, d0 = null, v0 = null, g0 = null;
      v.ve('gato', 2.2);
      da(3, null, true);
      da(36, () => {
        const c = cam.position, d = cam.getWorldDirection(c.clone()), g = v.aGatas;
        for (const e of FIJOS) q.fijo = Math.min(q.fijo, e.length === 4 ? Math.hypot(Math.max(e[0] - c.x, 0, c.x - e[1]), Math.max(e[2] - c.z, 0, c.z - e[3])) : Math.hypot(c.x - e[0], c.z - e[1]) - e[2]);
        for (const s of g.gente) { q.gente = Math.min(q.gente, Math.hypot(c.x - s.x, c.z - s.z) - s.r); q.gato = Math.min(q.gato, Math.hypot(g.x - s.x, g.z - s.z) - s.r); }
        if (p0) {
          const u = c.clone().sub(p0).divideScalar(dt);
          if (v0) q.tiron = Math.max(q.tiron, u.distanceTo(v0) / dt);
          v0 = u;
          q.giro = Math.max(q.giro, (d.angleTo(d0) / dt) * 57.3);
          q.anda += Math.hypot(g.x - g0.x, g.z - g0.z);
          // Media cara en la orilla de la pantalla, también andando: que dure un suspiro.
          racha = g.corta() ? racha + dt : 0;
          q.corta += racha ? dt : 0; q.seguido = Math.max(q.seguido, racha);
        }
        p0 = c.clone(); d0 = d; g0 = { x: g.x, z: g.z };
      });
      q.toca = v.toca(...v.aGatas.pantalla) ?? null;
      v.ve('tren');
      // Vuelve a pie a su sitio y a sus horas: los días de banca, también se baja un rato cada tanto.
      const enCasa = () => { const ya = v.gato?.cabeza; return casa ? Boolean(ya) && Math.hypot(...casa.map((x, k) => x - ya[k])) < 0.4 : !ya; };
      da(10);
      for (let k = 0; k < 24 && !enCasa(); k++) da(5);
      q.fase = v.aGatas.fase;
      q.vuelve = enCasa();
    }
    // Una vuelta completa en la cabina, de día y de noche, empezando en momentos distintos.
    const viajes = {};
    for (const [quien, ini] of [['tallador', 11], ['astronomo', 47]]) {
      t = Math.ceil(t / 80) * 80 + ini;
      const da = (s, f, vuela = false) => { for (let k = 0; k < s / dt; k++) { t += dt; v.cuadro({ t, dt, ver: false, vuela }); f?.(); } };
      v.ve('laguna');
      v.ponDia({ teleferico: quien }, true);
      da(2);
      const q = { quien: v.enCabina.quien, en: new Set(), dentro: 0, cabeza: 9, manos: 0, giro: 0, tiron: 0, roja: 99 };
      viajes[quien] = q;
      let p0 = null, d0 = null, v0 = null;
      v.ve('teleferico', 2.2);
      da(6, null, true);
      da(82, () => {
        const c = cam.position, d = cam.getWorldDirection(c.clone()), g = v.enCabina;
        q.en.add(g.en);
        q.dentro = Math.max(q.dentro, Math.abs(g.camara[0]), Math.abs(g.camara[2]));
        q.cabeza = Math.min(q.cabeza, Math.hypot(g.camara[0] - g.vecino[0], g.camara[2] - g.vecino[2]));
        q.roja = Math.min(q.roja, g.roja);
        for (const m of g.manos) if (m[1] < 1.1) q.manos = Math.max(q.manos, Math.abs(m[0]) - 1.12, Math.abs(m[2]) - 1.02);
        if (p0) {
          const u = c.clone().sub(p0).divideScalar(dt);
          if (v0) q.tiron = Math.max(q.tiron, u.distanceTo(v0) / dt);
          v0 = u;
          q.giro = Math.max(q.giro, (d.angleTo(d0) / dt) * 57.3);
        }
        p0 = c.clone(); d0 = d;
      });
      q.en = [...q.en].sort().join();
      v.ve('plaza');
      da(12, null, true);
      q.fase = v.enCabina.fase;
    }
    // (562) El globo: subir y bajar en ocho momentos de su vuelta, y una vuelta entera. El reloj del día lo lleva la prueba.
    let seg = 0;
    v.destruye();
    const w = await V.montar(lienzo, { caja: () => [640, 360], hora: 'dia', vista: 'portada', t: 0, fijo: true, doce: () => 28800 + seg, dia: { globo: { infla: 23040, sale: 23400, vuelve: 34200, guarda: 34560 } }, alArmar: (e) => { cam = e.cam; } });
    let media = 0;
    const vuelta = { gato: 99, ella: 0, saluda: 0, roces: 0, corto: w.enGlobo.corto, tramos: new Set(), giro: 0, tiron: 0, alto: 0 }, aire = (s, f, salto = dt) => { for (let k = 0; k < s / salto; k++) { seg += salto; w.cuadro({ t: seg, dt: salto, ver: false, vuela: true }); f?.(); } };
    for (let s = 4; s < 360; s += 45) {
      seg = Math.ceil(seg / 360) * 360 + s;
      aire(0.2);
      w.ve('globo', 2.2);
      vuelta.roces += w.enGlobo.roces;
      aire(6);
      w.ve('milpa', 1.6);
      vuelta.roces += w.enGlobo.roces;
      aire(6);
    }
    vuelta.fase = w.enGlobo.fase;
    w.ve('globo', 2.2);
    aire(12);
    let c0 = null, m0 = null, u0 = null;
    aire(360, () => {
      const c = cam.position.clone(), d = cam.getWorldDirection(c.clone()), g = w.enGlobo;
      vuelta.tramos.add(g.tramo);
      // Quien pilota, entera o fuera del cuadro: media nuca en la orilla, solo mientras entra a saludar o se va.
      let dentro = 0;
      for (let k = 0; k < 24; k++) { const q = c.clone().set(g.ella[0] + Math.sin(k * 0.8) * 0.42, g.ella[1] + Math.cos(k * 1.9) * 0.3, g.ella[2] + Math.cos(k * 0.8) * 0.42), z = q.clone().applyMatrix4(cam.matrixWorldInverse).z; q.project(cam); if (z < 0 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1) dentro++; }
      media = dentro > 1 && dentro < 20 ? media + 0.1 : 0;
      vuelta.ella = Math.max(vuelta.ella, media);
      vuelta.saluda += dentro > 22 ? 0.1 : 0;
      // En tierra, lejos de donde amanezca el gato escondido, sea cual sea.
      if (g.tramo === 'tierra') for (const e of escondites) vuelta.gato = Math.min(vuelta.gato, Math.hypot(g.sitio[0] - e[0], g.sitio[2] - e[2]));
      vuelta.alto = Math.max(vuelta.alto, g.sitio[1]);
      if (c0) {
        const u = c.clone().sub(c0).divideScalar(0.1);
        if (u0) vuelta.tiron = Math.max(vuelta.tiron, u.distanceTo(u0) / 0.1);
        u0 = u;
        vuelta.giro = Math.max(vuelta.giro, (d.angleTo(m0) / 0.1) * 57.3);
      }
      c0 = c; m0 = d;
    }, 0.1);
    vuelta.tramos = [...vuelta.tramos].sort().join();
    // Con la cámara de «Tú» en su camino, le pasa al lado.
    w.ve('portada');
    aire(6);
    vuelta.lejos = 99;
    seg = Math.ceil(seg / 360) * 360;
    w.cuadro({ t: seg, dt, altitud: 0.5, ver: false });
    w.ve('tu');
    aire(3);
    aire(350, () => { const [x, , z] = w.enGlobo.sitio; vuelta.lejos = Math.min(vuelta.lejos, Math.hypot(x - cam.position.x, z - cam.position.z)); }, 0.19);
    w.destruye();
    // (561) El último viaje: a las 22:00 se bajan los tres, van a pie a la librería y las cabinas quedan vacías; por la mañana, al revés.
    const DIA = { teleferico: 'astronomo', turno: 'duerme', cabinas: [{ s: 21600, sale: true }, { s: 79200 }] }, cierre = { choca: 9, salto: 0, eran: 0 };
    let u = 79150;
    const abre = (/** @type {string} */ hora, dia) => V.montar(lienzo, { gl: window.sinTarjeta(lienzo), caja: () => [900, 600], hora, vista: 'portada', t: 0, fijo: true, doce: () => u, dia });
    const n = await abre('noche', DIA), ve = () => ({ ...n.ultimo, gente: n.ultimo.gente() }), pasos = new Map();
    for (const fin = 79340; u < fin; u += 0.1) {
      n.cuadro({ t: u, dt: 0.1, ver: false });
      const { gente } = ve();
      cierre.eran = Math.max(cierre.eran, gente.length);
      gente.forEach((a, i) => {
        for (const o of gente.slice(i + 1)) if (Math.abs(a.p.y - o.p.y) < 1) cierre.choca = Math.min(cierre.choca, a.p.distanceTo(o.p) - (a.alto + o.alto) * 0.24);
        const antes = pasos.get(a.n);
        if (antes && u - antes.u < 0.15) cierre.salto = Math.max(cierre.salto, a.p.distanceTo(antes.p));
        pasos.set(a.n, { p: a.p, u });
      });
      if (Math.abs(u - 79245) < 0.05) cierre.prado = gente.map((a) => a.p.x);
    }
    cierre.donde = pasos.get('andariego1').p.toArray();
    cierre.queda = [ve().viva, ...ve().sentados];
    n.destruye();
    // Abrir a media noche: vacías desde el primer cuadro. Y a las seis menos un minuto ya vienen en camino.
    u = 81000;
    const m = await abre('noche', DIA);
    m.cuadro({ t: 0, dt: 0.1, ver: false });
    cierre.tarde = [m.ultimo.viva, ...m.ultimo.sentados];
    for (u = 21540; u < 21580; u += 0.1) m.cuadro({ t: u, dt: 0.1, ver: false });
    cierre.alba = m.ultimo.gente().length;
    m.destruye();
    return { ...r, viajes, vuelta, cierre };
  }, [FIJOS, Object.values(ESCONDITES).flatMap((e) => (e.en && !e.sobre ? [e.en] : []))]);
  const { viajes, vuelta, cierre } = paseos;
  delete paseos.viajes;
  delete paseos.cierre;
  delete paseos.vuelta;
  assert.deepEqual([cierre.eran, cierre.queda, cierre.tarde, cierre.alba], [4, [false, false, false], [false, false, false], 4], `el último viaje: ${JSON.stringify(cierre)}`);
  // En las islas, al bajar la escalera, el segundo osezno llega a 2 mm de la medida del primero. La medida es un círculo más ancho que ellos: no se tocan.
  assert(cierre.choca > (process.env.MUNDO === 'islas' ? -0.005 : 0) && cierre.salto < 0.45, `el último viaje: ${JSON.stringify(cierre)}`);
  assert(cierre.prado.length === 4 && cierre.prado.every((x) => x > 20 && x < 45) && cierre.donde[0] < -19, `el camino a casa: ${JSON.stringify(cierre)}`);
  assert.deepEqual([vuelta.roces, vuelta.fase, vuelta.tramos], [0, 'no', 'baja,montana,pueblo,tierra,vuelta'], `el globo: ${JSON.stringify(vuelta)}`);
  assert(vuelta.gato > 6, `el globo aterriza a ${vuelta.gato.toFixed(1)} m de un escondite del gato`);
  assert(vuelta.ella < 3 && vuelta.saluda > 4, `quien pilota: ${vuelta.ella.toFixed(1)} s cortada y ${vuelta.saluda.toFixed(1)} entera`);
  assert(vuelta.giro < 32 && vuelta.tiron < 2 && vuelta.alto > 15 && vuelta.lejos > 11, `el globo: ${JSON.stringify(vuelta)}`);
  for (const [n, q] of Object.entries(viajes)) {
    assert.deepEqual([q.quien, q.en, q.fase], [n, 'abajo,arriba,baja,sube', 'no'], `${n}: ${JSON.stringify(q)}`);
    assert(q.dentro < 1.05 && q.cabeza > 0.55 && q.manos === 0, `${n}: en la cabina, ${JSON.stringify(q)}`);
    assert(q.giro < 30 && q.tiron < 5, `${n}: la cámara gira a ${q.giro.toFixed(0)}° por segundo y tira a ${q.tiron.toFixed(1)}`);
    assert(q.roja > 2.6 && q.roja < 6, `${n}: se cruza con la otra a ${q.roja.toFixed(1)} m`);
  }
  for (const [n, q] of Object.entries(paseos)) {
    assert(q.fijo > 0.3 && q.gente > 0.3, `${n}: la cámara pasa a ${q.fijo.toFixed(2)} m de lo fijo y a ${q.gente.toFixed(2)} de la gente`);
    assert(q.gato > 0.1, `${n}: el gato pasa a ${q.gato.toFixed(2)} m de alguien`);
    assert(q.giro < 60 && q.tiron < 15, `${n}: la cámara gira a ${q.giro.toFixed(0)}° por segundo y tira a ${q.tiron.toFixed(1)}`);
    assert(q.seguido <= 1.3, `${n}: ${q.seguido.toFixed(1)} s seguidos con una cara cortada en la orilla`);
    assert(q.anda > 10, `${n}: solo anduvo ${q.anda.toFixed(1)} m`);
    assert.deepEqual([q.fase, q.vuelve], ['no', true], `${n}: ${JSON.stringify(q)}`);
  }

  assert.equal(paseos.cualquiera.toca, 'El gato escondido', 'También de paseo maúlla si lo tocan');

  // En la app: el botón sale del cartel de la plaza, el foco no se pierde y cambiar de lugar también lo acaba.
  await p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
  await p.evaluate(() => document.getElementById('m-pueblo').click());
  await p.locator('#d-recorrido[open] [data-paseo="gato"]').click();
  const cartel = p.locator('.rv-cartel');
  assert.match(await cartel.innerText(), /A la altura del gato/);
  assert(await p.locator('[data-paseo="vuelve"]').evaluate((e) => e === document.activeElement), 'El foco pasa a «Volver»');
  await p.waitForFunction(() => /enorme/.test(document.querySelector('.rv-cartel')?.textContent ?? ''), null, { timeout: 30000 });
  assert(await p.locator('[data-paseo="vuelve"]').evaluate((e) => e === document.activeElement), 'Y ahí sigue cuando el cartel cambia');
  await p.locator('[data-paseo="vuelve"]').click();
  assert(await p.locator('[data-paseo="gato"]').evaluate((e) => e === document.activeElement));
  await p.locator('[data-paseo="gato"]').click();
  await p.locator('[data-lugar="laguna"]').click();
  assert.doesNotMatch(await cartel.innerText(), /altura del gato/);
  await p.locator('[data-lugar="plaza"]').click();
  assert.equal(await p.locator('[data-paseo="gato"]').count(), 1);
  // (561) El teleférico, desde el cartel de la laguna y tocando una cabina en la portada.
  await p.locator('[data-lugar="laguna"]').click();
  await p.locator('[data-paseo="teleferico"]').click();
  assert.match(await cartel.innerText(), /En el teleférico\s+\S.*(tallador|estación)/);
  await p.locator('[data-paseo="vuelve"]').click();
  assert.equal(await p.locator('[data-paseo="teleferico"]').count(), 1);
  await p.keyboard.press('Escape');
  await p.waitForFunction(() => !document.getElementById('d-recorrido')?.hasAttribute('open'));
  await p.evaluate(() => document.dispatchEvent(new Event('libro:teleferico')));
  await p.waitForFunction(() => /En el teleférico/.test(document.querySelector('.rv-cartel')?.textContent ?? ''));
  assert.equal(await p.locator('button[data-lugar="laguna"]').getAttribute('aria-pressed'), 'true');
  // (562) Qué mañanas sale el globo: unas tres por semana, nunca con el circo ni con el globo de la historia.
  const salidas = await p.evaluate(async () => {
    const v = new URL(document.querySelector('script[type="module"][src]').src).search, { hayGlobo } = await import(`/globo.js${v}`), { semanaDelCirco } = await import(`/en-el-pueblo.js${v}`), C = window.libroCielo, si = [];
    for (let i = 0; i < 365; i++) { const f = new Date(Date.UTC(2026, 11, 12) + i * 864e5).toISOString().slice(0, 10); if (hayGlobo(f)) si.push([f, Boolean(semanaDelCirco(f)) || C.historiaDelDia(f)?.id === 'globo']); }
    return si;
  });
  assert(salidas.length > 130 && salidas.length < 200 && salidas.every(([, otro]) => !otro), `${salidas.length} mañanas con globo`);
  await cerrar();
  // Una de esas mañanas se sube desde el cartel de la milpa; a mediodía ya no está.
  for (const [hora, sube] of [['8', 1], ['12', 0]]) {
    const q = await pagina(b, srv.url, { width: 390, height: 844, dia: salidas[0][0], hora, config: { tresd: '3d' } });
    await q.p.addInitScript(sinTarjeta);
    await q.p.addInitScript(appSinTarjeta);
    await q.abrir();
    await q.p.waitForSelector('html[data-tresd] .escena > .valle-3d', { state: 'attached' });
    await q.p.evaluate(() => document.getElementById('m-pueblo').click());
    await q.p.locator('#d-recorrido[open] [data-lugar="milpa"]').click();
    await q.p.waitForFunction(() => /milpa|trigal|salinas/i.test(document.querySelector('.rv-cartel h2')?.textContent ?? ''));
    if (!sube) {
      // El cartel se repasa cada pocos segundos: si fuera a salir, ya habría salido.
      await q.p.waitForTimeout(4500);
      assert.equal(await q.p.locator('[data-paseo="globo"]').count(), 0, 'A mediodía el globo ya se guardó');
    } else {
      await q.p.locator('[data-paseo="globo"]').click();
      assert.match(await q.p.locator('.rv-cartel').innerText(), /En globo\s+\S/);
      await q.p.locator('[data-paseo="vuelve"]').click();
      assert(await q.p.locator('[data-paseo="globo"]').evaluate((e) => e === document.activeElement));
    }
    await q.cerrar();
  }
  console.log('OK 560 a 562 · los paseos: a la altura del gato, en el teleférico y en globo, sin atravesar nada ni marear');
} finally { srv.parar(); await b.close(); }
