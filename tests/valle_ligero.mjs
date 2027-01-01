// (490) El valle en 3D dibuja menos y se ve igual: las piezas lejanas van con menos triángulos sin salirse de su forma, y las sombras de lo que está
// quieto se guardan. De cerca, la imagen es la misma punto por punto.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { simplifica } from '../app/static/detalle-3d.js';
import { pagina, servidor } from './segunda_base.mjs';

// ---------------------------------------------------------------- las formas, sin navegador
const corre = (p, eps) => { const g = simplifica(p, eps); let r = g.next(); while (!r.done) r = g.next(); return r.value; };
/** Una rejilla de `a` × `b` puntos doblada con `f(u, v)`, que da el sitio y la luz de cada uno. */
function malla(a, b, f) {
  const pos = [], nor = [], indice = [];
  for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const [p, n] = f(i / a, j / b); pos.push(...p); nor.push(...n); }
  for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const k = j * (a + 1) + i; indice.push(k, k + 1, k + a + 1, k + 1, k + a + 2, k + a + 1); }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor), indice: new Uint32Array(indice) };
}
const PI = Math.PI, V = (p, i) => [p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]];
const area = (p, I) => { let s = 0; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [0, 1, 2].map((j) => V(p, I[t + j])), u = b.map((x, j) => x - a[j]), v = c.map((x, j) => x - a[j]); s += Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; } return s; };

// Una bola: se queda con mucho menos y ningún triángulo se hunde más de lo permitido.
const bola = malla(48, 32, (u, v) => { const n = [Math.sin(v * PI) * Math.cos(u * 2 * PI), Math.cos(v * PI), Math.sin(v * PI) * Math.sin(u * 2 * PI)]; return [n, n]; }), B = corre(bola, 0.02);
assert.ok(B && B.length < bola.indice.length * 0.4, `la bola se queda en ${B?.length} de ${bola.indice.length}`);
for (let t = 0; t < B.length; t += 3) { const c = [0, 1, 2].map((j) => (V(bola, B[t])[j] + V(bola, B[t + 1])[j] + V(bola, B[t + 2])[j]) / 3), r = Math.hypot(...c); assert.ok(r > 0.93 && r < 1.001, `un triángulo se hunde hasta ${r.toFixed(3)}`); }
// Un paño plano: basta con sus esquinas, y no encoge.
const pano = malla(20, 12, (u, v) => [[u * 4, v * 2, 0], [0, 0, 1]]), P = corre(pano, 0.05);
assert.ok(P && P.length <= 36 && Math.abs(area(pano, P) - 8) < 0.4, `el paño: ${P?.length / 3} triángulos y ${P && area(pano, P).toFixed(2)} de 8`);
// Una hoja con dos caras, una por delante y otra por detrás: tampoco se adelgaza.
const hoja = { pos: new Float32Array([...pano.pos, ...pano.pos]), nor: new Float32Array([...pano.nor, ...pano.nor.map((x) => -x)]), indice: new Uint32Array([...pano.indice, ...Array.from({ length: pano.indice.length }, (_, i) => pano.indice[i - (i % 3) + 2 - (i % 3)] + pano.pos.length / 3)]) }, H = corre(hoja, 0.05);
assert.ok(H && Math.abs(area(hoja, H) - 16) < 0.8, `la hoja queda en ${H && area(hoja, H).toFixed(2)} de 16`);
// Un muro liso con el canto redondeado: la luz del canto no se corre por el muro.
const muro = malla(40, 6, (u, v) => { const x = u * 10, a = Math.max(0, (x - 9) * (PI / 2)), k = Math.min(x, 9) + Math.sin(a) * 0.64; return [[k, v * 4, -(1 - Math.cos(a)) * 0.64], [Math.sin(a), 0, Math.cos(a)]]; }), M = corre(muro, 0.05) ?? muro.indice;
for (let t = 0; t < M.length; t += 3) {
  const l = [0, 1, 2].map((j) => M[t + j]), xs = l.map((i) => muro.pos[i * 3]), zs = l.map((i) => muro.nor[i * 3 + 2]);
  if (Math.max(...xs) - Math.min(...xs) > 1.2) assert.ok(Math.min(...zs) > 0.97, `un triángulo ancho del muro lleva la luz del canto: ${zs.map((z) => z.toFixed(2))}`);
}
// Lo que ya es lo justo se queda como está, y los colores vecinos no se mezclan.
assert.equal(corre({ pos: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]) }, 0.1), null);
const dosColores = { ...pano, col: new Float32Array(pano.pos.length).map((_, i) => (pano.pos[i - (i % 3)] < 2 ? 1 : 0)) }, D = corre(dosColores, 0.05);
let mezcla = 0; for (let t = 0; t < D.length; t += 3) { const l = [0, 1, 2].map((j) => D[t + j]), c = l.map((i) => dosColores.col[i * 3]), xs = l.map((i) => pano.pos[i * 3]); if (new Set(c).size > 1) mezcla = Math.max(mezcla, Math.max(...xs) - Math.min(...xs)); }
assert.ok(mezcla <= 0.45, `los dos colores se mezclan en ${mezcla.toFixed(2)}`);

