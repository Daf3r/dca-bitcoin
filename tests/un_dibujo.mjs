// (631) Lo que comparte material se dibuja de una vez (valle3d/fuente/una-pieza.js) y el valle no pasa de 320 dibujos por cuadro ningún día del año.
// 1. Cuánto pesa la portada, hora por hora, con los días de verdad del calendario y el pueblo que crece ya lleno. Lo que suma poco solo (la lluvia,
//    la nieve, las luces, los gorros, once vecinos) puede juntarse el mismo día: por eso no se mide cada cosa por su lado. Es la cuenta de una foto,
//    con todas las sombras rehechas; en vivo, las quietas se guardan y sale bastante menos.
// 2. En vivo y pasando de un momento a otro, se ve lo mismo junto que por separado.
// 3. En los paseos del 560 al 563, segundo a segundo: el globo en el aire, a la altura del gato, desde la cabina, la franja de Historia, el último viaje de
//    las 22:00, la calle nueva y la maqueta. La orilla al anotar se midió en la app: 284 lo más (campamento 631).
// 4. (686) Nochebuena desde la orilla, con el teléfono acostado, en el mundo remendado y con los tres hermanos: lo que más pesa de allá.
// ANO=1 recorre el año entero, cada media hora (unos cuatro minutos), y enseña lo que más pesa.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { sinTarjeta } from './sin_tarjeta.mjs';

const TOPE = 320, NORMAL = 312, ANO = Boolean(process.env.ANO), LLENO = { n: 16, parte: null, nuevo: '', recien: '', obras: 6, lleva: 0, arbol: 12 };
const dia = (de, n) => new Date(Date.parse(`${de}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10), sigue = (de, n, cada = 1) => Array.from({ length: Math.ceil(n / cada) }, (_, i) => dia(de, i * cada));
// Las fiestas de diciembre y enero, día por día; el circo; los que más pesaron al recorrer el año entero, y el resto, un día sí y diez no, que va
// cambiando de día de la semana. Se mira a menos cuarto: a las 17:45 ya hay faroles y todavía no se ha ido nadie.
const DIAS = ANO ? sigue('2026-12-26', 372) : [...sigue('2026-12-20', 19), '2027-01-09', '2027-01-10', '2027-05-15', '2027-07-08', '2027-12-14', '2027-12-25', '2027-12-31', ...sigue('2027-01-17', 340, 11)], PASO = ANO ? 0.5 : 1;

const srv = await servidor('largo'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const hora = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`, di = (x) => (x ? `${x.n} · ${x.f} ${hora(x.h)}, ${[x.turno, x.luz, x.lluvia && 'llueve', x.nieva && 'nieva', x.navidad && 'Navidad', x.circo && 'circo'].filter(Boolean).join(', ')}` : 'ninguno');
const finde = (x) => [0, 6].includes(new Date(`${x.f}T12:00:00Z`).getUTCDay()), corriente = (x) => x.luz === 'dia' && !x.lluvia && !x.nieva && !x.navidad && !x.circo;

/** Cuánto pesa cada hora, en una pantalla de ese tamaño. */
async function pesa([an, al], ligero) {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1000, height: 700, hora: '10', config: { 'valle.precio': '0' } });
  p.setDefaultTimeout(240_000);
  await abrir('/?motor=svg');
  await p.evaluate(sinTarjeta);
  const l = await p.evaluate(async ({ DIAS, PASO, an, al, ligero, pueblo }) => {
    const { montar } = await import('/valle-3d.js'), { otroDia, HORA } = await import('/dia-3d.js'), l = [], lienzo = document.createElement('canvas');
    const franja = (h) => (h >= 19 || h < 5 ? 'noche' : h < 7 ? 'amanecer' : h < 16.5 ? 'dia' : 'atardecer'); // como en cielo.js
    document.body.append(lienzo);
    const v = await montar(lienzo, { gl: /** @type {any} */ (window).sinTarjeta(lienzo), caja: () => [an, al], hora: 'dia', vista: 'portada', t: 0, foto: true, fijo: true, ligero, altitud: 0.6, dia: { hoy: DIAS[0], pueblo } });
    // (731) El cachorrito llega en su propio archivo: se espera a que baje, o el año se contaría sin él. A las siete se mira también la cena de los tres.
    v.ponDia({ ...otroDia('2027-02-03', 18), deUna: true, pueblo });
    for (let i = 0; i < 200 && !v.cabezaDe('Puppy'); i++) { v.cuadro({ t: 150, horas: [HORA.atardecer], aguja: 18 }); await new Promise((r) => setTimeout(r, 50)); }
    if (!v.cabezaDe('Puppy')) throw new Error('el archivo del cachorrito no llegó');
    for (const f of DIAS) for (const h of [...Array.from({ length: Math.round(24 / PASO) }, (_, i) => (i + 0.75) * PASO), 19]) {
      const d = otroDia(f, h);
      v.ponDia({ ...d, deUna: true, pueblo });
      v.cuadro({ t: 150, horas: [HORA[franja(h)]], aguja: h });
      l.push({ f, h, n: v.info.calls, turno: d.turno || '', luz: franja(h), lluvia: d.tiempo.lluvia > 0, nieva: d.invierno().nieva > 0.05, navidad: d.navidad, circo: Boolean(d.circo) });
    }
    v.destruye();
    return l;
  }, { DIAS, PASO, an, al, ligero, pueblo: LLENO });
  await cerrar();
  return l.sort((x, y) => y.n - x.n);
}

