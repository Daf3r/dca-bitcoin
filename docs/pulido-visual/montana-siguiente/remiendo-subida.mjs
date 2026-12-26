// remiendo-subida.mjs <salida.json> <cuadros> <ancho> <alto> [solo n,n,…]: la subida completa, de la plaza a la cumbre, con la cámara siguiéndolo.
import { writeFile } from 'node:fs/promises';
import { monta } from './monta.mjs';
const [, , sale, N0, AN, AL, solo] = process.argv, N = +N0, v = await monta('m-remiendo-a'), L = v.largos.at(-1), T = 20, as = AN / AL;
const tope = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mz = (a, b, k) => a + (b - a) * k, paso = (a, b, x) => { const k = tope((x - a) / (b - a)); return k * k * (3 - 2 * k); };
// La altitud que deja a «Tú» a `s` metros: por la cadena también, que en la app la cruza caminando.
const S0 = 3.4, vis = v.OCULTOS;
// Dónde está a cada segundo: sale despacio de la plaza, camina parejo y llega frenando.
const T0 = 1.6, T1 = T - 2.6, avance = (t) => { const u = tope((t - T0) / (T1 - T0)), r = 0.09; const f = u < r ? (u * u) / (2 * r) : u > 1 - r ? 1 - r - ((1 - u) ** 2) / (2 * r) : u - r / 2; return S0 + (L - S0) * (f / (1 - r)); };
// El centro del camino, suavizado: la cámara no copia cada curva.
const eje = (s, a = 20) => { let x = 0, y = 0, z = 0, n = 0; for (let k = -a; k <= a; k += 1.5) { const p = 1 - Math.abs(k) / (a + 1), q = v.enLargo(tope(s + k, 0, L)).p; x += q.x * p; y += q.y * p; z += q.z * p; n += p; } return [x / n, y / n, z / n]; };
// [metros, giro, cuánto sube, a qué distancia]: por dónde se mira en cada mundo.
const V = [[0, -0.1, 0.14, 40], [30, -0.35, 0.2, 40], [62, -0.42, 0.26, 40], [90, -0.1, 0.22, 38], [118, 0.2, 0.26, 38], [140, 0.34, 0.34, 40], [165, 0.1, 0.34, 40], [190, -0.3, 0.26, 40], [212, -0.5, 0.2, 38], [232, -0.12, 0.08, 42], [252, 0.2, 0.1, 42], [275, 0.42, 0.2, 40], [292, 0.28, 0.2, 38], [312, 0, 0.16, 38], [L, -0.12, 0.12, 44]];
const de = (s, j) => { let i = 0; while (i < V.length - 2 && V[i + 1][0] < s) i++; const k = paso(0, 1, tope((s - V[i][0]) / (V[i + 1][0] - V[i][0]))); return mz(V[i][j], V[i + 1][j], k); };
const cam = (s) => { const [x, y, z] = eje(s), g = de(s, 1), u = de(s, 2), d = de(s, 3); return { p: [x + Math.sin(g) * Math.cos(u) * d, y + 4.4 + Math.sin(u) * d, z + Math.cos(g) * Math.cos(u) * d], o: [x, y + 4.4, z] }; };
const OJO = { p: [0, 23.82, 220], fov: 30 };
const lista = []; for (let i = 0; i < N; i++) { if (solo && !solo.split(',').includes(String(i))) continue; const t = (i / N) * T, s = avance(t), c = cam(Math.min(s + 2, L)), v1 = (avance(t + 0.05) - avance(t - 0.05)) / 0.1, fin = paso(T - 2.4, T - 0.1, t), abre = [27, 40, 0];
  const p = c.p.map((q, k) => mz(q, [14, 50, 128][k], fin)), o = c.o.map((q, k) => mz(q, abre[k], fin));
  lista.push({ nombre: String(i).padStart(4, '0'), an: +AN, al: +AL, dia: {}, foto: { t: 4 + t, p, o, fov: 38, horas: ['dia', 'dia'], altitud: 0.5, enMetros: s, anda: tope(v1 / 8), reparto: {} } }); }
await writeFile(sale, JSON.stringify(lista)); console.log(lista.length, 'cuadros', L.toFixed(0), 'm');
