// Las fiestas duran la fecha entera. La ropa y las velas mantienen su trama, incluso al cambiar de color.
import * as T from 'three';
import { Modelo, mezcla, paso, semilla } from './util.js';
import { mate, U } from './materiales.js';
import { camino, altura, largos, enLargo } from './terreno.js';
import { halos } from './camino.js';
import { COLORES, estrella, oroVivo, luces, destellos, regalo } from './navidad.js';
import { BARCO, BOTE } from './puerto.js';
import { cubierta, frente, EJE, MASTIL as palo, BAUPRES as proa, PISOS } from './forma.js';
import { PISA } from './monte.js';
import { M } from './paleta.js';

const sena = (c, n) => `#${(parseInt(c.slice(1), 16) + n).toString(16).padStart(6, '0')}`;
const MAYOR = ['#e2735a', '#fff1da', '#e2735a', '#fff1da', '#e2735a', '#fff1da', '#e2735a'], FOQUE = ['#f7c65b', '#f7c65b', '#ffedbd', '#f7c65b', '#f7c65b', '#f7c65b', '#f7c65b'], TRINQUETE = ['#3fa9a5', '#3fa9a5', '#a6e0d8', '#3fa9a5', '#3fa9a5', '#3fa9a5', '#3fa9a5'], GLOBO = ['#3fa9a5', '#fff1da', '#3fa9a5', '#fff1da', '#3fa9a5', '#f7c65b'];
const X = '#fff6e6', ROJOV = '#cf3b35', PINO_ = '#2f7f59', MORA = '#6d4699', MORO = '#8f6bbd', AZU = '#2461ba', NAR = '#ef8425', CEMPA = '#f6a11f', OROV = '#f8c648', ROSA = '#e25f9f', AGUA = '#1c9aa0';
/** mayor, foque, trinquete, globo del barco, y lo suelto (banderines, aspas, ropa y velas a secar) por coral, sol, turquesa y lila. */
const JUEGOS = {
  navidad: [[PINO_, PINO_, X, PINO_, PINO_, X, PINO_], [ROJOV, ROJOV, X, ROJOV, ROJOV, ROJOV, OROV], [X, X, OROV, X, X, X, X], [ROJOV, X, PINO_, X, ROJOV, OROV], [ROJOV, OROV, PINO_, X]],
  santa: [[MORA, MORA, X, MORA, MORA, MORA, MORA], [X, X, MORO, X, X, X, X], [MORO, MORO, X, MORO, MORO, MORO, MORO], [MORA, X, MORA, X, MORA, MORO], [MORA, X, MORO, X]],
  pascua: [[X, X, OROV, X, X, X, X], [X, X, OROV, X, X, X, X], ['#fff0cf', '#fff0cf', X, '#fff0cf', '#fff0cf', '#fff0cf', '#fff0cf'], [X, '#fff0cf', X, '#fff0cf', X, OROV], ['#f7b6cf', OROV, '#a9d9bd', '#fff0cf']],
  agosto: [[NAR, X, AGUA, X, ROSA, X, OROV], [ROSA, ROSA, X, OROV, OROV, X, AGUA], [AGUA, AGUA, OROV, NAR, NAR, X, ROSA], [NAR, OROV, AGUA, X, ROSA, OROV], [ROSA, OROV, AGUA, NAR]],
  patria: [[AZU, AZU, X, X, X, AZU, AZU], [X, X, AZU, X, X, X, X], [AZU, AZU, X, AZU, AZU, AZU, AZU], [AZU, X, X, AZU, X, X], [AZU, X, AZU, X]],
  difuntos: [[MORA, CEMPA, MORA, MORA, CEMPA, MORA, MORA], [CEMPA, CEMPA, X, CEMPA, CEMPA, CEMPA, CEMPA], [X, X, ROSA, X, X, X, X], [CEMPA, MORA, CEMPA, MORA, CEMPA, X], [MORA, CEMPA, MORO, ROSA]],
  meta: [[NAR, NAR, X, X, X, NAR, NAR], [OROV, OROV, X, NAR, NAR, X, OROV], [X, X, NAR, X, X, X, X], [NAR, X, OROV, X, NAR, OROV], [NAR, OROV, '#fff0cf', OROV]],
};
const tablaDe = (de) => { const j = JUEGOS[de]; if (!j) return {}; const M = {}; for (const [k, l] of [MAYOR, FOQUE, TRINQUETE].entries()) l.forEach((c, i) => { M[sena(c, i + 1)] = j[k][i]; }); GLOBO.forEach((c, i) => { M[sena(c, 21 + i)] = j[3][i]; }); [['#e2735a', '#f59a86'], ['#f7c65b'], ['#3fa9a5'], ['#a88be0']].forEach((l, i) => l.forEach((c) => { M[c] = j[4][i]; })); return M; };
/** La noche del 31, las velas pasan a dorado y blanco con las doce campanadas: cada franja, con la suya, de abajo arriba y de popa a proa. [color, en qué campanada] */
const NUEVO = (() => { const M = {}, J = [[MAYOR, [OROV, X, OROV, X, OROV, X, OROV], 1], [TRINQUETE, [X, X, OROV, X, X, X, X], 3], [FOQUE, [OROV, OROV, X, OROV, OROV, OROV, X], 6]]; for (const [l, j, c0] of J) l.forEach((c, i) => { M[sena(c, i + 1)] = [j[i], c0 + i]; }); GLOBO.forEach((c, i) => { M[sena(c, 21 + i)] = [i % 2 ? X : OROV, 2 + i * 2]; }); [['#e2735a', '#f59a86'], ['#f7c65b'], ['#3fa9a5'], ['#a88be0']].forEach((l, i) => l.forEach((c) => { M[c] = [i % 2 ? X : OROV, 12]; })); return M; })();
/** Lo que será cada franja y cuándo: `tras`, que el material mezcla según `uDoce`, las campanadas que van. */
function apunta(o) {
  if (!o || o.geometry.attributes.tras) return; const g = o.geometry, de = (o.userData.deSiempre ??= g.attributes.color.array.slice()), c = new T.Color(), k = (r, q, b) => `${r.toFixed(4)} ${q.toFixed(4)} ${b.toFixed(4)}`, n = de.length / 3, a = new Float32Array(n * 4), L = new Map(Object.entries(NUEVO).map(([h, [q, cuando]]) => { c.set(h); const s = k(c.r, c.g, c.b); c.set(q); return [s, [c.r, c.g, c.b, cuando]]; }));
  for (let i = 0; i < n; i++) { const q = L.get(k(de[i * 3], de[i * 3 + 1], de[i * 3 + 2])); if (q) a.set(q, i * 4); } g.setAttribute('tras', new T.BufferAttribute(a, 4));
}
/** Cambia de tela sin rehacer la pieza: cada color, por el suyo. */
function tine(o, M) {
  if (!o) return; const a = o.geometry.attributes.color, de = (o.userData.deSiempre ??= a.array.slice()), c = new T.Color(), k = (r, g, b) => `${r.toFixed(4)} ${g.toFixed(4)} ${b.toFixed(4)}`, L = new Map(Object.entries(M).map(([h, q]) => { c.set(h); const n = k(c.r, c.g, c.b); c.set(q); return [n, [c.r, c.g, c.b]]; }));
  a.array.set(de); if (L.size) for (let i = 0; i < de.length; i += 3) { const q = L.get(k(de[i], de[i + 1], de[i + 2])); if (q) a.array.set(q, i); } a.needsUpdate = true;
}