/** En vivo, un momento tras otro: la plaza, de cerca, junto y por separado. */
async function enVivo() {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 700, height: 500, hora: '10' });
  p.setDefaultTimeout(240_000);
  await abrir('/?motor=svg');
  const r = await p.evaluate(async (pueblo) => {
    const { montar } = await import('/valle-3d.js'), { otroDia } = await import('/dia-3d.js'), lienzo = document.createElement('canvas'), R = [];
    document.body.append(lienzo);
    let X = null, t = 40;
    const v = await montar(lienzo, { caja: () => [360, 240], hora: 'tarde', vista: 'portada', t, fijo: true, ligero: true, altitud: 0.55, dia: { ...otroDia('2026-12-31', 18.2), pueblo }, alArmar: (x) => { X = x; } });
    v.pausa(true);
    const GL = WebGL2RenderingContext.prototype, de = Object.fromEntries(['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'].map((k) => [k, GL[k]]));
    const pinta = (si) => { for (const k of Object.keys(de)) GL[k] = si ? de[k] : () => {}; };
    const c = document.createElement('canvas'); c.width = 360; c.height = 240;
    const x = c.getContext('2d', { willReadFrequently: true }), PLAZA = { p: [-35, 10.5, 133], o: [-37.2, 3.1, 100], fov: 34, horas: ['tarde'], altitud: 0.55 };
    const foto = () => { v.cuadro({ ...PLAZA, t, dt: 0, sombras: true }); x.drawImage(lienzo, 0, 0, 360, 240); return x.getImageData(0, 0, 360, 240).data; };
    // De la cena del 31 a las uvas, al paseo del primero, a los Reyes y a un día cualquiera: se visten, sueltan unas cosas y sacan otras.
    for (const [f, h] of [['2026-12-31', 18.2], ['2026-12-31', 23.5], ['2027-01-01', 17.6], ['2027-01-06', 9], ['2027-03-02', 13]]) {
      v.ponDia({ ...otroDia(f, h), pueblo });
      pinta(false);
      for (let i = 0; i < 900; i++) { t += 0.05; v.cuadro({ ...PLAZA, t, dt: 0.05, sombras: false, ver: i % 10 === 0 }); if (i % 100 === 0) await new Promise((s) => setTimeout(s, 4)); }
      pinta(true);
      foto(); foto();
      const A = foto(), juntas = v.ahorro.juntas, na = v.info.calls;
      v.ahorra(false);
      foto();
      const B = foto(), nb = v.info.calls, sueltas = v.ahorro.juntas;
      v.ahorra(true);
      let cambian = 0;
      for (let i = 0; i < A.length; i += 4) if (Math.abs(A[i] - B[i]) + Math.abs(A[i + 1] - B[i + 1]) + Math.abs(A[i + 2] - B[i + 2]) > 24) cambian++;
      // Lo que no se dibuja solo está en una de las juntas: ni perdido ni dos veces.
      R.push({ f, h, cambian, juntas, sueltas, na, nb });
    }
    v.ponDia({ ...otroDia('2027-03-02', 13), pueblo });
    for (let i = 0; i < 200; i++) { t += 0.05; v.cuadro({ ...PLAZA, t, dt: 0.05, ver: false }); }
    let apagadas = 0, dentro = 0;
    X.e.traverse((o) => { if (o.isMesh && o.layers.mask === 0) apagadas++; dentro += o.userData.juntas ?? 0; });
    v.destruye(); lienzo.remove();
    return { R, apagadas, dentro };
  }, LLENO);
  await cerrar();
  return r;
}

