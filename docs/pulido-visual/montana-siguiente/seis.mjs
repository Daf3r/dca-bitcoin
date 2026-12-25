// «Tú» de cerca en seis alturas del camino (12, 30, 45, 60, 75 y 90 %): escribe la lista de fotos para `bocetos.mjs postales`.
// `node seis.mjs m-reino > lista.json`. Por el error estándar va lo empinado en cada una.
import { monta, pendientes } from './monta.mjs';

const k = process.argv[2], EN = (process.argv[3] ?? '12,30,45,60,75,90').split(',').map(Number), v = await monta(k), L = v.largos.at(-1), cuesta = pendientes(v), n = (q) => +q.toFixed(2);
/** Al revés que `enCamino` (terreno.js): qué altitud pone a «Tú» en el metro `s`, o en el más cercano donde un saldo lo deja. */
const altitudDe = (s) => { let m = [99, 0]; for (let a = 0; a <= 1; a += 0.0005) { const d = Math.abs(v.enCamino(a).s - s); if (d < m[0]) m = [d, a]; } return m[1]; };
const l = EN.map((e) => {
  const s = v.enCamino(altitudDe((L * e) / 100)).s, { p, t } = v.enLargo(s), a = Math.atan2(-p.x * 0.55, 220 - p.z) + (e < 20 ? -0.55 : t.x > 0 ? 0.12 : -0.12), g = cuesta.reduce((m, q) => (Math.abs(q[0] - s) < Math.abs(m[0] - s) ? q : m))[1];
  console.error(`${k} ${e} %: ${g.toFixed(0)}°, a ${p.y.toFixed(0)} m`);
  return { nombre: `s${e}`, an: 640, al: 800, dia: {}, foto: { t: 5, horas: ['dia'], altitud: +altitudDe(s).toFixed(4), anda: 1, cerca: true, p: [n(p.x + Math.sin(a) * 34), n(p.y + 10), n(p.z + Math.cos(a) * 34)], o: [n(p.x), n(p.y + 3.2), n(p.z)], fov: 27, reparto: {} } };
});
console.log(JSON.stringify(l));
