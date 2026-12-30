// (659) Las paredes, el piso y los pedestales de la cueva (cueva.js), aparte para que cada mapa los labre a su modo: aquí, roca viva.
import * as T from 'three';
import { roca } from './camino.js';
import { GUIJAS } from './guijas.js';
import { fbm, mezcla, paso, ruido } from './util.js';

const { sin, cos, PI, hypot, abs, max, floor } = Math;
const TONOS = ['#5a668c', '#626f96', '#525c82', '#6b7197', '#4c5679'], VETA = '#7d7fa8';
/** Triángulos sueltos, cada cara de un color. */
const plana = (g) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n; };
const cono = (r, h) => plana(new T.ConeGeometry(r, h, 6, 3).translate(0, h / 2, 0));
/** (878) La piel de la roca, punto a punto (la pone cueva.js): bancos que se doblan, lascas con su canto, grietas hondas, un hilo de cuarzo y la humedad que baja. Antes cada triángulo
 * era de un color y se veían los triángulos. Solo pinta lo que es de roca; las losas del camino quedan como estaban. */
export const PIEL_CUEVA = {
  cabeza: /* glsl */ `${GUIJAS} float humeda = 0.; vec3 inclina = vec3(0.);
    vec3 lasca(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 id = vec2(0.); for (int y=-1;y<=1;y++) for (int x=-1;x<=1;x++) { vec2 g = vec2(x,y), q = g + azar2(i+g) - f; float d = dot(q,q); if (d<a) { b=a; a=d; id=i+g; } else if (d<b) b=d; } return vec3(azar2(id+7.7), sqrt(b)-sqrt(a)); }`,
  color: /* glsl */ `if (cualP == CAPA_ROCA) {
      vec3 P = vMundo - vec3(400., 0., 0.); bool abajo = nm.y > .5; vec2 q = abajo ? P.xz*1.1 : vec2(atan(P.y + .6, P.x)*6.2, P.z + .85*length(vec2(P.x, P.y + .6))); // por la vuelta de la bóveda, sin costura; con lo ancho, la pared de la boca no se estira
      q += (vec2(fbm(q*.55), fbm(q*.55 + 7.)) - .47)*1.5;
      vec3 g1 = lasca(q*vec2(.80, .58)), g2 = lasca(q*vec2(1.9, 1.5) + 5.); float gr = fbm(q*1.7 + 3.), f1 = ruido(q*8.), f2 = ruido(q*23.), can = smoothstep(.0, .085, g1.z + (f1 - .5)*.05), can2 = smoothstep(.0, .06, g2.z + (f1 - .5)*.04);
      float ba = P.y*1.15 + P.z*.16 + fbm(q*.35 + 11.)*3.2, banco = abs(fract(ba) - .5)*2., cual = azar1(vec2(floor(ba), 2.7)); // los bancos
      vec3 c = mix(vec3(.070,.092,.185), vec3(.175,.190,.330), g1.x*.45 + gr*.7); c = mix(c, vec3(.215,.150,.245), smoothstep(.35, .9, cual)*.62); c = mix(c, c*1.5, smoothstep(.55, .95, banco)*.5);
      c *= (.66 + .52*g2.y)*(.74 + .52*f1)*(.86 + .28*f2); c = mix(c, vec3(.42,.46,.62)*(.7 + .5*f2), smoothstep(.034, .010, abs(fract(ba + .23) - .5 + (f1 - .5)*.05)/clamp(length(vec2(dFdx(ba), dFdy(ba)))/length(vec2(length(dFdx(P)), length(dFdy(P)))), .35, 2.))*step(.74, cual)*smoothstep(.45, .62, gr + .06)*.4); // el hilo de cuarzo, igual de fino donde la capa corre con la pared
      c *= (.24 + .76*can)*(.60 + .40*can2);
      if (abajo) { vec4 k = guijas(P.xz*2.3), k2 = guijas(P.xz*5.7 + 3.); float suelta = smoothstep(.40, .60, fbm(P.xz*.6 + 2.)); vec3 d = mix(vec3(.060,.072,.130), vec3(.145,.155,.240), ruido(P.xz*3.1)*.6 + f2*.4);
        d = mix(d, mix(vec3(.13,.15,.24), vec3(.30,.31,.43), k2.y)*(.72 + .42*k2.w), smoothstep(.0, .07, k2.z)*step(.25, k2.x)); d = mix(d*(1. - .5*smoothstep(-.14, .0, k.z)*step(.45, k.x)), mix(vec3(.13,.15,.25), vec3(.33,.33,.46), k.y)*(.66 + .5*k.w), smoothstep(.0, .06, k.z)*step(.45, k.x)); c = mix(c, d, suelta*.9); g2 = mix(g2, vec3(.5), suelta); }
      humeda = smoothstep(.46, .74, ruido(vec2(q.x*1.3, q.y*1.1) + 21.)*.65 + f1*.35)*(abajo ? .6 : 1.); c *= 1. - .34*humeda;
      diffuseColor.rgb = c*(.75 + .5*smoothstep(.12, .30, max(diffuseColor.r, diffuseColor.b)));
      inclina = vec3((g1.x - .5)*.95 + (g2.x - .5)*.50, (g1.y - .5)*.55 + (g2.y - .5)*.42, (g1.x*3.7 - floor(g1.x*3.7) - .5)*.8) + (vec3(f1, f2, f1*f2*2.) - .5)*.28; if (abajo) inclina.xz *= .75;
    }`,
  normal: 'nm = normalize(nm + inclina);',
  // Donde está mojada devuelve el farol y la luz de la boca.
  brillo: 'if (humeda > .02) { vec3 vv = normalize(cameraPosition - vMundo), ll = normalize(uLint.xyz - vMundo), rb = reflect(-vv, nc); outgoingLight += humeda*(vec3(1.,.72,.40)*uLint.w*pow(max(dot(rb, ll), 0.), 14.)*1.1/(1. + lj*lj*.10) + uEntra*pow(max(dot(rb, lb), 0.), 10.)*1.1/(3. + db*.6)); }',
};
/** Cuánto sube del piso cada pedestal. */
export const ALZA = 0;
/** Cuánto se mete o se sale la pared en ese punto de la vuelta (de 0 a 24). */
export const bulto = (i, z) => 1 - paso(0, 1.6, z) * (fbm(i * 0.42 + 3, z * 0.33 + 8, 3) - 0.5) * 0.52;
/** Lo irregular de la orilla de la poza. */
export const honda = (x, z) => (ruido(x * 0.8 + 3, z * 0.8) - 0.5) * 0.3;
export function pisoDe(x, z, { ANCHA, alCamino, enPoza }) {
  const r = abs(x) / ANCHA(z), y = (fbm(x * 0.5 + 9, z * 0.5) - 0.42) * 0.7 * paso(0.9, 2.6, alCamino(x, z)) + paso(0.6, 1.05, r) * 1.5;
  return mezcla(-0.95, y, paso(0.7, 1.1, enPoza(x, z)));
}
/**
 * La bóveda, el piso, y las estalactitas y piedras. `tonos`: los de la roca. `pared(columna, fila, az)`: el color de cada pedazo de pared, si no lleva las vetas de siempre.
 * Devuelve dónde quedó cada punto de la bóveda.
 */
