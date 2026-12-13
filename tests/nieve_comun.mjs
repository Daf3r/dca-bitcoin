// 224 · Se conservan aquí los dos trozos de la regla del campamento 213
// anteriores al filtro. El navegador de producción no carga este archivo.
// Ambas reglas comparten el contorno real, las disposiciones y sus escalas.
import assert from 'node:assert/strict';

const filas = `const zona = (pts) => {
    const filas = Array.from({ length: alto }, () => []);
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      const a = Math.max(0, Math.ceil(Math.min(yi, yj) - y0)), b = Math.min(alto - 1, Math.floor(Math.max(yi, yj) - y0));
      for (let r = a; r <= b; r++) filas[r].push([xi, yi, xj, yj]);
    }
    const g = new Int8Array(ancho * alto).fill(-1);
    return (x, y) => {
      const i = Math.round(x) - x0, j = Math.round(y) - y0;
      if (i < 0 || j < 0 || i >= ancho || j >= alto) return false;
      const n = j * ancho + i;
      if (g[n] < 0) {
        const px = x0 + i, py = y0 + j;
        let dentro = false;
        for (const [xa, ya, xb, yb] of filas[j]) if ((ya > py) !== (yb > py) && px < ((xb - xa) * (py - ya)) / (yb - ya) + xa) dentro = !dentro;
        g[n] = dentro ? 1 : 0;
      }
      return g[n] === 1;
    };
  };
  `;
const todos = `const cx = sx + 34 * ec, cy = sy + 22 * ec, cand = [];
  for (let y = y0 + 20; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) cand.push([x, y, (x - cx) ** 2 + (y - cy) ** 2]);
  `;

export function reglas(codigo){
  const a=codigo.indexOf('export function sitioOsos(geo) {'), b=codigo.indexOf('\n}',a)+2;
  assert.ok(a>=0 && b>a);
  const actual=codigo.slice(a,b);
  const i=actual.indexOf('const zona ='), j=actual.indexOf('const enMonte =',i);
  const k=actual.indexOf('const cx =',j), l=actual.indexOf('cand.sort(',k);
  assert.ok(i>0 && j>i && k>j && l>k);
  const anterior=actual.slice(0,i)+filas+actual.slice(j,k)+todos+actual.slice(l);
  const contar=(regla,nombre)=>regla.replace('export function sitioOsos(geo)',`function ${nombre}(geo, m)`)
    .replace('cand.sort(', 'm.candidatos=cand.length; cand.sort(')
    .replace('const [x, y] = cand[ci];','m.visitados++; const [x, y] = cand[ci];')
    .replace('const cabe = (x, y, s, quien, z) => {','const cabe = (x, y, s, quien, z) => { m.intentos++;');
  const reunir=texto=>codigo.slice(0,a)+texto+codigo.slice(b);
  return {actual,anterior,contar,reunir};
}