/** Lo más que dibuja cada paseo mientras dura, con todas las sombras rehechas en cada mirada. */
async function deLosPaseos([an, al, franja], ligero) {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1000, height: 700, hora: '10' });
  p.setDefaultTimeout(240_000);
  await abrir('/?motor=svg');
  await p.evaluate(sinTarjeta);
  const l = await p.evaluate(async ({ an, al, franja, ligero, pueblo }) => {
    const { montar } = await import('/valle-3d.js'), { otroDia, HORA } = await import('/dia-3d.js'), l = [];
    for (const [que, vista, f, h, dura, paso] of /** @type {[string, string, string, number, number, number][]} */ ([
      ['el globo en el aire', 'portada', '2027-01-20', 6.55, 180, 6], ['el último viaje', 'portada', '2026-12-31', 21.985, 160, 4], ['a la altura del gato', 'gato', '2027-07-08', 17.75, 24, 2],
      ['desde la cabina', 'teleferico', '2027-07-08', 17.75, 80, 4], ['la franja de Historia', 'historia', '2027-07-08', 17.75, 12, 3], ['la calle nueva', 'calle', '2027-07-08', 17.75, 12, 3], ['la maqueta', 'maqueta', '2027-07-08', 17.75, 8, 2],
    ])) {
      const lienzo = document.createElement('canvas');
      let t = 0, n = 0;
      const v = await montar(lienzo, { gl: /** @type {any} */ (window).sinTarjeta(lienzo), caja: () => [an, al], franja: () => franja, pie: () => 60, hora: HORA[h >= 19 ? 'noche' : h < 7 ? 'amanecer' : 'atardecer'], vista: 'portada', t, fijo: true, ligero, altitud: 0.6, doce: () => h * 3600 + t, dia: { ...otroDia(f, h), pueblo } });
      v.pausa(true);
      const da = async (s, mira) => { for (let k = Math.round(s * 10); k; k--) { t += 0.1; v.cuadro({ t, dt: 0.1, vuela: true, ver: mira && k === 1, mesa: vista === 'maqueta' && mira }); if (k % 10 === 0) await new Promise((q) => { setTimeout(q, 1); }); } };
      // Lo que comparte material se junta en los primeros cuadros, cuando su sombreador está listo.
      for (let k = 0, antes = -1; k < 60 && (k < 4 || antes !== v.ahorro.juntas.piezas); k++) { antes = v.ahorro.juntas.piezas; await da(4, false); await new Promise((q) => { setTimeout(q, 25); }); }
      if (vista !== 'portada' && vista !== 'maqueta') { v.ve(vista, 0.5); await da(3, false); }
      for (let s = 0; s < dura; s += paso) { await da(paso, true); n = Math.max(n, v.info.calls); }
      l.push({ que, n, hay: que.includes('globo') ? v.enGlobo.hay : que.includes('último') ? v.ultimo !== undefined : v.vista === vista });
      v.destruye();
    }
    return l;
  }, { an, al, franja, ligero, pueblo: LLENO });
  await cerrar();
  return l;
}

/** Lo más que dibuja la orilla en Nochebuena, en ese mapa, con el teléfono acostado. */
async function desdeLaOrilla(mapa) {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 1000, height: 700, hora: '10' });
  p.setDefaultTimeout(240_000);
  await abrir(`/?motor=svg&mundo=${mapa}`); // en su mapa: los ratos de los hermanos son de cada uno (940)
  await p.evaluate(sinTarjeta);
  const r = await p.evaluate(async (mapa) => {
    const { montar } = await import(`/valle-3d-${mapa}.js`), { otroDia, HORA } = await import('/dia-3d.js'), lienzo = document.createElement('canvas');
    document.body.append(lienzo);
    const lugares = ['garzas', 'vado', 'escalinata', 'ninfas'].map((id, i) => ({ id, nombre: id, cifra: '1', abajo: '2', region: 'lago', ancho: id === 'escalinata' ? 36 : 18, x: [0, 18, 45, 72][i], hecho: false }));
    const arma = (/** @type {boolean} */ foto) => montar(lienzo, { gl: /** @type {any} */ (window).sinTarjeta(lienzo), caja: () => [844, 390], hora: HORA.noche, vista: 'portada', t: 0, foto, fijo: true, ligero: true, altitud: 0.6, doce: () => 72000, dia: otroDia('2026-12-24', 20) });
    // (669) Los guardianes llegan en su archivo, después de pintar: se espera a que estén. Para una foto ya no se piden.
    const antes = await arma(false);
    for (let t = 1; antes.guardia < 3; t++) { antes.cuadro({ t, dt: 1 }); await new Promise((q) => { setTimeout(q, 30); }); }
    antes.destruye();
    const v = await arma(true);
    let n = 0;
    for (const { x, ancho } of lugares) {
      v.ponOrilla({ lugares, tu: x - ancho / 2 - 0.5, traje: 'faro', banderines: [] });
      v.ve('orilla', 0);
      while (!v.orilla.prepara()) await new Promise((q) => { setTimeout(q, 30); }); // (665) sus lugares llegan en su propio archivo
      for (const t of [40, 41]) { v.cuadro({ t }); n = Math.max(n, v.info.calls); }
    }
    const andan = Boolean(v.hermanos), { guardia } = v;
    v.destruye();
    return { n, andan, guardia };
  }, mapa);
  await cerrar();
  return r;
}