export function labra(m, { az, ANCHA, ALTA, techo, suelo, enPoza, alCamino, NACEN, angosta }, { tonos = TONOS, pared = null } = {}) {
  const de = pared ? 'tela' : 'roca';
  const boveda = new T.PlaneGeometry(1, 1, 24, 30), p = boveda.attributes.position;
  for (let j = 0; j <= 30; j++) for (let i = 0; i <= 24; i++) {
    const z = -1.2 + (j / 30) ** 1.15 * 28, a = -0.12 + (i / 24) * (PI + 0.24), g = bulto(i, z) - paso(0, 1.6, z) * (az() - 0.5) * 0.05, h = ALTA(z) * g;
    p.setXYZ(j * 25 + i, -cos(a) * ANCHA(z) * g, max(-1, sin(a) * h * (0.86 + 0.14 * abs(sin(a)))), z);
  }
  // Se mira por dentro.
  const ix = boveda.index.array;
  for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; }
  const porCara = (f) => { let c = ''; return (x, y, z, i) => { if (i % 3 === 0) c = f(x, y, z, i); return c; }; };
  let vuelta = false;
  const deRoca = pared ? porCara((_x, _y, _z, i) => { const q = vuelta ? 719 - floor(i / 6) : floor(i / 6); return pared(q % 24, floor(q / 24), az); }) : porCara((_x, y, z) => { const q = y * 0.62 + sin(z * 0.35) * 0.8 + az() * 0.5; return q - floor(q / 2.6) * 2.6 < 0.42 ? VETA : TONOS[(az() * 5) | 0]; });
  const enUna = (g) => { g.computeVertexNormals(); return g; }; // de una sola piel, sin caras: la roca la pinta PIEL_CUEVA
  let vb = pared ? enUna(boveda).toNonIndexed() : enUna(boveda);
  // Que miren hacia adentro.
  { const q = vb.attributes.position, n = vb.attributes.normal; const k = pared ? 3 * 24 * 12 * 2 + 36 : 25 * 12 + 6; if (n.getX(k) * -q.getX(k) + n.getY(k) * (3 - q.getY(k)) < 0) { boveda.index.array.reverse(); vuelta = true; vb = pared ? enUna(boveda).toNonIndexed() : enUna(boveda); } }
  m.pon(vb, pared ? deRoca : '#5f6a92', { de });
  const piso = new T.PlaneGeometry(20, 28, 34, 46).rotateX(-PI / 2).translate(0, 0, 13), f = piso.attributes.position;
  for (let i = 0; i < f.count; i++) f.setY(i, suelo(f.getX(i), f.getZ(i)));
  if (!pared) m.pon(enUna(piso), (x, _y, z) => (enPoza(x, z) < 1 ? '#3b4a68' : alCamino(x, z) < 1.1 ? '#8b8aa6' : '#626b8d'), { de: 'roca' });
  else { const gasta = porCara((x, _y, z) => (enPoza(x, z) < 1 ? '' : `${az()}`)); m.pon(enUna(piso).toNonIndexed(), (x, y, z, i) => { gasta(x, y, z, i); return enPoza(x, z) < 1 ? '#3b4a68' : alCamino(x, z) < 1.1 ? '#8886a3' : '#626b8d'; }, { de }); } // el azar se gasta igual: así las piedras quedan donde estaban
  // Estalactitas y estalagmitas, más largas hacia los lados.
  for (let i = 0; i < 34; i++) {
    const z = 2 + az() * 15, x = (az() * 2 - 1) * ANCHA(z) * 0.86, h = 0.7 + az() * (0.7 + 1.5 * abs(x / ANCHA(z))), r = 0.16 + h * 0.13;
    if (NACEN.some(([a, y, b, , c]) => (c || y > 2) && hypot(a - x, (b - z) * (c ? 1 : 0.6)) < 1.7)) continue; // que ninguna quede delante de un cristal
    m.pon(cono(r, h), tonos[(az() * tonos.length) | 0], { de, x, y: techo(x, z) + 0.4, z, rx: PI, ry: az() * 6 });
  }
  for (const [x, z, h] of [[-7.4, 9.0, 1.7], [-7.0, 9.8, 1.1], [7.6, 6.2, 1.6], [7.9, 8.4, 2.1], [-5.6, 5.3, 1.0], [6.0, 2.9, 1.0], [-7.6, 13.4, 1.9], [7.9, 13.2, 1.7], [3.3, 1.6, 0.7]]) m.pon(cono(0.2 + h * 0.17, h), tonos[(az() * tonos.length) | 0], { de, x: x * angosta, y: suelo(x * angosta, z) - 0.12, z, ry: x });
  for (const [x, z, s] of [[2.75, 0.7, 0.85], [-6.2, 9.4, 0.75], [7.3, 11.9, 0.8], [6.9, 5.3, 0.7], [-3.4, 5.2, 0.4], [-3.1, 9.2, 0.34], [0.2, 5.0, 0.34], [0.35, 11.6, 0.4], [-5.4, 13, 0.6], [5.6, 13.6, 0.62], [1.5, 13.6, 0.36]]) m.pon(roca((s * 100) | 0), tonos[(az() * tonos.length) | 0], { de, x: x * angosta, y: suelo(x * angosta, z) + s * 0.2, z, sx: s * 1.2, sy: s * 0.85, sz: s, ry: x * 3 });
  return (columna, fila) => [p.getX(fila * 25 + columna), p.getY(fila * 25 + columna), p.getZ(fila * 25 + columna)];
}
/** Las lajas del camino y la redonda del final. */
export function camina(m, { az, ANDA }, va, losas = ['#a9a5bb', '#9b98b2', '#b3adc0']) {
  for (let d = 0.2; d < va.dura; d += 0.52) {
    const [x, z, g] = va.en(d);
    m.pon(plana(new T.CylinderGeometry(0.52 + az() * 0.1, 0.6, 0.12, 7)), losas[(az() * losas.length) | 0], { x: x + (az() - 0.5) * 0.16, y: 0.0, z, ry: g + az() * 6, sx: 1.25, sy: 1, sz: 0.82 });
  }
  m.pon(plana(new T.CylinderGeometry(1.15, 1.3, 0.14, 9)), '#aba6bd', { x: ANDA.at(-1)[0], y: 0.0, z: ANDA.at(-1)[1] + 0.1, ry: 0.3 });
}
/** Donde nace un cristal. */
export function cimiento(m, q, s, tonos = TONOS, de = 'roca') {
  const [x, y, z, , cuelga] = q, l = Math.sign(x);
  m.pon(roca(3), tonos[1], { de, x, y: y + (cuelga ? 0.3 : -0.32) * s, z, sx: (cuelga ? 1.5 : 1.25) * s, sy: 0.75 * s, sz: (cuelga ? 1.4 : 1.15) * s, ry: x });
  // La repisa sale de la pared: una ménsula que se angosta hacia abajo y hacia la roca.
  if (!cuelga && y > 2) m.pon(cono(1.25 * s, 1.9 * s), tonos[0], { de, x: x + 0.12 * l, y: y - 0.2 * s, z: z - 0.1, rx: PI - 0.12, rz: 0.42 * l }).pon(roca(7), tonos[4], { de, x: x + 1.05 * l * s, y: y - 0.75 * s, z: z - 0.5, sx: 1.1 * s, sy: 0.95 * s, sz: 1.2 * s });
}
