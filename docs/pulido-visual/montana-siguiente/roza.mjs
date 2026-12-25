// ¿El globo o las cabinas del teleférico atraviesan la montaña nueva? `node roza.mjs m-reino-b`. Junta los puntos de la peña, las murallas y las casas, y mide
// cuánto aire queda entre ellos y la tela, la canasta y las cabinas en toda la vuelta. Menos de 0 es que la atraviesa.
import { monta } from './monta.mjs';
import './lienzo.mjs';

globalThis.MIDIENDO = true;
// En los mapas que cambian el pueblo también cuentan sus palos, su torre y su barco (lo que pasa de seis metros).
const conPueblo = (k) => k === 'm-puerto';
for (const k of process.argv.slice(2)) {
  const v = await monta(k, conPueblo(k) ? "export { pueblo } from './pueblo.js';" : ''), { T, CANASTA, CABINA, TALLA } = v, puntos = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  const mete = (o) => o?.traverse?.((q) => {
    if (!q.isMesh || q.isInstancedMesh || q.material.transparent) return;
    q.updateWorldMatrix(true, false); const p = q.geometry.attributes.position, ix = q.geometry.index, n = ix ? ix.count : p.count, en = (i, d) => d.fromBufferAttribute(p, ix ? ix.getX(i) : i).applyMatrix4(q.matrixWorld);
    for (let i = 0; i < n; i += 3) { en(i, a); en(i + 1, b); en(i + 2, c); const m = Math.min(9, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), a.distanceTo(c)) / 0.8)); for (let s = 0; s <= m; s++) for (let t = 0; t <= m - s; t++) { const u = s / m, w = t / m, z = 1 - u - w; puntos.push([a.x * u + b.x * w + c.x * z, a.y * u + b.y * w + c.y * z, a.z * u + b.z * w + c.z * z]); } }
  });
  const r = v.refugios(); for (const o of r.isObject3D ? [r] : Object.values(r)) mete(o);
  if (conPueblo(k)) { const de = puntos.length, P = v.pueblo(); for (const o of P.isObject3D ? [P] : Object.values(P)) mete(o); for (let i = puntos.length - 1; i >= de; i--) if (puntos[i][1] < 6) { puntos[i] = puntos.at(-1); puntos.pop(); }
    // En las fiestas el bote del puerto sube cuatro metros: cuenta también arriba y a media subida.
    for (const [x, y, z] of puntos.slice(de)) if (y > 11 && Math.hypot(x + 31.6, z - 57.6) < 2.6) puntos.push([x, y + 2, z], [x, y + 4, z]); }
  // El suelo también cuenta: una cuadrícula de medio metro y medio.
  for (let x = -60; x < 100; x += 1.5) for (let z = -40; z < 120; z += 1.5) puntos.push([x, v.altura(x, z), z]);
  const q = new T.Vector3(), en = (p) => (p ? p.map((n) => n.toFixed(0)).join(', ') : 'nada cerca');
  for (const cual of [0, 1]) {
    let tela = [99], canasta = [99];
    for (let t = 62; t < 330; t += 2) { v.enLaRuta(t, cual, q); for (const p of puntos) { const h = (p[1] - q.y) / TALLA, d = Math.hypot(p[0] - q.x, p[2] - q.z) / TALLA; if (d > 14 || h < -4) continue; if (h > CANASTA.boca && h < CANASTA.boca + 10) { const e = (d - v.radioDeLaTela(h - CANASTA.boca)) * TALLA; if (e < tela[0]) tela = [e, t, p]; } else if (h <= CANASTA.boca && h > 0) { const e = (d - CANASTA.r) * TALLA; if (e < canasta[0]) canasta = [e, t, p]; } } }
    console.log(`${k} · globo, vuelta ${cual ? 'corta' : 'larga'}: a la tela le quedan ${tela[0].toFixed(1)} m (segundo ${tela[1]}, junto a ${en(tela[2])}); a la canasta, ${canasta[0].toFixed(1)} m (segundo ${canasta[1]}, junto a ${en(canasta[2])})`);
  }
  // Las cabinas van 1.62 m a cada lado del cable del medio, y hasta 2.3 en las torres: se mide el ancho entero.
  let cab = [99]; const s0 = v.enElCable(0), s1 = v.enElCable(1), dx = s1.x - s0.x, dz = s1.z - s0.z, L = Math.hypot(dx, dz);
  for (let u = 0.08; u < 0.93; u += 0.01) { const p0 = v.enElCable(u); for (const p of puntos) { if (p[1] < p0.y + CABINA.y0 || p[1] > p0.y + 0.4) continue; const x = p[0] - p0.x, z = p[2] - p0.z, al = Math.abs(x * dx + z * dz) / L, la = Math.abs(x * dz - z * dx) / L, e = Math.max(al - CABINA.D / 2, la - 2.3 - CABINA.W / 2); if (e < cab[0]) cab = [e, u, p]; } }
  console.log(`${k} · teleférico: a las cabinas les quedan ${cab[0].toFixed(1)} m (al ${(cab[1] * 100).toFixed(0)} % del recorrido, junto a ${en(cab[2])})`);
}
