// (661) El camino es una costura. Cada mundo lo hace de lo suyo (calle, gradas, peñas, hielo, tablones, hierro, tela) y todo lleva la misma orilla de tela clara. Por esa orilla va el hilo:
// cosido y encendido hasta donde llegó «Tú»; de ahí para arriba, los agujeros de la aguja y el trazo de tiza.
import * as T from 'three';
import { ARO, piedra } from './canteria.js';
import { pisos, solido } from './forma.js';
import { mate, RUIDO, U } from './materiales.js';
import { HILADO } from './lumbres.js';
import { cuerda } from './ovillo.js';
import { altura, camino, largos } from './terreno.js';
import { enTramo, largoDe, LOSA, mece, ORILLA, sube } from './tramos.js';
import { mezcla, Modelo, semilla, tope } from './util.js';

// ── El camino del mundo remendado: una costura. Se cose en camino.js, después de la tela y antes de las piezas de remiendo-a. ──
// Cada mundo lo hace de lo suyo (calle, gradas, rocas, hielo, tablones, hierro, tela), y todo lleva la misma orilla de tela clara. Por esa orilla va el hilo de la abuela:
// cosido y encendido hasta donde llegó «Tú»; de ahí para arriba, los agujeros de la aguja y el trazo de tiza.
/** Qué se pisa en cada nodo: lo dice el punto del trazado que le queda más cerca. */
export const PISO = camino.map(({ p }) => { let d = 1e9, k = 'losa'; for (const [x, z, y, q] of pisos) { const e = Math.hypot(x - p.x, z - p.z, ((y ?? p.y) - p.y) * 1.4); if (e < d) [d, k] = [e, q]; } return k; });
/** De cada piso: [medio ancho, ancho de la orilla, tonos de lo que se pisa, tono de abajo, poste de la baranda, canto de su material (alto y tono)]. */
const PISOS = {
  losa: [1.3, 0.3, ['#e6d3a6', '#d6c08e', '#efdfba'], '#8f7f5c', '#6e4a2e', [0.36, '#c9b588']],
  calle: [1.68, 0.4, ['#3f4854'], '#4a525c', '#2f3a44', [0.55, '#8d979c']],
  grada: [1.36, 0.3, ['#b07850', '#a56d46', '#bd8860'], '#6a3018', '#8a5a34', null],
  roca: [1.3, 0.2, ['#8f8fd0', '#7d7dc0', '#a3a3de'], '#2a2b58', '#6e4a2e', null],
  hielo: [1.32, 0.26, ['#8fd3ea', '#a9e0f1', '#74c3e0'], '#2f6f98', '#3d7f9e', null],
  tabla: [1.3, 0.2, ['#a5764a', '#b98a55', '#956840', '#8a5f3a'], '#5b3b28', '#6e4a2e', null],
  cuero: [1.3, 0.28, ['#7a4a2c', '#86532f', '#6f4226'], '#4a2c1a', '#e9b95a', [0.78, '#7d4b2c']],
  hierro: [1.3, 0.26, ['#55665f', '#4b5a56', '#61736b'], '#2b3733', '#41524d', [0.82, '#4a5d56']],
  cadena: [1.25, 0.1, ['#8a5f3a', '#a5764a', '#7a5232'], '#3b5a50', '#e9b95a', null],
  tela: [1.22, 0.26, ['#1d6b4a', '#23774f', '#185c3f'], '#0e3b29', '#e9b95a', null],
  luz: [1.15, 0.2, ['#f0dfb6'], '#1fae74', '#c9ffe2', null],
};
/** De qué lado va el hilo: del que mira al valle. Solo cambia en las vueltas, y ahí cruza el camino como una puntada larga. */
const LADO = (() => { let l = 1; const r = camino.map((c) => { if (c.w.z * l < -0.38) l = -l; return l; }); return r.map((_, i) => { let s = 0; for (let j = -3; j <= 3; j++) s += r[Math.max(0, Math.min(r.length - 1, i + j))]; return s / 7; }); })();
/** Dónde está el camino a `s` metros: entre qué nodos. */
const nodoDe = (s) => { let i = 1; while (i < largos.length - 1 && largos[i] < s) i++; return [i - 1, tope((s - largos[i - 1]) / (largos[i] - largos[i - 1] || 1))]; };
/** El borde de afuera a `s` metros: `fuera`, metros más allá de la orilla; `sube`, sobre lo que se pisa. */
export const enOrilla = (s, fuera = 0, alza = 0) => {
  const [i, t] = nodoDe(s), a = camino[i], b = camino[i + 1], M = (j) => PISOS[PISO[j]][0] + PISOS[PISO[j]][1] + fuera, l0 = LADO[i] * M(i), l1 = LADO[i + 1] * M(i + 1), cruza = 1 - Math.abs(mezcla(LADO[i], LADO[i + 1], t)), y = alza * (1 - cruza) + cruza * 0.42;
  return [mezcla(a.p.x + a.w.x * l0, b.p.x + b.w.x * l1, t), mezcla(a.p.y, b.p.y, t) + y, mezcla(a.p.z + a.w.z * l0, b.p.z + b.w.z * l1, t), mezcla(a.w.x, b.w.x, t) * Math.sign(LADO[i] || 1), mezcla(a.w.z, b.w.z, t) * Math.sign(LADO[i] || 1)];
};
/** Cuánto hay debajo de la orilla: hasta el suelo, o hasta donde ya es puro aire. */
const hondura = (x, y, z, max = 6) => { for (let d = 0.4; d < max; d += 0.4) if (y - d < altura(x, z) || solido(x, y - d, z) < 0.1) return d; return max; };
/** Cómo se enciende el camino: de día cada piso sigue siendo de lo suyo, y la piedra tibia apenas lo entibia; y la orilla de tela se tiñe del hilo, de noche, hasta donde llegó «Tú». */
export const MECE = mece({
  deDia: '*mix(mix(.02, .46, smoothstep(.10, .32, diffuseColor.g)), mix(.24, 1., smoothstep(.12, .34, diffuseColor.g)), uNoche)', viva: 'mix(.13, .62, smoothstep(.16, .40, diffuseColor.g))', brasa: '.03', canto: 'mix(.12, .75, uNoche)',
  // (862) De qué es cada cosa: el asfalto, con su grano, sus grietas y sus remiendos de mezclilla; la orilla, fruncida; y lo demás, con algo de fieltro.
  losa: `if (vHueso == 0.) diffuseColor.rgb *= .80 + .32*fbm(vMundo.xz*2.7 + vMundo.y*2.1);
    if (esOrilla) { float h = fract(vPiso*1.35); diffuseColor.rgb *= (.72 + .32*smoothstep(.0, .24, h)*smoothstep(1., .76, h))*(.92 + .12*ruido(vMundo.xz*19.)); }
    if (esLosa && diffuseColor.b > diffuseColor.r && diffuseColor.r < .07) {
      vec3 P = vMundo; float g = fbm(P.xz*.8), le = distance(cameraPosition, P), cer = smoothstep(60., 20., le), v = 1. - abs(2.*ruido(P.xz*.55 + ruido(P.xz*1.9)*.5) - 1.); vec3 c = mix(vec3(.050,.056,.070), vec3(.105,.112,.128), g)*(1. + (ruido(P.xz*31.) - .5)*.95*cer); c *= 1. - .55*smoothstep(.965, .99, v)*smoothstep(.42, .60, g);
      vec2 q = mat2(.8, -.6, .6, .8)*P.xz/3.1, i = floor(q), f = (fract(q) - .5 - (azar2(i) - .5)*.2)*3.1; float a = azar1(i + 3.), b = max(abs(f.x) - .62 - a*.3, abs(f.y) - .5 - .3*azar1(i)), si = step(.60, a);
      vec3 te = mix(vec3(.055,.105,.200), vec3(.135,.200,.310), azar1(i + 8.))*(.86 + .28*step(.5, fract((f.x + f.y)*5.))*cer); c = mix(c, c*.55, si*smoothstep(.10, .0, abs(b))); c = mix(c, te, si*smoothstep(.02, -.02, b)); float w = abs(f.x) - .62 - a*.3 > abs(f.y) - .5 - .3*azar1(i) ? f.y : f.x, an = max(.03, le*.0011); c = mix(c, vec3(.90,.80,.55), si*smoothstep(an, an*.4, abs(b + .13))*mix(.5, step(.42, fract(w*2.6)), cer)*mix(.22, .9, cer));
      diffuseColor.rgb = c; }
    `,
  orilla: 'if (esOrilla) { float en = step(vPiso, uTu + 1.6); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(.72,1.,.86), en*.6); outgoingLight = mix(outgoingLight*mix(vec3(1.), vec3(.80,1.02,.90), en), outgoingLight*.8 + vec3(.05,.62,.36)*(.55 + .45*cerca), en*uNoche*.75); }\n    ',
});
/** El tramo del puente de luz, de pie a pie. */
export const DE_LUZ = (() => { const a = PISO.indexOf('luz'), b = PISO.lastIndexOf('luz'); return [Math.max(0, a - 1), Math.min(camino.length - 1, b + 1)]; })();
/** El camino a `s` metros: dónde, hacia dónde y cuánto sube. */
export const enS = (s) => { const [i, t] = nodoDe(s), a = camino[i], b = camino[i + 1]; return { i, x: mezcla(a.p.x, b.p.x, t), y: mezcla(a.p.y, b.p.y, t), z: mezcla(a.p.z, b.p.z, t), wx: mezcla(a.w.x, b.w.x, t), wz: mezcla(a.w.z, b.w.z, t), tx: a.t.x, tz: a.t.z, cu: sube(a, i), ry: Math.atan2(a.t.x, a.t.z), rx: Math.atan2(-a.t.z, a.t.x), l: LADO[i] < 0 ? -1 : 1, vira: Math.abs(LADO[i]) < 0.9 }; };
/** Los tramos seguidos del mismo piso; cada uno pisa un nodo del que sigue, para que no quede rendija. */
const TRAMOS = (() => { const r = []; for (let i = 0; i < camino.length; i++) { if (r.length && PISO[i] === r.at(-1).k) r.at(-1).I.push(i); else { r.at(-1)?.I.push(i); r.push({ k: PISO[i], I: [i] }); } } return r; })();
/** Un arco de puente: entre pie y pie, con su hueco. `an`, de pie a pie; `h`, hasta el suelo; `pie`, lo que ocupa cada pie. */
const arcada = (an, h, pie, arriba, punta) => { const s = new T.Shape(), a = an / 2 + 0.03, b = an / 2 - pie; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, -h); s.lineTo(b, -h); const y = Math.max(-h, -arriba - b * 1.1); s.lineTo(b, y); if (punta) { s.quadraticCurveTo(b * 0.8, -arriba - b * 0.25, 0, -arriba); s.quadraticCurveTo(-b * 0.8, -arriba - b * 0.25, -b, y); } else s.bezierCurveTo(b, -arriba + b * 0.12, -b, -arriba + b * 0.12, -b, y); s.lineTo(-b, -h); s.lineTo(-a, -h); return s; };
/** (783) El eje del paso de cebra corta la calle a 34,70 m del arranque.
 * Las seis rayas siguen su pendiente y el bombeo del asfalto. */