try {
  const [ancho, telefono, vivo, deLejos, dePie, alla] = await Promise.all([pesa([1920, 1080], false), pesa([390, 844], true), enVivo(), deLosPaseos([1920, 1080, 184], false), deLosPaseos([390, 844, 143], true), desdeLaOrilla('remiendo')]);
  if (process.env.PESA) console.log(`La orilla en Nochebuena: ${alla.n}`);
  assert.ok(alla.andan && alla.guardia === 3 && alla.n > 80 && alla.n <= TOPE, `la orilla en Nochebuena, con el teléfono acostado: ${JSON.stringify(alla)}`);
  for (const [donde, l] of [['1920 × 1080', deLejos], ['390 × 844', dePie]]) {
    if (process.env.PESA) console.log(`${donde}, paseos: ${l.map((x) => `${x.que} ${x.n}`).join(' · ')}`);
    for (const x of l) { assert.ok(x.hay, `${donde}: no hay ${x.que}`); assert.ok(x.n > 80 && x.n <= TOPE, `${donde}, ${x.que}: ${x.n} dibujos por cuadro`); }
  }
  for (const [donde, l] of [['1920 × 1080', ancho], ['390 × 844', telefono]]) {
    if (ANO || process.env.PESA) {
      console.log(`${donde}: ${l.length} horas, la de en medio con ${l[l.length >> 1].n} dibujos`);
      for (const [que, q] of /** @type {[string, (x: any) => boolean][]} */ ([['lo que más', () => true], ['lluvia', (x) => x.lluvia], ['nieve', (x) => x.nieva], ['noche', (x) => x.luz === 'noche'], ['24 dic', (x) => x.f.endsWith('12-24')], ['31 dic', (x) => x.f.endsWith('12-31')], ['fin de semana', finde], ['la carpa', (x) => x.circo], ['día corriente', corriente]])) console.log(`  ${que.padEnd(14)} ${di(l.find(q))}`);
    }
    assert.ok(l[0].n <= TOPE, `${donde}: pasa de ${TOPE} dibujos por cuadro: ${di(l[0])}`);
    const x = l.find(corriente);
    assert.ok(x.n <= NORMAL, `${donde}, un día corriente: ${di(x)}`);
    for (const [que, q] of /** @type {[string, (x: any) => boolean][]} */ ([['lluvia', (x) => x.lluvia], ['nieve', (x) => x.nieva], ['carpa', (x) => x.circo], ['Navidad', (x) => x.navidad]])) assert.ok(l.some(q), `ningún día con ${que}: no se está midiendo`);
  }
  if (process.env.PESA) console.log(JSON.stringify(vivo));
  for (const x of vivo.R) {
    assert.ok(x.juntas.piezas > 6 && x.sueltas.piezas === 0 && x.nb - x.na > 8, `${x.f} ${x.h}: ${JSON.stringify(x)}`);
    assert.ok(x.cambian <= 12, `${x.f} a las ${hora(x.h)}, junto y por separado cambian ${x.cambian} puntos`);
  }
  assert.ok(vivo.dentro > 6);
  assert.equal(vivo.apagadas, vivo.dentro, 'cada pieza se dibuja una vez, sola o junto a otras');
  console.log(`Un dibujo: ningún cuadro del año pasa de ${TOPE} (${di(ancho[0])}; en el teléfono, ${telefono[0].n}), y se ve igual que por separado.`);
} finally { await b.close(); srv.parar(); }