// Las 21 franjas del barco van en el mismo atributo que ya hace ondear la lona.
// Guardamos únicamente los índices de vela para que el cambio de fecha respete las metas.
function franjas(pano, de, nuevo) {
  if (!pano) return null;
  const {color,fibra}=pano.geometry.attributes;
  const origen=pano.userData.tinta ??= color.array.slice();
  color.array.set(origen);
  color.needsUpdate=true;
  if (!JUEGOS[de] && !nuevo) return null;
  const ids=Array.from({length:21},()=>[]);
  for(let i=0;i<fibra.count;i++) {
    if (fibra.getX(i)!==M.vela) continue;
    const n=Math.round(1000*fibra.getZ(i))-1;
    if (n>=0 && n<21) ids[n].push(i);
  }
  const c=new T.Color();
  const franjas=ids.map((l,i)=>{
    const j=Math.floor(i/7), n=i%7, original=[MAYOR,FOQUE,TRINQUETE][j][n];
    const [color,golpe]=NUEVO[sena(original,n+1)];
    return {l, de:new T.Color(JUEGOS[de]?.[j][n]??original), a:new T.Color(color), golpe, antes:-1};
  });
  const pinta=doce=>{
    let cambio=false;
    for (const f of franjas) {
      const k=paso(f.golpe,f.golpe+.32,doce);
      if (f.antes===k) continue;
      f.antes=k;
      c.copy(f.de).lerp(f.a,k);
      for (const i of f.l) color.setXYZ(i,c.r,c.g,c.b);
      cambio=true;
    }
    if (cambio) color.needsUpdate=true;
  };
  pinta(0);
  return nuevo?pinta:null;
}
const ARO=Math.PI*2, MASTIL=[palo[0],palo[2],palo[1],64.95], BAUPRES=[proa[0],proa[2],proa[1]];
const MOLINO=[EJE[0],PISOS.molino[2]], H={c:[20,12],r:[36,26],agua:8.2};
const tramosDe=nombre=>{
  const tramos=[];
  for(let i=0;i<camino.length;i++) {
    if (camino[i].que!==nombre) continue;
    const a=i;
    while(camino[i+1]?.que===nombre) i++;
    tramos.push([a,Math.min(i+1,camino.length-1)]);
  }
  return tramos;
};
const largoDe=([a,b])=>largos[b]-largos[a];
function enTramo([a,b],t,l,h) {
  const s=mezcla(largos[a],largos[b],t);
  const {p}=enLargo(s);
  const d=enLargo(Math.min(largos[b],s+.4)).p.sub(enLargo(Math.max(largos[a],s-.4)).p);
  const f=l/(Math.hypot(d.x,d.z)||1);
  return [p.x-d.z*f,p.y+PISA(s)+h,p.z+d.x*f];
}

const TOPE = [MASTIL[0], MASTIL[3] - 0.7, MASTIL[1] + 0.55], PUNTA = [BAUPRES[0], BAUPRES[2] + 0.1, BAUPRES[1] + 0.3], MOLI = [MOLINO[0] + 0.4, EJE[1] + 3.5, MOLINO[1] + 0.4], POPEL = [3.4, 40.2, -14.9];
/** Los cabos de arriba: del tope a la punta de proa, del pico al molino y del molino a la popa, por detrás de quien vigila y lejos de su bandera. [a, b, cuánto cuelga] */
const CABOS = [[TOPE, PUNTA, 0.5], [[MASTIL[0] - 11, MASTIL[2] + 15.1, MASTIL[1] + 1.5], MOLI, 0.9], [[MOLINO[0], EJE[1] + 3, MOLINO[1] + 0.35], POPEL, 0]];
/** Las amarras de tierra que se ven enteras: la de popa y la de la primera isla. */
const TIERRA=[[[71,altura(71,-28)+.91,-28],[71,25.2,-20.6],1.04],
  [[-23.4,altura(-23.4,24)+.91,24],[-18.6,18.6,16.4],1.04]];