const CRUCE = 34.698;
export function cebra(m) {
  for (let i = 0; i < 6; i++) {
    const g = new T.BoxGeometry(2.3, .04, .3, 4), p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const e = enS(CRUCE - p.getX(k)), d = (i - 2.5) * .55 + p.getZ(k);
      const piso = e.y + .1 - .04 * Math.abs(d) / PISOS.calle[0];
      p.setXYZ(k, e.x - e.wx * d, piso + p.getY(k), e.z - e.wz * d);
    }
    g.computeVertexNormals();
    m.pon(g, '#fbf3dd');
  }
}

// Se conserva cada marca amarilla y se reparte la distancia entre las vecinas.
const dejaPaso = d => d < 0 ? -.32 * tope((d + 4) / 2) : 1.84 * tope(1 - d / 11);

export function senda(m) {
  const az = semilla(617), liga = m.detalle < 1, CREMA = '#ecdcb4', TAPA = '#fff6e2', suelto = (k) => k === 'roca' || k === 'cadena' || k === 'luz';
  const malla = (p, ix, color, hu) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); m.pon(g, color); m.partes.at(-1).attributes.hueso.array.set(hu); };
  const cinta = (I, f, color, hu = -0.8) => { if (I.length < 2) return; const p = [], ix = [], q = []; I.forEach((i, k) => { const c = camino[i], h = typeof hu === 'number' ? hu : hu(i); for (const [o, y] of f(i)) { p.push(c.p.x + c.w.x * o, c.p.y + y, c.p.z + c.w.z * o); q.push(h); } if (k) { const b = k * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } }); malla(p, ix, color, q); };
  for (const { k, I } of TRAMOS) {
    const [M, O, C, bajo, poste, canto1] = PISOS[k], L0 = largos[I[0]], L1 = largos[I.at(-1)], W = M + O, cada = (paso1, f, m0 = paso1 / 2) => { const n = Math.max(1, Math.round((L1 - L0) / paso1)), d = (L1 - L0) / n; for (let j = 0; j < n; j++) f(enS(L0 + m0 * (d / paso1) + j * d), L0 + m0 * (d / paso1) + j * d, d, j); };
    const giro = (l, q) => (l > 0 ? q : [q[1], q[0]]), hay = (x, y, z, h) => hondura(x, y, z, h + 0.6) > h;
    if (!suelto(k)) for (const l of [-1, 1]) {
      // La orilla de tela: una tira angosta del lado del valle; del lado del cerro, un vivo bajito. Debajo manda el material.
      const alta = (i) => tope((LADO[i] * l + 0.6) / 1.2), h = (i) => mezcla(0.12, 0.24, alta(i)), P0 = k === 'tabla' ? -0.06 : -0.2;
      cinta(I, (i) => giro(l, [[l * M, h(i)], [l * W, h(i)]]), TAPA, (i) => ORILLA(largos[i])); cinta(I, (i) => giro(l, [[l * W, h(i)], [l * W, P0]]), CREMA, (i) => ORILLA(largos[i])); cinta(I, (i) => giro(l, [[l * M, -0.1], [l * M, h(i)]]), '#cdbd94');
      if (canto1) { const [g, co] = canto1; cinta(I, (i) => giro(l, [[l * (W - 0.07), P0], [l * (W - 0.07), P0 - g]]), co, 0); const H = new Map(I.map((i) => { const c = camino[i], q = hondura(c.p.x + c.w.x * l * W, c.p.y - 0.4, c.p.z + c.w.z * l * W, 2.6); return [i, q > 2.4 ? g + 0.5 : g + 0.4 + q]; })); cinta(I, (i) => giro(l, [[l * (W - 0.07), P0 - g], [l * (W - 0.75), P0 - H.get(i)]]), bajo, 0); }
      if (k === 'hierro') { cinta(I, (i) => giro(l, [[l * (W + 0.1), -0.88], [l * (W + 0.1), -1.06]]), '#8fa39b', 0); cinta(I, (i) => giro(l, [[l * (W - 0.1), -0.86], [l * (W + 0.1), -0.88]]), '#a9bab2', 0); }
    }
    if (k === 'calle') { // asfalto con su raya
      cinta(I, () => [[-M, 0.06], [0, 0.1]], C[0], (i) => LOSA(largos[i])); cinta(I, () => [[0, 0.1], [M, 0.06]], C[0], (i) => LOSA(largos[i]));
      for (let s = L0 + .6; s < L1 - .8; s += 2.2) {
        const a = s + dejaPaso(s - CRUCE), e = enS(a);
        m.hueso = LOSA(a);
        // (864) Cada raya, una puntada larga y pareja: entra y sale del asfalto, y todas van en la misma línea.
        const p = [-.84, -.74, -.3, .3, .74, .84].map((d, i) => { const q = enS(a + d); return [q.x, q.y + (i % 5 ? .115 : .02), q.z]; });
        cuerda(m, p, .085, ['#e0ae34', '#ffd862'], { tramos: liga ? 5 : 8, n: liga ? 5 : 7, vuelta: .35 });
      }
      m.hueso = 0;
    } else if (k === 'roca') { // peñas sueltas que flotan, con aire entre una y otra: las amarra la soga
      cada(4.1, (e, s, _d, j) => { const g = az() * 3, r = 1.52 + az() * 0.14, h = 2.1 + az() * 1.8, y = e.y;
        m.pon(new T.CylinderGeometry(r * 0.98, r * 0.66, 0.95, 7, 1), ['#5f60ae', '#a3a4e6'], { x: e.x, y: y - 0.72, z: e.z, ry: g }).pon(new T.ConeGeometry(r * 0.68, h, 6, 1, true), ['#8584cf', '#34356e'], { x: e.x, y: y - 1.18 - h / 2, z: e.z, rx: Math.PI, ry: g }).pon(new T.OctahedronGeometry(0.34).scale(0.7, 1.5, 0.7), '#a9b8ff', { x: e.x + e.wx * e.l * r * 0.5, y: y - 1.5, z: e.z + e.wz * e.l * r * 0.5, rz: 0.4 });
        m.hueso = ORILLA(s); m.pon(new T.CylinderGeometry(r * 1.02, r, 0.3, 9, 1), CREMA, { x: e.x, y: y - 0.1, z: e.z, ry: g }); m.hueso = LOSA(s); m.pon(new T.CylinderGeometry(r * 0.8, r * 0.84, 0.14, 9, 1), C[j % 3], { x: e.x, y: y + 0.09, z: e.z, ry: g }); m.hueso = 0; });
    } else if (k !== 'luz') {
      const viga = k === 'tabla' || k === 'cadena', paso1 = viga ? 0.56 : k === 'hierro' ? 1.35 : k === 'hielo' ? 1.05 : 0.8;
      cada(paso1 * (liga ? 1.35 : 1), (e, s, d) => {
        const es = Math.abs(e.cu) > (k === 'tela' && e.y > 50 ? 0.08 : 0.36) && k !== 'cadena', al = es ? 0.36 + Math.abs(e.cu) * d : 0.3, vu = k === 'tabla' ? 0.3 + az() * 0.5 : k === 'cadena' ? 0.5 : -0.04, co = { x: e.x, y: e.y, z: e.z, ry: e.ry, rx: es ? 0 : -Math.atan(e.cu) }, dos = (n) => Math.round(n * 100) / 100;
        m.hueso = LOSA(s); m.pon(piedra(dos(Math.round((M * 2 + vu) * 10) / 10), Math.round(al * 10) / 10, dos(d - (viga ? 0.1 : k === 'hielo' ? 0.03 : 0.05) + (es ? 0.1 : 0)), k === 'hierro' ? 0.03 : 0.05, false, true), C[Math.floor(az() * C.length)], { ...co, y: e.y + 0.12 - Math.round(al * 10) / 20 + (k === 'tabla' ? (az() - 0.5) * 0.05 : 0) }); m.hueso = 0;
      });
      if (k === 'grada') { // sillares de arenisca, a tamaño, y su acueducto
        cada(1.55, (e, _s, d) => { const h = 0.8 + az() * 0.3; m.pon(piedra(Math.round((W * 2 + 0.08 + az() * 0.22) * 10) / 10, Math.round(h * 10) / 10, Math.round((d - 0.05) * 100) / 100, 0.08, false, true), ['#96603f', '#865236', '#a97350', '#77462d', '#9c6845'][Math.floor(az() * 5)], { x: e.x, y: e.y - 0.2 - Math.round(h * 10) / 20, z: e.z, ry: e.ry, rx: -Math.atan(e.cu) }); });
        cada(4.7, (e, _s, d, j) => { const h = hondura(e.x, e.y - 1.4, e.z, 12); if (h < 0.9 || h > 11) return; m.en({ x: e.x, y: e.y - 0.95, z: e.z, ry: e.rx }, () => m.placa(arcada(d, h + 1.8, 0.62, 0.65, false), 2.3, j % 2 ? '#81502f' : '#8c5936', { z: -1.15, bisel: 0.06, curva: 10 })); });
      }
      if (k === 'tabla') { for (const l of [-1, 1]) m.tubo(I.map((i) => { const c = camino[i]; return [c.p.x + c.w.x * l * (W - 0.3), c.p.y - 0.42, c.p.z + c.w.z * l * (W - 0.3)]; }), 0.2, '#6e4a2e', { n: 6, tramos: I.length * 2 }); cada(2.6, (e) => { for (const l of [-1, 1]) m.cil(0.17, 0.21, 2.6, '#5b3b28', { x: e.x + e.wx * l * (W - 0.25), y: e.y - 1.6, z: e.z + e.wz * l * (W - 0.25), n: 6, abierto: true }); }); }
      if (k === 'cuero') cada(1.05, (e) => m.pon(new T.SphereGeometry(0.17, 7, 4, 0, ARO, 0, Math.PI / 2), '#e9b95a', { x: e.x + e.wx * e.l * (W - 0.07), y: e.y - 0.6, z: e.z + e.wz * e.l * (W - 0.07), rx: Math.PI / 2, ry: Math.atan2(e.wx * e.l, e.wz * e.l) }));
      if (k === 'hierro') cada(0.95, (e, _s, _d, j) => { const x = e.x + e.wx * e.l * (W - 0.06), z = e.z + e.wz * e.l * (W - 0.06), g = Math.atan2(e.wx * e.l, e.wz * e.l); m.pon(new T.SphereGeometry(0.13, 6, 3, 0, ARO, 0, Math.PI / 2), '#e9c98a', { x, y: e.y - 0.54, z, rx: Math.PI / 2, ry: g }); if (j % 3 === 1) m.caja(0.16, 0.66, 0.14, '#8fa39b', { x, y: e.y - 0.54, z, ry: g }); });
      if (k === 'tela') for (const l of [-1, 1]) { // la tela cuelga en ondas, con su puntada de oro
        const p = [], ix = [], n = Math.max(2, Math.round((L1 - L0) / 0.32)); for (let j = 0; j <= n; j++) { const s = mezcla(L0, L1, j / n), e = enS(s), on = Math.abs(Math.sin((s * Math.PI) / 1.55)), W1 = l * (W - 0.05), W2 = l * (W - 0.1 + on * 0.1), q = [[W1, -0.2], [W2, -0.45 - on * 0.55]]; for (const [o, y] of giro(l, q)) p.push(e.x + e.wx * o, e.y + y, e.z + e.wz * o); if (j) { const b = j * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } } malla(p, ix, '#2a8a60', new Float32Array(p.length / 3)); cinta(I, (i) => giro(l, [[l * (W - 0.08), -0.5], [l * (W - 0.9), -0.95]]), bajo, 0); }
      // Ménsulas donde no hay nada debajo.
      if (k === 'hierro' || k === 'cuero' || k === 'losa' || k === 'tela') cada(2.4, (e) => { const x = e.x + e.wx * e.l * (W - 0.4), z = e.z + e.wz * e.l * (W - 0.4); if (hay(x, e.y - 0.9, z, 2) && solido(e.x - e.wx * e.l * 1.4, e.y - 1.7, e.z - e.wz * e.l * 1.4) < 0.6) m.tubo([[x, e.y - 0.95, z], [e.x - e.wx * e.l * 1.2, e.y - 2.4, e.z - e.wz * e.l * 1.2]], 0.2, k === 'hierro' ? '#5d6f69' : bajo, { n: 5, tramos: 1 }); });
    }
    if (k === 'luz') continue;
    // La baranda, solo donde hay vacío, y en cada mundo la suya: estacas, soga, hierro, clavos con su cincho, cordón de oro. La del hielo es de hielo (hieloDelCamino).
    const P = []; let R = []; for (let s = L0 + 0.5; s < L1 - 0.2; s += k === 'cadena' ? 2.1 : k === 'roca' ? 1.25 : k === 'grada' ? 1.2 : 2.4) { const e = enS(s), r = []; for (const l of k === 'cadena' || k === 'roca' ? [-1, 1] : [e.l]) { const o = l * (W - 0.18), x = e.x + e.wx * o, z = e.z + e.wz * o; if (!e.vira && (suelto(k) || hondura(x + e.wx * l * 0.9, e.y - 0.4, z + e.wz * l * 0.9, 3) > 2.2)) r.push([l, x, e.y, z]); } if (r.length) R.push(r); else if (R.length) { P.push(R); R = []; } } if (R.length) P.push(R);
    if (k === 'hielo') continue;
    for (const r of P) for (const l of [-1, 1]) { const q = r.map((e) => e.find((u) => u[0] === l)).filter(Boolean), une3 = (h, cae, g, co, n = 3) => { if (q.length > 1) m.tubo(q.flatMap(([, x, y, z], i) => (i < q.length - 1 && cae ? [[x, y + h, z], [mezcla(x, q[i + 1][1], 0.5), mezcla(y, q[i + 1][2], 0.5) + h - cae, mezcla(z, q[i + 1][3], 0.5)]] : [[x, y + h, z]])), g, co, { n, tramos: q.length * (cae ? 3 : 1), tapas: false }); };
      if (k === 'grada') { for (const [, x, y, z] of q) { const h = 0.95 + az() * 0.35, a = (az() - 0.5) * 0.16; m.cil(0.12, 0.14, h, '#8a5a34', { x, y: y + h / 2 + 0.05, z, n: 5, rz: a, abierto: true }).pon(new T.ConeGeometry(0.12, 0.3, 5), '#d9b98a', { x: x - Math.sin(a) * h * 0.5, y: y + h + 0.2, z, rz: a }); } une3(0.66, 0, 0.05, '#4a2c1a'); }
      else if (k === 'roca') { q.forEach(([, x, y, z], i) => { if (i % 3 === 1) m.cil(0.11, 0.14, 1.35, '#6e4a2e', { x, y: y + 0.68, z, n: 5, abierto: true }).esfera(0.17, '#d9bf88', { x, y: y + 1.36, z, n: 6 }); }); const po = q.filter((_, i) => i % 3 === 1); for (const h of [1.26, 0.68]) if (po.length > 1) m.tubo(po.flatMap(([, x, y, z], i) => (i < po.length - 1 ? [[x, y + h, z], [mezcla(x, po[i + 1][1], 0.5), mezcla(y, po[i + 1][2], 0.5) + h - 0.42, mezcla(z, po[i + 1][3], 0.5)]] : [[x, y + h, z]])), 0.085, '#d9bf88', { n: 4, tramos: po.length * 5, tapas: false }); }
      else if (k === 'hierro') { for (const [, x, y, z] of q) m.caja(0.17, 1.35, 0.17, poste, { x, y: y + 0.68, z }).esfera(0.16, '#e9c98a', { x, y: y + 1.44, z, n: 6 }); une3(1.24, 0, 0.075, '#8fa39b', 4); une3(0.74, 0, 0.05, '#6d7f79', 4); }
      else if (k === 'cuero') { for (const [, x, y, z] of q) m.cil(0.1, 0.13, 1, poste, { x, y: y + 0.55, z, n: 6, abierto: true }).pon(new T.SphereGeometry(0.2, 7, 5), '#f3cf6b', { x, y: y + 1.08, z }); une3(0.86, 0.1, 0.09, '#6b4226', 4); }
      else { for (const [, x, y, z] of q) { m.cil(0.09, 0.11, 1.3, poste, { x, y: y + 0.72, z, n: 5, abierto: true }).esfera(0.13, '#f3cf6b', { x, y: y + 1.4, z, n: 6 }); if (k === 'tela') m.pon(new T.ConeGeometry(0.11, 0.4, 5), '#e9b95a', { x, y: y + 1.0, z }); } une3(1.24, 0.19, 0.055, k === 'tela' ? '#f3cf6b' : '#fff3d8'); }
    }
  }
}
/** Lo que en el camino es de hielo: los costados, los arcos, la baranda y los carámbanos. Deja pasar la luz. Una llamada. */
export function hieloDelCamino() {
  const m = new Modelo(), az = semilla(233), [M, O] = PISOS.hielo, W = M + O; m.detalle = 1;
  for (const { k, I } of TRAMOS) { if (k !== 'hielo') continue; const L0 = largos[I[0]], L1 = largos[I.at(-1)], cada = (p, f) => { const n = Math.max(1, Math.round((L1 - L0) / p)), d = (L1 - L0) / n; for (let j = 0; j < n; j++) f(enS(L0 + (j + 0.5) * d), d, j); };
    cada(1.2, (e, d) => { for (const l of [-1, 1]) { const h = 0.75 + az() * 0.55, x = e.x + e.wx * l * (W - 0.24), z = e.z + e.wz * l * (W - 0.24); m.pon(piedra(0.42, Math.round(h * 10) / 10, Math.round(d * 100) / 100, 0.07, false, true), '#ffffff', { x, y: e.y - 0.2 - Math.round(h * 10) / 20, z, ry: e.ry, rx: -Math.atan(e.cu) }); if (l !== e.l) continue; const c = 0.5 + az() ** 2 * 1.5, r = 0.13 + az() * 0.12, u = (az() - 0.5) * d * 0.7; m.pon(new T.ConeGeometry(r, c, 6, 1), '#ffffff', { x: x + e.tx * u, y: e.y - 0.2 - h - c / 2 + 0.08, z: z + e.tz * u, rx: Math.PI }); } });
    cada(5, (e, d) => { const h = hondura(e.x, e.y - 1.5, e.z, 12); if (h < 0.8 || h > 11) return; m.en({ x: e.x, y: e.y - 0.8, z: e.z, ry: e.rx }, () => m.placa(arcada(d, h + 2, 0.55, 0.5, true), 1.7, '#ffffff', { z: -0.85, bisel: 0.1, curva: 8 })); });
    cada(1.25, (e, d, j) => { const l = e.l, x = e.x + e.wx * l * (W - 0.16), z = e.z + e.wz * l * (W - 0.16); if (e.vira || hondura(x + e.wx * l * 0.9, e.y - 0.4, z + e.wz * l * 0.9, 3) < 2.2) return; const h = [0.62, 0.95, 0.7, 1.15][j % 4]; m.pon(new T.CylinderGeometry(0.2, 0.26, h, 6, 1), '#ffffff', { x, y: e.y + 0.2 + h / 2, z, ry: az() * 2, rz: (az() - 0.5) * 0.14 }).pon(new T.ConeGeometry(0.2, 0.42, 6), '#ffffff', { x, y: e.y + 0.4 + h, z, ry: az() * 2 }).pon(piedra(0.12, 0.4, Math.round(d * 10) / 10, 0.04, false, true), '#ffffff', { x: x + e.tx * d * 0.5, y: e.y + 0.42, z: z + e.tz * d * 0.5, ry: e.ry, rx: -Math.atan(e.cu) }); });
  }
  const o = new T.Mesh(m.geometria(), mate({ transparent: true }, { cabeza: `uniform float uTu; uniform vec3 uLuz, uLuzDe; ${RUIDO}`, color: 'float gr = abs(ruido(vec2((vMundo.x + vMundo.z)*.75, vMundo.y*.5)) - .5), hv = ruido(vMundo.xy*2.1 + vMundo.z); diffuseColor.rgb = mix(vec3(.07,.40,.62), vec3(.46,.82,.95), smoothstep(.0, .26, gr)*.8 + hv*.25);',
    brillo: '{ vec3 V = normalize(cameraPosition - vMundo), n = normalize((vec4(normal, 0.)*viewMatrix).xyz); float fr = pow(1. - abs(dot(n, V)), 2.2), pasa = pow(max(dot(-V, normalize(uLuzDe)), 0.), 2.); outgoingLight = outgoingLight*.62 + (mix(vec3(.04,.36,.52), vec3(.72,.97,1.), fr)*.52 + uLuz*vec3(.5,.9,1.)*pasa*.12)*mix(1., .62, uNoche) + vec3(1.)*smoothstep(.035, .0, gr)*.22*mix(1., .5, uNoche); diffuseColor.a = mix(.66, .97, clamp(fr + smoothstep(.05, .0, gr)*.6, 0., 1.)); }' }));
  o.castShadow = false; o.receiveShadow = true; o.layers.set(1); o.renderOrder = 2; return o;
}
/** El hilo: puntadas gordas por la cara de la orilla, de agujero a agujero. Cosidas hasta `uTu`; lo que falta, tiza y agujeros. Una llamada. La aguja la lleva «Tú» (ropa-mundo.js). */
export function hiloDelCamino() {
  const P = [], N = [], A = [], I = [], L = largos.at(-1), LL = 1.62, HU = 0.5, NR = 8, NC = 8;
  const v = (p, n, s, u, g, c) => { P.push(...p); N.push(...n); A.push(s, u, g, c); return P.length / 3 - 1; };
  const echa = (q, s0, Lu, h) => { const b = P.length / 3, p = q.attributes.position, no = q.attributes.normal, uv = q.attributes.uv; for (let i = 0; i < p.count; i++) v([p.getX(i), p.getY(i), p.getZ(i)], [no.getX(i), no.getY(i), no.getZ(i)], s0 + uv.getX(i) * Lu, h, 0, 3); for (const i of q.index.array) I.push(b + i); };
  for (let s = 0.4; s + LL < L; s += LL + HU) {
    const k = PISO[nodoDe(s + LL / 2)[0]]; if (k === 'luz') continue; const alto = k === 'cadena' ? 1.2 : 0.02, b = P.length / 3;
    for (let i = 0; i <= NR; i++) { const u = i / NR, e = s + u * LL, [x, y, z, nx, nz] = enOrilla(e, 0, alto), [x1, y1, z1] = enOrilla(Math.min(L, e + 0.05), 0, alto), t = new T.Vector3(x1 - x, y1 - y, z1 - z).normalize(), n = new T.Vector3(nx, 0, nz).normalize(), up = new T.Vector3().crossVectors(t, n).normalize(); if (up.y < 0) up.negate(); const sale = -0.1 + 0.24 * Math.sin(Math.PI * tope(u * 0.94 + 0.03)) ** 0.45, r = 0.152 * (0.72 + 0.28 * Math.sin(Math.PI * u) ** 0.5);
      for (let j = 0; j <= NC; j++) { const a = (j / NC) * ARO, c = Math.cos(a), d = Math.sin(a), nn = [n.x * c + up.x * d, up.y * d, n.z * c + up.z * d]; v([x + n.x * sale + nn[0] * r, y + nn[1] * r, z + n.z * sale + nn[2] * r], nn, e, u * LL, a, 0); if (i < NR && j < NC) { const q = b + i * (NC + 1) + j; I.push(q, q + NC + 1, q + 1, q + 1, q + NC + 1, q + NC + 2); } } }
    // La tiza y los dos agujeros, planos sobre la tela.
    const plano = (e, dy, fu) => { const [x, y, z, nx, nz] = enOrilla(e, fu, alto + dy); return [[x, y, z], [nx, 0, nz]]; }, cu = [[s + 0.24, -0.09], [s + LL - 0.24, -0.09], [s + LL - 0.24, 0.09], [s + 0.24, 0.09]].map(([e, dy]) => { const [p, n] = plano(e, dy, 0.03); return v(p, n, s + 0.2, e, dy, 1); }); I.push(cu[0], cu[1], cu[2], cu[0], cu[2], cu[3]);
    for (const e of [s, s + LL]) { const o = [...Array(6)].map((_, j) => { const a = (j / 6) * ARO, [p, n] = plano(tope((e + Math.cos(a) * 0.15) / L) * L, Math.sin(a) * 0.15, 0.024); return v(p, n, e, 0, 0, 2); }); for (let j = 1; j < 5; j++) I.push(o[0], o[j], o[j + 1]); }
  }
  // El puente de hilo de luz: tres hebras trenzadas y su pasamano. Hasta que «Tú» llega, es hilo claro sin encender.
  { const t = DE_LUZ, Lu = largoDe(t), n = Math.round(Lu / 0.36), s0 = largos[t[0]], k = Math.round(Lu / 1.7); for (const l of [-1, 1]) { for (let h = 0; h < 3; h++) for (const [al, r, g] of [[0.02, 0.2, 0.125], [1.3, 0.11, 0.075]]) { const c = new T.CatmullRomCurve3(Array.from({ length: n + 1 }, (_, i) => { const a = i * 0.62 + (h / 3) * ARO, [x, y, z] = enTramo(t, i / n, l * 1.16 + Math.cos(a) * r, al + Math.sin(a) * r - (al > 1 ? 0.16 * Math.abs(Math.sin((i / n) * Math.PI * k)) : 0)); return new T.Vector3(x, y, z); })), q = new T.TubeGeometry(c, n, g, 4); echa(q, s0, Lu, h); } for (let i = 0; i <= k; i++) { const [a, b] = [0.05, 1.3].map((y) => new T.Vector3(...enTramo(t, i / k, l * 1.16, y))); echa(new T.TubeGeometry(new T.LineCurve3(a, b), 1, 0.06, 4), s0 + (i / k) * Lu, 0, 1); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('aH', new T.Float32BufferAttribute(A, 4)); g.setIndex(I);
  const o = new T.Mesh(g, mate({ side: T.DoubleSide }, { cabezaV: 'attribute vec4 aH; varying vec4 vH;', vertice: 'vH = aH;', cabeza: `varying vec4 vH; uniform float uTu; ${RUIDO}\n${HILADO}`,
    color: `float pas = uTu + 1.6 - vH.x, on = smoothstep(0., .25, pas), ph = fract(vH.z*.4775 + vH.y*2.1), tw = smoothstep(.0, .30, ph)*smoothstep(1., .70, ph); vec3 lum = vec3(0.); // (862) tres cabos torcidos
      if (vH.w < .5) { if (pas < 0.) discard; diffuseColor.rgb = hilado(mix(vec3(.015,.36,.20), vec3(.10,.86,.50), tw), vH.x*.16, vMundo.y); lum = hilado(mix(vec3(.02,.42,.23), vec3(.20,1.,.60), tw), vH.x*.16, vMundo.y)*mix(.34, 1.35, uNoche)*(1. + .35*exp(-pow((fract(vH.x*.012 - uTiempo*.05) - .5)*14., 2.))); }
      else if (vH.w < 1.5) { if (pas > .2) discard; diffuseColor.rgb = vec3(1.,1.,1.)*(.86 + .14*ruido(vMundo.xy*6.)); lum = mix(vec3(.10), vec3(.34,.42,.50), uNoche); }
      else if (vH.w < 2.5) diffuseColor.rgb = vec3(.10,.08,.07);
      else { diffuseColor.rgb = mix(vec3(.86,.90,.78), hilado(vH.y < .5 ? vec3(.30,1.,.65) : vH.y < 1.5 ? vec3(.79,1.,.88) : vec3(.12,.75,.47), vH.x*.16 + vH.y*.33, vMundo.y), on); lum = diffuseColor.rgb*mix(mix(.06, .30, uNoche), mix(.45, 1.25, uNoche), on); }`,
    brillo: 'outgoingLight += lum;' }, { }));
  o.frustumCulled = false; o.layers.set(1);
  return o;
}
/** Lo más alto que puede ser algo en ese sitio sin taparle el camino a ninguna de las dos cámaras. */
const CAMARAS = [[0, 23.82, 220], [-102, 45, 200]];
export const maxAlto = (x, z, r) => { let h = 99; for (const [cx, cy, cz] of CAMARAS) for (let i = 0; i < camino.length; i += 2) { const p = camino[i].p, dx = p.x - cx, dz = p.z - cz, L2 = dx * dx + dz * dz, t = ((x - cx) * dx + (z - cz) * dz) / L2; if (t > 0.995 || t < 0.2) continue; const d = Math.abs((x - cx) * dz - (z - cz) * dx) / Math.sqrt(L2); if (d < r + 1.5) h = Math.min(h, cy + (p.y + 0.1 - cy) * t); } return h; };