// ---------------------------------------------------------------- el valle entero
const srv = await servidor('largo'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
  const { p, abrir, cerrar } = await pagina(b, srv.url, { width: 700, height: 500, hora: '10' });
  p.setDefaultTimeout(240_000);
  await abrir('/?motor=svg');
  const r = await p.evaluate(async () => {
    const { montar } = await import('/valle-3d.js'), { hiloDelDetalle } = await import('/dia-3d.js'), R = {}, GL = WebGL2RenderingContext.prototype;
    let nada = true;
    for (const k of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) { const o = GL[k]; GL[k] = function (...a) { if (!nada) o.apply(this, a); }; }
    const PLAZA = { p: [-35, 10.5, 133], o: [-37.2, 3.1, 100], fov: 34 }, fotos = [];
    for (const entero of [true, false]) {
      const lienzo = document.createElement('canvas'); document.body.append(lienzo); let X = null; nada = true;
      const v = await montar(lienzo, { caja: () => [360, 240], hora: 'dia', vista: 'portada', t: 40, fijo: true, entero, altitud: 0.55, dia: { navidad: true, turno: '' }, alArmar: (x) => { X = x; }, hilo: hiloDelDetalle });
      // (921) Que pinte un rato por su cuenta: el agua ya se refleja antes de cada cuadro, y la foto que viene enseguida, desde otro lado, no se puede quedar con ese reflejo.
      if (!entero) for (let i = 0; i < 25; i++) await new Promise((s) => { requestAnimationFrame(s); });
      v.pausa(true);
      const cuadro = (o) => { v.cuadro({ t: 40, horas: ['dia'], altitud: 0.55, ligera: !entero, ...o }); return v.info.triangles; }, mallas = () => { let n = 0; X.e.traverseVisible((o) => { n += o.isMesh && !o.userData.juntas ? o.count ?? 1 : 0; }); return n; };
      const de = cuadro({ sombras: true });
      for (let i = 0; i < 6000 && (v.ahorro.faltan > 0 || i < 400); i++) { cuadro({ sombras: false }); await new Promise((s) => setTimeout(s, 1)); }
      const lejos = { de, todo: cuadro({ sombras: true }), sin: cuadro({ sombras: false }), mallas: mallas(), ahorro: v.ahorro };
      // De cerca y de verdad: lo quieto ya guardado, contra todo dibujado cada vez.
      nada = false;
      for (let i = 0; i < (entero ? 1 : 8); i++) cuadro({ ...PLAZA, sombras: true });
      const c = document.createElement('canvas'); c.width = 360; c.height = 240;
      const x = c.getContext('2d'); cuadro({ ...PLAZA, sombras: true }); x.drawImage(lienzo, 0, 0, 360, 240);
      fotos.push(x.getImageData(0, 0, 360, 240).data);
      R[entero ? 'entero' : 'ligero'] = { ...lejos, sombras: v.ahorro };
      v.destruye(); lienzo.remove();
    }
    let cambian = 0, pintado = 0, donde = '';
    for (let i = 0; i < fotos[0].length; i += 4) { if (Math.abs(fotos[0][i] - fotos[1][i]) + Math.abs(fotos[0][i + 1] - fotos[1][i + 1]) + Math.abs(fotos[0][i + 2] - fotos[1][i + 2]) > 6 && !cambian++) donde = `en ${(i / 4) % 360},${Math.floor(i / 1440)}: ${fotos[0].slice(i, i + 3)} y ${fotos[1].slice(i, i + 3)}`; if (fotos[0][i + 3]) pintado++; }
    return { ...R, cambian, pintado, donde };
  });
  assert.equal(r.ligero.mallas, r.entero.mallas, 'no falta nada');
  assert.ok(r.ligero.ahorro.piezas > 60 && r.ligero.ahorro.faltan === 0, JSON.stringify(r.ligero.ahorro));
  assert.ok(r.ligero.sin < r.entero.sin * 0.7, `desde la portada: ${r.ligero.sin} de ${r.entero.sin} triángulos`);
  assert.ok(r.ligero.todo < r.entero.todo * 0.55, `con las sombras: ${r.ligero.todo} de ${r.entero.todo}`);
  assert.ok(r.ligero.sombras.quietas > 20 && r.ligero.sombras.rehechas > 0 && r.ligero.sombras.rehechas < 8, JSON.stringify(r.ligero.sombras));
  assert.ok(r.pintado > 80_000 && r.cambian === 0, `de cerca cambian ${r.cambian} puntos de ${r.pintado}; el primero, ${r.donde}`);
  await cerrar();
  console.log(`Valle ligero: desde la portada, ${Math.round(r.ligero.todo / 1000)} mil triángulos donde había ${Math.round(r.entero.todo / 1000)} mil; de cerca, la misma imagen.`);
} finally { await b.close(); srv.parar(); }
