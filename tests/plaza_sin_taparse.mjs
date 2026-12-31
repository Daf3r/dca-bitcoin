// (658) Nadie le tapa la cara a otro en la plaza: cada media hora de un miércoles, un sábado y un domingo corrientes y de cuatro días de diciembre, en cada mapa y desde las cuatro cámaras de la
// app. Se mide en la pantalla: cuánto de cada cara queda detrás de otro vecino o del portal, y cuántos segundos seguidos. Sin pintar un píxel: con una tarjeta gráfica de mentira.
//   node tests/plaza_sin_taparse.mjs --todo   dice también lo que queda por debajo del tope
//   MAPA=reino MOMENTO='vuelta|fresca' node tests/plaza_sin_taparse.mjs   solo esos turnos, en un mapa
// `valle3d/caras.mjs` mide lo mismo con las mallas de verdad (y todas las fiestas), pero tarda minutos por escena.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { pagina, servidor } from './segunda_base.mjs';
import { appSinTarjeta, sinTarjeta } from './sin_tarjeta.mjs';

/** Un miércoles, un sábado y un domingo cualesquiera; el día en que se vio, un domingo de posadas, la Navidad y el día después; y las palmas. */
const DIAS = ['2027-02-03', '2027-02-06', '2027-02-07', '2026-12-12', '2026-12-20', '2026-12-25', '2026-12-26', '2027-05-02'], HORAS = Array.from({ length: 34 }, (_, i) => 5 + i / 2);
/** Hasta un tercio de la cara no cuenta, ni quien pasa por delante un momento. */
const PARTE = 1 / 3, SEGUIDOS = 6, DURA = 90, TODO = process.argv.includes('--todo');
delete process.env.MUNDO;
/** (663) `MAPA=remiendo`: solo ese, que juntos pasan de tres minutos. */
const MAPAS = process.env.MAPA ? [process.env.MAPA] : ['valle', 'reino'];
const s = await servidor('hoy'), b = await chromium.launch(), malos = /** @type {string[]} */ ([]);
try {
  for (const mundo of MAPAS) {
    const { p, cerrar } = await pagina(b, s.url, { width: 390, height: 844, hora: 10, config: { tresd: '3d' } });
    await p.addInitScript(sinTarjeta);
    await p.addInitScript(appSinTarjeta);
    await p.goto(`${s.url}/?mundo=${mundo}`);
    await p.waitForSelector('html[data-tresd]', { state: 'attached' });
    const r = await p.evaluate(async ({ DIAS, HORAS, PARTE, DURA, ratos, SOLO, CONCHA }) => {
      const w = /** @type {any} */ (window), pide = (/** @type {string} */ n) => performance.getEntriesByType('resource').map((e) => e.name).find((x) => x.includes(`/${n}`)) ?? '';
      const { otroDia } = await import(pide('dia-3d.js')), V = await import(w.libroEfectos.moduloDelValle(pide('paisaje-3d.js')));
      const monta = async (/** @type {number} */ an, /** @type {number} */ al) => {
        let a = /** @type {any} */ (null);
        const l = document.createElement('canvas'), v = await V.montar(l, { gl: w.sinTarjeta(l), caja: () => [an, al], hora: 'dia', vista: 'portada', t: 0, fijo: true, dia: {}, alArmar: (/** @type {any} */ x) => { a = x; } });
        return [v, a];
      };
      // Desde dónde se mira: la portada y la plaza, en el monitor y en el teléfono.
      const cams = /** @type {[string, number[], any][]} */ ([]);
      for (const [n, an, al] of /** @type {[string, number, number][]} */ ([['1920', 960, 540], ['390', 390, 844]])) for (const vista of ['portada', 'plaza']) {
        const [v, a] = await monta(an, al);
        v.ve(vista);
        for (let t = 0; t < 6; t += 0.1) v.cuadro({ t, dt: 0.1, ver: false });
        cams.push([`${vista} ${n}`, a.cam.position.toArray(), a.cam.projectionMatrix.clone().multiply(a.cam.matrixWorldInverse)]);
        v.destruye();
      }
      /** Cada momento de esos días, una sola vez, y la primera hora en que toca. Con `ratos`, esos turnos tienen varias escenas: también cuentan la hora y el día. @type {Map<string, any>} */
      const momentos = new Map();
      for (const f of DIAS) for (const h of HORAS) { const d = otroDia(f, h), k = `${d.turno}|${d.navidad ? 'n' : ''}${ratos && ['manana', 'mananaLibre', 'tarde', 'vuelta', 'pupusas'].includes(d.turno) ? `|${new Date(`${f}T12:00:00Z`).getUTCDay() % 6 ? '' : f}|${[9, 10.5, 17, 17.5, 18].filter((c) => h >= c).length}` : ''}`; if (!momentos.has(k)) momentos.set(k, { f, h, turno: d.turno, navidad: Boolean(d.navidad), escuela: d.escuela, cuando: `${f}, ${h}` }); }
      const tapan = [], FAROLES = [[-47.6, 95.6], [-36.9, 95.7], [-29.1, 95.6], [-22.4, 97.3], [-58.4, 107.5], [-19.2, 105.4]], PISO = 0.4; // pueblo.js: `farol`
      for (const [, m] of momentos) {
        if (SOLO && !new RegExp(`^(${SOLO})$`).test(m.turno)) continue;
        const [v, a] = await monta(960, 540);
        v.ponDia({ hoy: m.f, hora: ratos ? m.h : 12, turno: m.turno, navidad: m.navidad, escuela: m.escuela, deUna: true });
        const va = new Map(), peor = new Map(), P = a.cam.position.constructor;
        for (let i = 0; i <= DURA * 10; i++) {
          v.cuadro({ t: i / 10, dt: 0.1, ver: false });
          if (i % 10 || i < 30) continue;
          // Quién está en la plaza: el centro de su cara, cuánto mide ahí un metro suyo y sus pies.
          const estan = a.osos.todos.filter((/** @type {any} */ o) => o.obj.visible && o.obj.position.z > 90 && o.obj.position.x < -8).map((/** @type {any} */ o) => {
            o.obj.updateMatrixWorld(true); // (sin pintar, nadie lo hace)
            const q = o.huesos[2].matrixWorld, c = new P(0, 22, 1).applyMatrix4(q), k = new P(0, 23, 1).applyMatrix4(q).distanceTo(c);
            return { n: o.quien, c, k, y: o.obj.position.y, ve: new P(0, 22, 2).applyMatrix4(q).sub(c).normalize() };
          });
          for (const [cam, [cx, cy, cz], pantalla] of cams) for (const yo of estan) {
            const dx = yo.c.x - cx, dz = yo.c.z - cz, lejos = Math.hypot(dx, dz), ux = dx / lejos, uz = dz / lejos;
            if (yo.ve.x * ux + yo.ve.z * uz > -0.2) continue; // de espaldas o de perfil no hay cara que tapar
            let tapados = 0, total = 0;
            const quien = new Map();
            for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
              if (i * i + j * j > 10) continue;
              total++;
              // Un punto de la cara, y por dónde pasa la vista a la altura de cada uno de los de delante.
              const px = yo.c.x - uz * i * 9 * yo.k, py = yo.c.y + j * 8 * yo.k, pz = yo.c.z + ux * i * 9 * yo.k;
              const pasa = (/** @type {number} */ x, /** @type {number} */ z) => { const f = ((x - cx) * ux + (z - cz) * uz) / lejos; return f > 0.1 && f < 0.992 ? [cx + (px - cx) * f, cy + (py - cy) * f, cz + (pz - cz) * f] : null; };
              const de = estan.find((/** @type {any} */ o) => {
                const q = o !== yo && pasa(o.c.x, o.c.z);
                if (!q) return false;
                const lado = Math.hypot(q[0] - o.c.x, q[2] - o.c.z) / o.k, alto = (q[1] - o.c.y) / o.k; // la cabeza con sus orejas o su gorro, y debajo el cuerpo
                return (lado / 33) ** 2 + (alto / (alto > 0 ? 38 : 29)) ** 2 < 1 || (alto < -14 && q[1] > o.y && lado < 27);
              });
              // (726) El portal, medido pieza por pieza: 2.25 m a cada lado y un techo a dos aguas, hondo abajo y con la cumbrera a 3.25 m. La vista lo cruza por su fondo, por en medio o por delante.
              // (854) El de la tortuga es una concha de pie, más chica: 2.4 m en medio y redonda hacia los lados (tortuga/donde-nace.js).
              const portal = m.navidad && (CONCHA ? (() => { const q = pasa(-23.65, 107.3), d = q ? (q[0] + 23.65) / 1.85 : 1; return q && d * d < 1 && q[1] - PISO < 2.4 * Math.sqrt(1 - d * d); })() : [-1.6, -0.8, 0, 0.8, 1.6].some((dz) => { const q = pasa(-23.6, 107.6 + dz); return q && Math.abs(q[0] + 23.6) < 2.25 && q[1] - PISO < 3.25 - 0.62 * Math.abs(dz); }));
              if (de || portal) { tapados++; const n = de?.n ?? 'el portal'; quien.set(n, (quien.get(n) ?? 0) + 1); }
            }
            // (669) El fanal de un farol es angosto: nunca tapa un tercio de la cara, pero en medio de ella o de lo que lleva en las manos también estorba. Solo de quien sale en pantalla.
            const farol = Math.abs(yo.c.clone().applyMatrix4(pantalla).x) < 1 && FAROLES.some(([x, z]) => {
              const f = ((x - cx) * ux + (z - cz) * uz) / lejos, y = (/** @type {number} */ n) => cy + (yo.c.y + n * yo.k - cy) * f - PISO; // a qué altura del farol cae un punto suyo
              return f > 0.1 && f < 0.992 && Math.abs((x - cx) * uz - (z - cz) * ux) < 0.4 + 9 * yo.k * f && y(9) > 3.7 && y(-44) < 4.9;
            });
            if (farol && tapados / total <= PARTE) { tapados = total; quien.set('un farol', 99); }
            const k = `${yo.n}|${cam}`, parte = tapados / total, u = va.get(k) ?? { s: 0, max: 0 };
            u.s = parte > PARTE ? u.s + 1 : 0;
            u.max = parte > PARTE ? Math.max(u.max, parte) : 0;
            va.set(k, u);
            if (u.s > (peor.get(yo.n)?.s ?? 0)) peor.set(yo.n, { s: u.s, parte: u.max, cam, de: [...quien].sort((p, q) => q[1] - p[1])[0][0] });
          }
        }
        for (const [n, x] of peor) tapan.push({ ...x, n, m: `${m.turno || 'la plaza'}${m.navidad ? ' (diciembre)' : ''}`, cuando: m.cuando });
        v.destruye();
      }
      return { momentos: momentos.size, tapan };
    }, { DIAS, HORAS, PARTE, DURA, ratos: mundo !== 'valle', SOLO: process.env.MOMENTO ?? '', CONCHA: mundo === 'tortuga' });
    assert.ok(r.momentos > 15, `${mundo}: ${r.momentos} momentos`);
    for (const x of r.tapan.sort((p, q) => q.s - p.s)) {
      const dice = `${mundo}, ${x.m} (${x.cuando}): ${x.de} le tapa a ${x.n} ${x.de === 'un farol' ? 'la cara o las manos' : `el ${Math.round(x.parte * 100)} % de la cara`} ${x.s} s seguidos, desde la ${x.cam}`;
      if (x.s > SEGUIDOS) malos.push(dice); else if (TODO) console.log(dice);
    }
    console.log(`${mundo}: ${r.momentos} momentos medidos.`);
    await cerrar();
  }
} finally { await b.close(); s.parar(); }
assert.deepEqual(malos, [], 'nadie le tapa la cara a otro más de un momento');
console.log('La plaza: en los dos mapas, a toda hora y desde las cuatro cámaras, a todos se les ve la cara.');