/** La baranda de cada pasarela, del lado de quien mira: puntos parejos, cada `cada` metros. [x, y, z, hacia dónde mira] */
const barandas = (cada) => { const L = []; for (const [que, l, h] of [['muelle', 1.62, () => 0.72], ['amarra', 1.37, () => 1.06], ['rama', 1.58, () => 1.14], ['puente', 1.38, (t) => 2.5 - 1.55 * Math.sin(Math.PI * t)]]) for (const tr of tramosDe(que)) { const D = largoDe(tr); if (D < 4) continue; const n = Math.max(2, Math.round(D / cada)); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, w = camino[Math.round(mezcla(tr[0], tr[1], t))].w, s = w.z >= 0 ? 1 : -1, p = enTramo(tr, t, l * s, h(t)), u = enTramo(tr, Math.min(1, t + 0.02), l * s, 0), v = enTramo(tr, Math.max(0, t - 0.02), l * s, 0); L.push([...p, -Math.atan2(u[2] - v[2], u[0] - v[0]) + (u[0] < v[0] ? Math.PI : 0), que]); } } return L; };
const PANOS = [[12.4, 1.7, 4.6], [20, 1.5, 5], [34.1, 1.3, 4], [47.05, 1.5, 4.6], [53.4, 1.7, 4]];
/** De clavo a clavo. */
const cuerda = (m, a, b, cae, dibuja = true) => { const en = (t) => [mezcla(a[0], b[0], t), mezcla(a[1], b[1], t) - cae * 4 * t * (1 - t), mezcla(a[2], b[2], t)]; if (dibuja) { const h = m.hueso; m.hueso = h >= 10 ? 10 : 0; m.tubo(Array.from({ length: 9 }, (_, i) => en(i / 8)), 0.045, '#5a4632', { n: 3, tramos: 14, tapas: false }); m.hueso = h; } return en; };
const largo = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const HOJA = (() => { const s = new T.Shape(); s.moveTo(-0.5, 0); s.lineTo(-0.5, -0.9); for (let i = 0; i < 4; i++) { s.lineTo(-0.5 + i * 0.25 + 0.125, -1.08); s.lineTo(-0.5 + (i + 1) * 0.25, -0.9); } s.lineTo(0.5, 0); s.closePath(); const p = new T.Path(); [[0, -0.2], [0.24, -0.5], [0, -0.8], [-0.24, -0.5]].forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath(); s.holes.push(p); return new T.ShapeGeometry(s); })();
const PICO = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-0.46, 0, 0, 0, -1.15, 0, 0.46, 0, 0], 3)); g.computeVertexNormals(); return g; })();
/** Una banderola de señales: cuadro partido en dos o con su cruz, como las de los barcos. */
function senal(m, q, a, b, i, s) { const k = i % 3; if (k === 0) { for (const l of [-1, 1]) m.pon(new T.PlaneGeometry(0.5, 0.86).translate(l * 0.25, -0.46, 0), l > 0 ? a : b, { ...q, s }); } else if (k === 1) { for (const l of [0, 1]) m.pon(new T.PlaneGeometry(1, 0.43).translate(0, -0.245 - l * 0.43, 0), l ? a : b, { ...q, s }); } else { m.pon(new T.PlaneGeometry(1, 0.86).translate(0, -0.46, 0), a, { ...q, s }); m.pon(new T.CircleGeometry(0.25, 10).translate(0, -0.46, 0.03), b, { ...q, s }); } }
/** Lo que va prendido: de día es papel o cáscara; al caer la noche alumbra por dentro. */
const con = (m, h, f) => { const antes = m.hueso; m.hueso = h; f(); m.hueso = antes; };
/** Una hilera de lo que sea por un cabo. */
const hilera = (m, [a, b, cae], cada, f, dibuja = true) => { const en = cuerda(m, a, b, cae, dibuja), n = Math.max(2, Math.round(largo(a, b) / cada)), rz = Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0])) * Math.sign(b[0] - a[0] || 1); for (let i = 0; i < n; i++) { const [x, y, z] = en((i + 0.5) / n); f(x, y, z, i, rz, n); } };
/** Un paño que cuelga de la borda: el fondo, dos franjas y la punta en pico. Lo de abajo se mece. */
function pano(m, [x, y, z, ry, w, h], [fondo, franja, filo], tres = false) {
  m.en({ x, y, z, ry }, () => {
    con(m, 0, () => { m.cil(0.08, 0.08, w + 0.5, '#e8b64a', { rz: Math.PI / 2, n: 6 }); for (const l of [-1, 1]) m.esfera(0.15, '#ffd873', { x: l * (w / 2 + 0.28), n: 6 }); });
    const N = 6, tira = (x0, x1, c) => { const p = [], q = []; for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N, Y = (u, t) => -t * h + (t === 1 ? -(1 - Math.abs(u) / (w / 2)) * w * 0.42 : 0); for (const [a, t] of [[x0, t0], [x0, t1], [x1, t1], [x0, t0], [x1, t1], [x1, t0]]) { p.push(a, Y(a, t), 0.05); q.push(t); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, c); m.partes.at(-1).attributes.hueso.array.set(q); };
    const f = tres ? w * 0.18 : w * 0.36, e = w / 2; if (tres) { tira(-e, -f, franja); tira(-f, 0, fondo); tira(0, f, fondo); tira(f, e, franja); } else { tira(-e, -f, franja); tira(-f, -f + 0.07, filo); tira(-f + 0.07, 0, fondo); tira(0, f - 0.07, fondo); tira(f - 0.07, f, filo); tira(f, e, franja); }
  });
}
const enLaBorda = (x) => { const y = cubierta(x) - 1.15, z = Math.max(frente(x, y) ?? 0, frente(x, y - 1.4) ?? 0); return [x, y, z + 0.42, 0]; };
const panos = (m, telas, tres = false) => PANOS.forEach(([x, w, h], i) => pano(m, [...enLaBorda(x), w, h], telas[i % telas.length], tres));
/** Un gallardete largo que se va al viento, a la derecha. */
function cinta(m, x, y, z, [a, b], L, R = 0.46) { const N = 8, h0 = m.hueso >= 10 ? 10 : 0; for (const [l, c] of [[1, a], [-1, b]]) { const p = [], q = []; for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; for (const [t, u] of [[t0, 0], [t1, 0], [t1, l], [t0, 0], [t1, l], [t0, l]]) { p.push(x + t * L, y - t * t * L * 0.1 + u * R * (1 - t * 0.9), z); q.push(h0 + t); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, c); m.partes.at(-1).attributes.hueso.array.set(q); } }
/** Una corona: el aro verde y lo suyo encima, flores de papel o moños y bolas. */
function coronon(m, x, y, z, ry, r, colores, mono = '') {
  const az = semilla(Math.round(Math.abs(x) * 13 + y * 7)); m.en({ x, y, z, ry }, () => { m.pon(new T.TorusGeometry(r, r * 0.27, 6, 18), ['#1f5a38', '#3a8a52']); for (let i = 0; i < 14; i++) { const a = (i / 14) * ARO; m.pon(new T.IcosahedronGeometry(r * mezcla(0.17, 0.26, az()), 0), colores[i % colores.length], { x: Math.cos(a) * r, y: Math.sin(a) * r, z: r * 0.24, rz: az() * 6 }); }
    if (mono) { for (const l of [-1, 1]) m.pon(new T.ConeGeometry(r * 0.3, r * 0.62, 7), mono, { x: l * r * 0.32, y: -r * 0.98, z: r * 0.36, rz: l * 1.45 }).pon(new T.BoxGeometry(r * 0.2, r * 0.85, 0.05), mono, { x: l * r * 0.2, y: -r * 1.45, z: r * 0.3, rz: l * 0.24 }); m.esfera(r * 0.17, '#ffd873', { y: -r * 0.98, z: r * 0.42, n: 8 }); } });
}
/** Un farolito de papel con luz, colgado de su asa o puesto en un palo. */
function farolito(m, lu, x, y, z, c, i, s = 1) { con(m, m.hueso >= 10 ? 13 : 3, () => (i % 3 === 0 ? m.pon(new T.OctahedronGeometry(0.5 * s, 0), [c, '#fff0c0'], { x, y, z, sy: 1.14 }) : m.pon(new T.CylinderGeometry(0.37 * s, 0.31 * s, 0.82 * s, i % 3 === 1 ? 6 : 4), [c, '#fff0c0'], { x, y, z, ry: i }))); m.cil(0.13 * s, 0.3 * s, 0.13 * s, '#6b4a33', { x, y: y + 0.48 * s, z, n: 6 }).cil(0.31 * s, 0.22 * s, 0.11 * s, '#6b4a33', { x, y: y - 0.46 * s, z, n: 6 }); lu?.push([x, y, z, 0.1, '#ffa040', 24 * s]); }
/** Un ayote con su cara de luz. */
function ayote(m, lu, x, y, z, ry, r) {
  m.en({ x, y, z, ry }, () => { for (let i = 0; i < 7; i++) { const a = (i / 7) * ARO; m.pon(new T.IcosahedronGeometry(1, 1), i % 2 ? '#ef7d22' : '#f8953a', { x: Math.cos(a) * r * 0.42, y: r * 0.72, z: Math.sin(a) * r * 0.42, sx: r * 0.62, sy: r * 0.76, sz: r * 0.62 }); } m.cil(r * 0.09, r * 0.14, r * 0.5, '#5f8a3c', { y: r * 1.6, rz: 0.25, n: 5 });
    con(m, 3, () => { for (const l of [-1, 1]) m.pon(new T.CircleGeometry(r * 0.25, 3).rotateZ(Math.PI / 2), '#ffd257', { x: l * r * 0.36, y: r * 0.95, z: r * 1.04 }); m.pon(new T.CircleGeometry(r * 0.42, 9, Math.PI, Math.PI), '#ffd257', { y: r * 0.62, z: r * 1.05 }); }); }); lu.push([x + Math.sin(ry) * r, y + r * 0.8, z + Math.cos(ry) * r, 0.06, '#ff9a34', 48 * Math.min(1, r)]);
}
/** Una palma alzada: el nervio curvo y sus hojas. */
function palmon(m, x, y, z, ry, s) { const en = (t) => [t * t * 1.5 * s, (t * 5.2 - t * t * 1.1) * s, 0]; m.en({ x, y, z, ry }, () => { m.tubo([0, 0.25, 0.5, 0.75, 1].map(en), (t) => 0.1 * s * (1 - t * 0.7), '#8a9a3e', { n: 4, tramos: 8 }); for (let i = 3; i < 15; i++) for (const l of [-1, 1]) { const t = i / 15, [a, b] = en(t), L = (1.5 - Math.abs(t - 0.5) * 1.3) * s; m.pon(new T.ConeGeometry(0.13 * s, L, 3).translate(0, L / 2, 0), ['#6f9a3a', '#d8cf78'], { x: a, y: b, rz: -t * 0.7 - l * 0.95, rx: l * 0.25, sz: 0.4 }); } }); }
/** Una vela de cera con su llama. */
const vela = (m, x, y, z, s = 1, h = 3) => { m.cil(0.11 * s, 0.11 * s, 0.5 * s, '#fff6e2', { x, y: y + 0.25 * s, z, n: 6 }); con(m, h, () => m.pon(new T.OctahedronGeometry(0.13 * s, 0), ['#ffd257', '#fff0c0'], { x, y: y + 0.68 * s, z, sy: 1.7 })); };
/** Una flor de cempasúchil, gorda. */
const flor = (m, x, y, z, r, c, i) => m.pon(new T.IcosahedronGeometry(r, 0), c, { x, y, z, ry: i * 1.7, rx: i });
/** Por la orilla del camino, de la plaza al muelle. `atras`: del lado del monte, para lo alto; lo de delante es bajo y nunca tapa a quien sube. */
function porElCamino(cada, atras, f) { let s = cada * 0.6, ant = null, i = 0; for (const q of camino) { if (ant) s += q.p.distanceTo(ant); ant = q.p; if (q.que || q.p.y > 9.8 || q.p.z > 97 || q.p.z < 41 || s < cada) continue; s = 0; const l = (q.w.z < 0 ? 1 : -1) * (atras === true || (atras === 2 && i % 2) ? 1 : -1), x = q.p.x + q.w.x * 2.35 * l, z = q.p.z + q.w.z * 2.35 * l; f(x, altura(x, z), z, i++); } }
/** La alfombra de aserrín, de la plaza al muelle: una sola. Las orillas quedan libres: ahí se ven las losas y los faroles. */
function alfombra(m) {
  const q0 = camino[0], DIR = new T.Vector3().subVectors(camino[1].p, q0.p).setY(0).normalize(), c = new T.CubicBezierCurve3(new T.Vector3(-29, 0.2, 105.45), new T.Vector3(-25, 0.2, 105.4), new T.Vector3(q0.p.x, 0.2, q0.p.z).addScaledVector(DIR, -4), q0.p.clone());
  const C = [...Array.from({ length: 12 }, (_, i) => { const t = i / 12, d = c.getTangent(t), l = Math.sign(q0.w.x * -DIR.z + q0.w.z * DIR.x) || 1; return { p: c.getPoint(t), w: new T.Vector3(-d.z * l, 0, d.x * l).normalize(), k: (q0.k??0)*t }; }), ...camino.slice(0, camino.findIndex((q) => q.que))], W = 1.06, F = 8, p = [], col = [], k0 = new T.Color(); let s = 0, ant = null;
  const tinta = (u, v) => { const a = Math.abs(u), k = ((v % 5.2) + 5.2) % 5.2, d = Math.abs(k - 2.6), o = Math.floor(v / 5.2) % 2; if (a > 0.8) return Math.floor(v / 0.65) % 2 ? '#f3c63a' : '#7a4bb0'; if (a > 0.66) return '#fbf4e2'; const r = a * 2.1 + d * 0.72; return r < 0.42 ? '#ffd23f' : r < 0.95 ? (o ? '#d8413a' : '#e76aa8') : r < 1.3 ? '#fbf4e2' : r < 1.75 ? (o ? '#3f7fd0' : '#7d4fb0') : d > 2.2 ? '#fbf4e2' : '#2f9a5a'; };
  const L = []; for (const q of C) { if (ant) s += q.p.distanceTo(ant); ant = q.p; L.push([q, s]); } const en = (i, t, u) => { const [a, sa] = L[i], [b, sb] = L[i + 1], K = (k) => mezcla(a.p[k], b.p[k], t) + mezcla(a.w[k], b.w[k], t) * u * W; return [K('x'), mezcla(a.p.y + (a.k??0) * u * W, b.p.y + (b.k??0) * u * W, t) + 0.3, K('z'), mezcla(sa, sb, t)]; };
  for (let i = 0; i + 1 < L.length; i++) { const n = Math.max(1, Math.round((L[i + 1][1] - L[i][1]) / 0.42)); for (let j = 0; j < n; j++) for (let f = 0; f < F * 2; f++) { const u0 = f / F - 1, u1 = (f + 1) / F - 1, A = en(i, j / n, u0), B = en(i, j / n, u1), D = en(i, (j + 1) / n, u0), E = en(i, (j + 1) / n, u1); for (const q of [A, D, E, A, E, B]) p.push(q[0], q[1], q[2]); k0.set(tinta((u0 + u1) / 2, A[3])); for (let k = 0; k < 6; k++) col.push(k0.r, k0.g, k0.b); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col));
}
/** El frente de una casita de aquí: su óculo y su alero, con la misma medida que la dibuja. */
function enCasas(m,f) {
  m.en({x:-17.4,y:22.6,z:12,ry:.35,s:1.22},()=>f(0));
  for (const [i,[x,y,z,w,d]] of [PISOS.dormitorioCoral,PISOS.dormitorioLila].entries()) {
    const s=w/4.31;
    m.en({x,y:y+.08,z:z+d/2+.1-2.02*s,s},()=>f(i+1));
  }
}
/** Una hilera de luces de colores por un cabo o por una baranda. */
const luz = (lu, L, r = 0.17, h = 6.5) => (x, y, z, i) => lu.push([x, y - 0.14, z, r, L[i % L.length], h]);
// ── El barco del puerto, con sus medidas: la cubierta en y = 0, el globo en y = 5.7. Todo lo suyo se mece con él. ──
const enBarco = (m, h, f) => m.en({ x: BARCO.x, y: BARCO.y, z: BARCO.z, s: BARCO.s }, () => con(m, h, f));
const PIEL = (t, g, sale = 0.05) => { const P = [[0, -1], [0.34, -0.95], [0.66, -0.78], [0.9, -0.46], [1, -0.05], [0.95, 0.38], [0.76, 0.72], [0.42, 0.93], [0, 1]]; let i = 0; while (i < 7 && P[i + 1][1] < t) i++; const u = (t - P[i][1]) / (P[i + 1][1] - P[i][1]), r = mezcla(P[i][0], P[i + 1][0], u) * 2.55 + sale; return [t * 6.6, 5.7 + Math.sin(g) * r, Math.cos(g) * r]; };
const PROAB = [[5.95, 0.55, 0.1], [6.55, 5.7, 0.1], 0.25], POPAB = [[-4.7, 0.75, 0.1], [-6.5, 5.4, 0.1], 0.25], BORDA = (f) => { for (let i = 0; i < 4; i++) f([-1.4 + i * 1.25, 0.6, 1.72 - Math.max(0, i - 1) * 0.16], [-0.15 + i * 1.25, 0.6, 1.72 - Math.max(0, i) * 0.17], i); };
/** Sus cabos, engalanados de la proa a la popa, y las colgaduras de la borda. */
function engalana(m, f, cada = 0.78) { enBarco(m, 10.75, () => { for (const c of [PROAB, POPAB]) hilera(m, c, cada, f); BORDA((a, b) => hilera(m, [a, b, 0.4], 0.42, (x, y, z, i) => f(x, y, z, i, 0, 0, true))); }); }
/** El asta de su cinta, en lo alto del timón de cola. */
const asta = (m) => m.cil(0.06, 0.07, 2.4, '#7a4a32', { x: -6.06, y: 8.95, z: 0, n: 5 }).esfera(0.15, '#ffd873', { x: -6.06, y: 10.2, z: 0, n: 6 });
const BOTEN = (m, f) => m.en({ x: BOTE.x, y: BOTE.y, z: BOTE.z, ry: 0.3 }, () => con(m, 20.5, f));
const cola = (m, L) => BOTEN(m, () => { const en = cuerda(m, [0, -1.1, 0.3], [0, -4.6, 0.3], 0, false); for (let i = 0; i < 6; i++) { const [x, y, z] = en((i + 0.5) / 6); m.pon(PICO, L[i % L.length], { x, y: y + 0.3, z, s: 0.72 }); } m.caja(0.05, 3.6, 0.05, '#e9c98b', { y: -2.8, z: 0.3 }); });
const ARMA = {
  // Navidad: luces de cabo a cabo, la estrella en la punta de proa y faroles de estrella por el camino. El barco trae los regalos y los baja en su canasta.
  navidad(m, lu, x) {
    const C = COLORES, G = ['#ffe2a0', '#fff4d6', '#ffd06a']; CABOS.forEach((c, i) => hilera(m, c, 0.98, luz(lu, i ? C : G, 0.19, 7))); TIERRA.forEach((c) => hilera(m, c, 1.5, luz(lu, G, 0.17), false)); barandas(0.95).forEach(([a, b, c], i) => lu.push([a, b - 0.12, c, 0.15, C[i % 5], 6.5]));
    panos(m, [[ROJOV, OROV, X], [PINO_, X, OROV]]); enCasas(m, () => { coronon(m, 0, 3.3, 2.06, 0, 0.62, [ROJOV, OROV], ROJOV); });
    porElCamino(8.6, true, (a, b, c, i) => { if (c > 92 && a < -8) return; /* delante del árbol, no */ m.cil(0.08, 0.11, 3.1, '#8a5634', { x: a, y: b + 1.5, z: c, n: 6 }); con(m, 3, () => estrella(m, 0.92, 0.42, 0.3, { x: a, y: b + 3.7, z: c, rz: (i % 2 ? 1 : -1) * 0.12 })); lu.push([a, b + 3.7, c, 0.05, i % 2 ? '#ffb040' : '#ff7a5a', 46]); });
    estrella(x.oro, 1.7, 0.72, 0.46, { x: PUNTA[0], y: PUNTA[1] + 1.2, z: PUNTA[2] + 0.2 }); x.halos.push([PUNTA[0], PUNTA[1] + 1.2, PUNTA[2] + 0.6, 6.5]); x.rayos.push([PUNTA[0], PUNTA[1] + 1.2, PUNTA[2] + 0.9, 6]);
    // El barco: su red de luces, la corona en la proa y los regalos sobre cubierta.
    const b = x.lb; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) { const t = -0.84 + (i + (j % 2) * 0.5) * 0.2, g = -0.75 + j * 0.42; if (Math.abs(t) > 0.92) continue; const [a, c, d] = PIEL(t, g, 0.1); b.push([a * BARCO.s, c * BARCO.s, d * BARCO.s, 0.17, C[(i + j) % 5], 6.5]); }
    for (const c of [PROAB, POPAB]) hilera(new Modelo(), c, 0.6, (p, q, r, i) => b.push([p * BARCO.s, q * BARCO.s, r * BARCO.s, 0.15, G[i % 3], 6.5]), false); BORDA((p, q) => hilera(new Modelo(), [p, q, 0.34], 0.5, (u, v, w, i) => b.push([u * BARCO.s, v * BARCO.s, w * BARCO.s + 0.05, 0.14, C[i % 5], 6]), false));
    enBarco(m, 10, () => { for (const [a, w, h, c, k, g] of [[0.35, 1.05, 1.15, ROJOV, OROV, 0.2], [1.5, 1.2, 0.9, '#3f8fe0', '#fff1dc', -0.1], [2.65, 0.85, 1.3, PINO_, OROV, 0.25]]) regalo(m, a, 0.06, 0.3, w, h, w * 0.9, c, k, g); regalo(m, 1.35, 0.98, 0.3, 0.72, 0.66, 0.66, OROV, ROJOV, 0.4); m.tubo([[1.9, 0.2, 1.4], [1.9, 2.5, 1.5], [1.9, 2.9, 2.2], [1.9, 2.8, 2.9]], 0.07, '#7a4a32', { n: 6, tramos: 8 }); });
    canasta(m);
  },
  // Semana Santa: velas moradas, palmas en las pasarelas y mantos en la borda. El jueves y el viernes, además, la alfombra sube hasta el muelle, el molino descansa, las cometas bajan y el barco casi no se mece.
  santa(m, _lu, _x, { calla }) {
    panos(m, [[MORA, X, '#4d2f72'], [MORO, X, MORA]]); alfombra(m);
    const ata = (tr, t, l, s, g) => { const [a, b, c] = enTramo(tr, t, l, -0.2); palmon(m, a, b, c, g, s); }; for (const q of ['muelle', 'amarra']) { const t = tramosDe(q)[0]; for (const l of [-1.75, 1.75]) ata(t, q === 'muelle' ? 0.02 : 0.03, l, 0.72, l > 0 ? 0.3 : Math.PI - 0.3); } palmon(m, MASTIL[0] - 1.6, MASTIL[2] - 0.4, MASTIL[1] + 1, Math.PI, 1.05); palmon(m, MASTIL[0] + 1.6, MASTIL[2] - 0.4, MASTIL[1] + 1, 0, 1.05);
    if (!calla) porElCamino(7.4, true, (a, b, c, i) => palmon(m, a, b - 0.1, c, i % 2 ? 0.4 : Math.PI - 0.4, 0.66));
    barandas(2.6).forEach(([a, b, c, g], i) => { if (i % 2) return; m.pon(new T.ConeGeometry(0.17, 0.42, 5), MORA, { x: a - 0.17, y: b, z: c + 0.1, rz: 1.4 }).pon(new T.ConeGeometry(0.17, 0.42, 5), MORA, { x: a + 0.17, y: b, z: c + 0.1, rz: -1.4 }); for (const l of [-1, 1]) con(m, 0.5, () => m.pon(new T.PlaneGeometry(0.16, 0.8).translate(0, -0.42, 0), MORO, { x: a + l * 0.12, y: b, z: c + 0.12, ry: g, rz: l * 0.14 })); });
    enBarco(m, 10, () => { for (const [a, g] of [[4.1, 0.2], [-4.3, Math.PI - 0.2]]) palmon(m, a, 0.2, 0.5, g, 0.6); }); manto(m, MORA, X);
  },
  // Pascua: todo de blanco, y flores.
  pascua(m) {
    const F = ['#fffaf0', '#ffd23f', '#f7b6cf', '#bfe3c4']; panos(m, [[X, OROV, '#fff0cf']]); barandas(0.8).forEach(([a, b, c], i) => flor(m, a, b - 0.05, c + 0.06, 0.24 + (i % 2) * 0.06, F[i % 4], i)); enCasas(m, () => coronon(m, 0, 3.3, 2.06, 0, 0.62, F)); hilera(m, CABOS[0], 1.25, (x, y, z, i, rz) => con(m, 0.75, () => m.pon(PICO, i % 2 ? X : OROV, { x, y, z, rz: rz * 0.5, s: 1.05 }))); engalana(m, (x, y, z, i) => m.pon(PICO, i % 2 ? X : OROV, { x, y, z, s: 0.62 }));
  },
  // Agosto: el barco-isla, empavesado como los barcos en día de fiesta: banderas de señales de proa a popa. Papel picado en las barandas y rehiletes en el camino. El bote del puerto da paseos.
  agosto(m) {
    const P = [NAR, AGUA, OROV, ROSA], S = (x, y, z, i, rz) => con(m, 0.7, () => senal(m, { x, y, z, rz: rz * 0.35 }, P[i % 4], i % 3 ? X : P[(i + 2) % 4], i, 1.28)); hilera(m, CABOS[0], 1.62, S); hilera(m, CABOS[1], 1.5, S); hilera(m, CABOS[2], 1.5, S); hilera(m, TIERRA[0], 1.9, S, false); hilera(m, TIERRA[1], 1.7, S, false);
    barandas(1.12).forEach(([a, b, c, g], i) => con(m, 0.75, () => m.pon(HOJA, [NAR, AGUA, OROV, ROSA, X][i % 5], { x: a, y: b, z: c + 0.08, ry: g, s: 1.02 }))); panos(m, [[AGUA, OROV, X], [NAR, OROV, X], [ROSA, '#ffe3ef', X], [OROV, X, ROJOV]]);
    porElCamino(6.2, 2, (a, b, c, i) => rehilete(m, a, b, c, [P[i % 4], X, P[(i + 1) % 4]], i % 2 ? 2.7 : 1.5)); enCasas(m, () => hilera(m, [[-2, 2.62, 2.02], [2, 2.62, 2.02], 0.3], 0.62, (x, y, z, i) => con(m, 0.6, () => m.pon(HOJA, P[i % 4], { x, y, z, s: 0.56 }))));
    engalana(m, (x, y, z, i, _r, _n, chico) => (chico ? m.pon(PICO, P[i % 4], { x, y, z, s: 0.5 }) : senal(m, { x, y, z }, P[i % 4], X, i, 0.8))); cola(m, P); enBarco(m, 10, () => { asta(m); cinta(m, -6, 9.7, 0, [ROSA, OROV], 3.6, 0.36); });
  },
  // Septiembre: azul y blanco, y farolitos de papel en las barandas, en el camino y sobre la laguna. La noche del 14 el globo del barco es el farolito más grande.
  patria(m, lu) {
    const F = ['#ffb43c', '#ff7a4a', '#ffe08a', '#ff9a5a', '#ff8fb0', '#ffd05a'], A = [AZU, X]; let j = 0; const S = (x, y, z, i, rz) => con(m, 0.75, () => m.pon(PICO, A[i % 2], { x, y, z, rz: rz * 0.5, s: 1.3 })); CABOS.forEach((c) => hilera(m, c, 1.25, S)); hilera(m, TIERRA[0], 1.7, S, false);
    barandas(2.7).forEach(([a, b, c]) => { m.caja(0.04, 0.34, 0.04, '#6b4a33', { x: a, y: b - 0.15, z: c + 0.12 }); farolito(m, lu, a, b - 0.86, c + 0.16, F[j % 6], j++, 0.92); }); panos(m, [[X, AZU, AZU]], true);
    porElCamino(4.4, 2, (a, b, c, i) => { const h = i % 2 ? 2.3 : 1.05; m.cil(0.08, 0.11, h, '#a8703f', { x: a, y: b + h / 2 - 0.1, z: c, n: 6 }); farolito(m, lu, a, b + h + 0.36, c, F[j % 6], j++); });
    for (const [u, v, i] of [[-0.62, 0.62, 0], [-0.36, 0.78, 1], [-0.12, 0.68, 2], [0.12, 0.8, 3], [0.36, 0.62, 4], [-0.8, 0.36, 5], [0.56, 0.44, 6]]) { const a = H.c[0] + H.r[0] * u, c = H.c[1] + H.r[1] * v; m.torno([[0, 0.05], [0.5, 0.05], [0.74, 0.32], [0.66, 0.34], [0, 0.18]], X, { x: a, y: H.agua, z: c, n: 9 }); farolito(m, lu, a, H.agua + 0.75, c, F[(i * 2) % 6], i * 3 + 1, 1.15); }
    engalana(m, (x, y, z, i, _r, _n, chico) => m.pon(PICO, A[i % 2], { x, y, z, s: chico ? 0.5 : 0.72 })); enBarco(m, 10, () => { for (const a of [-1.4, 0.4, 2.2]) farolito(m, null, a, -0.55, 1.95 - Math.max(0, a - 0.4) * 0.2, F[j % 6], j++, 0.8); });
  },
  // Los difuntos: cempasúchil en las barandas, coronas en la borda, ayotes con luz por el camino y velas en el muelle. El barco sale cargado de flores y enciende sus velas una por una, de popa a proa.
  difuntos(m, lu) {
    const F = [CEMPA, '#ffd23f', CEMPA, '#f6f0e6', '#ef7d22', MORO], P = [MORA, CEMPA, ROSA, X]; barandas(0.72).forEach(([a, b, c], i) => flor(m, a, b - 0.04, c + 0.08, 0.27 + (i % 2) * 0.07, F[i % 6], i));
    const S = (x, y, z, i, rz) => con(m, 0.72, () => m.pon(HOJA, P[i % 4], { x, y, z, rz: rz * 0.35, s: 1.22 })); hilera(m, CABOS[0], 1.42, S); hilera(m, CABOS[1], 1.4, S); hilera(m, CABOS[2], 1.4, S);
    PANOS.forEach(([x], i) => { const [a, b, c] = enLaBorda(x); coronon(m, a, b - 1.2, c + 0.1, 0, 1.06, F, i % 2 ? MORA : '#4d2f72'); }); enCasas(m, () => { coronon(m, 0, 3.3, 2.06, 0, 0.6, F); vela(m, 0.6, 1.02, 1.72, 0.7); vela(m, 1.05, 1.02, 1.72, 0.7); });
    let j = 0; porElCamino(7.2, 2, (a, b, c, i) => ayote(m, lu, a, b - 0.05, c, 0.1, 0.86 + (j++ % 3) * 0.12 + (i % 2) * 0.2)); { const t = tramosDe('muelle')[0], n = Math.round(largoDe(t) / 3.4); for (let i = 0; i < n; i++) for (const l of [-1.55, 1.55]) { const [a, b, c] = enTramo(t, i / n, l, 1.06); vela(m, a, b, c, 1.1); lu.push([a, b + 0.75, c, 0.04, '#ffb04a', 34]); } } { const t = tramosDe('amarra')[0]; for (const l of [-2.1, 2.1]) { const [a, b, c] = enTramo(t, 0.02, l, 0); ayote(m, lu, a, b - 0.1, c + 0.3, 0.1, 0.95); } }
    enBarco(m, 10, () => { const az = semilla(31); for (let i = 0; i < 62; i++) { const a = -0.5 + az() * 4.3, z = (az() * 2 - 1) * (1.45 - Math.max(0, a - 1.6) * 0.36); flor(m, a, 0.16 + (1 - Math.abs(z) / 1.6) * 0.72 * (1 - Math.abs(a - 1.6) / 3) + az() * 0.1, z, 0.25 + az() * 0.1, F[i % 6], i); } });
    enBarco(m, 10, () => { for (let i = 0; i < 9; i++) { const a = -3.9 + i * 0.97, z = 1.72 - Math.max(0, a - 1.2) * 0.38 - Math.max(0, -a - 2.6) * 0.1; m.cil(0.1, 0.1, 0.5, '#fff6e2', { x: a, y: 0.86, z, n: 6 }); con(m, 16, () => { m.pon(new T.OctahedronGeometry(0.17, 0), ['#ffd257', '#fff0c0'], { x: a, y: 1.3, z, sy: 1.7 }); m.partes.at(-1).userData.k = [i / 9, 0, 0]; }); } }); engalana(m, (x, y, z, i, _r, _n, chico) => (chico ? flor(m, x, y, z, 0.2, F[i % 6], i) : m.pon(HOJA, P[i % 4], { x, y, z, s: 0.74 })), 0.8);
  },
  // La fiesta de una meta: a toda gala. Velas naranja y oro, cintas en cada palo, luces doradas; el barco pone su cinta larga y el bote sube a verlo todo.
  meta(m, lu, x, { de }) {
    const G = ['#ffcf6a', '#fff0b8', '#ff8f3a']; if (!de) { CABOS.forEach((c) => hilera(m, c, 0.92, luz(lu, G, 0.2, 7))); TIERRA.forEach((c) => hilera(m, c, 1.4, luz(lu, G), false)); barandas(0.9).forEach(([a, b, c], i) => lu.push([a, b - 0.12, c, 0.16, G[i % 3], 6.5])); porElCamino(6.4, true, (a, b, c, i) => { const h = i % 2 ? 2.9 : 2.3; m.cil(0.08, 0.11, h, '#a8703f', { x: a, y: b + h / 2 - 0.1, z: c, n: 6 }); farolito(m, lu, a, b + h + 0.42, c, i % 2 ? '#ffd257' : '#fff0c0', 1, 1.12); for (const l of [-1, 1]) { const p = m.partes.length; con(m, 0, () => m.pon(new T.PlaneGeometry(0.17, 1.25, 1, 4).translate(0, -0.62, 0), l > 0 ? OROV : '#fff0cf', { x: a + l * 0.13, y: b + h - 0.12, z: c + 0.13, rz: l * 0.1 })); const q = m.partes[p].attributes; for (let k = 0; k < q.hueso.count; k++) q.hueso.setX(k, Math.max(0, (b + h - 0.12 - q.position.getY(k)) / 1.25) * 0.6); } }); } // nada naranja ni con forma de bandera: se confundía con las de los campamentos
    if (!de) panos(m, [[X, NAR, OROV], [OROV, X, NAR]]); cinta(m, MASTIL[0] + 0.4, MASTIL[3] - 1.4, MASTIL[1] + 0.9, [NAR, OROV], 9, 0.5); cinta(m, MOLI[0] - 0.4, MOLI[1] + 0.9, MOLI[2], [OROV, X], 5, 0.42);
    for (const c of [PROAB, POPAB]) hilera(new Modelo(), c, 0.55, (p, q, r, i) => x.lb.push([p * BARCO.s, q * BARCO.s, r * BARCO.s, 0.17, G[i % 3], 6.5]), false); BORDA((p, q) => hilera(new Modelo(), [p, q, 0.34], 0.46, (u, v, w, i) => x.lb.push([u * BARCO.s, v * BARCO.s, w * BARCO.s + 0.05, 0.15, G[i % 3], 6]), false)); enBarco(m, 10, () => { asta(m); cinta(m, -6, 9.6, 0, [NAR, OROV], 5.4, 0.42); cinta(m, 6.45, 0.62, 0.1, [OROV, X], 2.6, 0.3); }); cola(m, [NAR, OROV, X]);
  },
};
/** Un rehilete de papel en su vara: cuatro aspas que giran con el aire. */
function rehilete(m, x, y, z, [a, b, c], h) { m.cil(0.05, 0.07, h, '#fff1da', { x, y: y + h / 2 - 0.1, z, n: 5 }).cil(0.13, 0.13, 0.1, '#ffce5a', { x, y: y + h, z: z + 0.2, rx: Math.PI / 2, n: 8 }); const g = new T.BufferGeometry(), p = []; for (let i = 0; i < 4; i++) { const q = (i * Math.PI) / 2, R = (u, v, w) => [u * Math.cos(q) - v * Math.sin(q), u * Math.sin(q) + v * Math.cos(q), w]; p.push(...R(0, 0, 0.06), ...R(0.78, 0.1, 0), ...R(0.62, 0.72, 0.03), ...R(0, 0, 0.06), ...R(0.62, 0.72, 0.03), ...R(0.1, 0.34, 0.16)); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); const col = new Float32Array(72), k = new T.Color(); for (let i = 0; i < 24; i++) { k.set(i % 6 > 2 ? b : Math.floor(i / 6) % 2 ? a : c); k.toArray(col, i * 3); } con(m, 4, () => m.pon(g, col, { x, y: y + h, z: z + 0.12 })); const e = []; for (let i = 0; i < 24; i++) e.push(p[i * 3], p[i * 3 + 1], x); m.partes.at(-1).userData.ks = e; }
/** El manto que cubre la borda del barco del puerto, del lado de la plaza. */
const manto = (m, fondo, franja) => enBarco(m, 10, () => { const p = [], q = [], col = [], k = new T.Color(), n = 14, en = (i, t) => { const a = -2.6 + (i / n) * 5.2; return [a, 0.66 - t * (0.95 + 0.16 * Math.abs(Math.sin((i / n) * Math.PI * 3.5))), 1.86 - Math.max(0, a - 0.7) * 0.29 + t * 0.06]; }; for (let i = 0; i < n; i++) for (const [t0, t1, c] of [[0, 0.16, franja], [0.16, 0.8, fondo], [0.8, 1, franja]]) { k.set(c); for (const [u, t] of [[i, t0], [i, t1], [i + 1, t1], [i, t0], [i + 1, t1], [i + 1, t0]]) { p.push(...en(u, t)); q.push(10 + t * 0.6); col.push(k.r, k.g, k.b); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(col)); m.partes.at(-1).attributes.hueso.array.set(q); });
/** La canasta de los regalos: baja del pescante, deja el suyo detrás de las casas y vuelve vacía. */
function canasta(m) { const marca = (f, k) => { const de = m.partes.length; f(); for (let i = de; i < m.partes.length; i++) m.partes[i].userData.k = k; }; enBarco(m, 15, () => { marca(() => { m.torno([[0, -0.9], [0.52, -0.9], [0.66, -0.3], [0.58, -0.3], [0.46, -0.8], [0, -0.8]], (_a, b) => (Math.floor(b * 9) % 2 ? '#c98a5a' : '#e0b07a'), { x: 1.9, y: 1.9, z: 2.9, n: 12 }); for (const l of [-1, 1]) m.tubo([[1.9 + l * 0.6, 1.6, 2.9], [1.9, 2.3, 2.9]], 0.035, '#e9c98b', { n: 4, tramos: 1 }); }, [0, 0, 1]); marca(() => regalo(m, 1.9, 1.12, 2.9, 0.78, 0.82, 0.74, ROJOV, OROV, 0.3), [0, 1, 1]); const p = [], g = new T.CylinderGeometry(0.035, 0.035, 0.5, 4, 1); m.pon(g, '#e9c98b', { x: 1.9, y: 2.53, z: 2.9 }); for (let i = 0; i < g.attributes.position.count; i++) p.push(0, 0, g.attributes.position.getY(i) < 0 ? 1 : 0); m.partes.at(-1).userData.ks = p; }); }

// (905) La plaza también se viste: banderines con los colores de la fecha, de farol en farol y del kiosco a la torre, sin pasar delante del reloj ni del letrero de la librería.
const ALTOS = [[-53.1, 8.7, 95.4], [-44.2, 8.6, 96.6], [-36.9, 6, 95.7], [-29.1, 5.9, 95.6], [-22.4, 5.9, 97.3]];
const enLaPlaza = (m, L) => ALTOS.slice(1).forEach((b, i) => hilera(m, [ALTOS[i], b, 0.5], 0.62, (x, y, z, k, rz) => con(m, 0.6, () => m.pon(PICO, L[k % 4], { x, y, z, rz: rz * 0.5, s: 0.6 }))));

export function fiestas(G) {
  let conBarco=null;
  const tela = mate({ side: T.DoubleSide }, {
    cabezaV: 'attribute float hueso; attribute vec3 ks; varying float vH, vEn; uniform float uHoraIslas, uCalla, uBote, uAirePuerto;',
    // hueso: las decenas dicen con quién se mueve (10, el barco del puerto; 20, el bote); lo demás, qué es (hasta 1.5, tela; 3, con luz; 4, rehilete; 5, la canasta; 6, las velas que se encienden por turno).
    vertice: `float q = floor(hueso/10. + .001), h = hueso - q*10.; vH = h; vEn = 1.;
      if (h > 0. && h < 1.5) { float f = uHoraIslas*1.35 - position.x*.5 + position.y*.7 + position.z*.3, k = h*h*uAirePuerto; transformed += normal*k*.17*(1. + sin(f)); transformed.x += k*(.12 + .09*sin(f + 1.7)); transformed.y += k*.05*sin(f + .8); }
      else if (h > 3.5 && h < 4.5) { float g = -uHoraIslas*(1.5 + .5*sin(ks.z)) + ks.z; transformed.xy += vec2(ks.x*cos(g) - ks.y*sin(g), ks.x*sin(g) + ks.y*cos(g)) - ks.xy; }
      else if (h > 4.5 && h < 5.5) { float c = mod(uHoraIslas, 40.), b = smoothstep(2., 13., c) - smoothstep(18., 27., c); transformed.y -= ks.z*b*9.8; transformed.y -= ks.y*step(15., c)*step(c, 30.)*60.; }
      else if (h > 5.5 && h < 6.5) { vEn = smoothstep(ks.x*15. + 1., ks.x*15. + 2.4, mod(uHoraIslas, 48.))*(1.-smoothstep(45.,47.5,mod(uHoraIslas,48.))); }
      if (q > .5 && q < 1.5) transformed.y += (sin(uHoraIslas*.62)*.34 + (position.x - ${BARCO.x.toFixed(1)})*.014*sin(uHoraIslas*.47 + 1.))*uAirePuerto;
      else if (q > 1.5) transformed.y += sin(uHoraIslas*.62 + 2.1)*.26*uAirePuerto + uBote;`,
    cabeza: 'varying float vH, vEn; uniform float uHoraIslas;',
    color: 'if (vH > 0. && vH < 1.5) diffuseColor.rgb *= 1. + .105*vH*sin(vMundo.x*2.6 + vMundo.y*.9 + uHoraIslas*1.3) + .07*sin(vMundo.x*76.)*sin(vMundo.y*72.)*(1.-smoothstep(.006,.04,fwidth(vMundo.y)));', // los pliegues
    brillo: 'if (vH > 5.5) outgoingLight = mix(diffuseColor.rgb*.34, diffuseColor.rgb*vec3(1.22,1.02,.78) + vec3(.10,.03,0.), vEn*(.35 + .65*uNoche)); else if (vH > 2.5 && vH < 3.5) outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1.22,1.02,.78) + vec3(.10,.03,0.), uNoche); else if (vH > 0.) outgoingLight += diffuseColor.rgb*vec3(1.,.72,.44)*uNoche*.42; else outgoingLight += diffuseColor.rgb*vec3(1.,.72,.44)*uNoche*.20;',
  });
  const suelta = () => { conBarco = null; for (const o of [...G.children]) { o.traverse((h) => { h.geometry?.dispose(); if (h.material && h.material !== tela) h.material.dispose(); }); G.remove(o); } };
  const arma = (nombre, q) => {
    const m = new Modelo(), oro = new Modelo(), lu = [], x = { oro, halos: [], rayos: [], lb: [] }; m.detalle = 0.8; m.hueso = 0; ARMA[nombre](m, lu, x, q);
    if (!q.calla && (nombre !== 'meta' || !q.de)) enLaPlaza(m, JUEGOS[nombre][4]); // en los días de silencio, ninguno; con meta y fiesta, los de la fiesta
    const ks = []; for (const p of m.partes) { const n = p.attributes.position.count, k = p.userData.k ?? [0, 0, 0]; if (p.userData.ks) ks.push(...p.userData.ks); else for (let i = 0; i < n; i++) ks.push(...k); }
    const g = new T.Group(), geo = m.geometria().setAttribute('ks', new T.Float32BufferAttribute(ks, 3)), o = new T.Mesh(geo, tela); o.receiveShadow = true; g.add(o);
    if (oro.partes.length) g.add(new T.Mesh(oro.geometria(), oroVivo())); if (lu.length) g.add(luces(lu)); if (x.halos.length) g.add(halos(x.halos, '#ffc860', 0.6)); if (x.rayos.length) g.add(destellos(x.rayos));
    if (x.lb.length) { conBarco = luces(x.lb); conBarco.position.set(BARCO.x, BARCO.y, BARCO.z); g.add(conBarco); }
    g.traverse((h) => h.layers.set(1)); return g;
  };
  return {
    pon({de,meta,calla,nuevo},pano,puerto) {
      suelta();
      const color=de||(meta?'meta':'');
      const pinta=franjas(pano,color,nuevo);
      if(nuevo) apunta(puerto);
      tine(puerto,tablaDe(color));
      if(de&&ARMA[de]) G.add(arma(de,{de,calla}));
      if(meta) G.add(arma('meta',{de}));
      return pinta;
    },
    mueve(reloj) {
      if(!conBarco) return;
      const c=U.uAirePuerto.value;
      conBarco.position.y=BARCO.y+Math.sin(reloj*.62)*.34*c;
      conBarco.rotation.z=.014*Math.sin(reloj*.47+1)*c;
    },
  };
}
