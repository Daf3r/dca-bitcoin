// (873) El río del mundo remendado es una tira de tela: catorce hebras de lana, retorcidas de a dos cabos, que bajan sin parar entre dos vistas cosidas con su pespunte. Donde la tela se dobla
// asoma el blanco del hilo, y al pie hay copos de lana. De noche el pespunte da su luz, como todo lo cosido de este mundo. Lo pide cascada.js.
import * as T from 'three';
import { deAgua, juntas } from '../caidas.js';
import { AGUA as NIVEL } from '../terreno.js';
import { mezcla, paso, semilla } from '../util.js';
import { botonGrande } from './hilo-suelto.js';

/** Medio ancho de la tira: arriba y donde acaba. */
const W0 = 0.92, W1 = 1.24, LADOS = 10;
/** El tramo de abajo: una cinta fina que se abomba, con sus dobleces cada tanto. `tipo`: -1 la tira, -2 los copos. */
export function tira(puntos) {
  const c = new T.CatmullRomCurve3(puntos.map((q) => q.p.clone()), false, 'centripetal'), n = 84, pos = [], uv = [], tipo = [], ix = []; let v = 0, ant = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = c.getPointAt(t), d = c.getTangentAt(t), l = Math.hypot(d.x, d.z) || 1, wx = -d.z / l, wz = d.x / l, w = mezcla(W0, W1, paso(0.72, 1, t));
    if (ant) v += p.distanceTo(ant); ant = p;
    for (let j = 0; j <= LADOS; j++) { const s = (j / LADOS) * 2 - 1, b = 0.13 * (1 - s ** 4) + 0.05 * Math.sin(v * 2.26) * (1 - s * s); pos.push(p.x + wx * s * w, Math.max(p.y - 0.31, NIVEL + 0.02) + b, p.z + wz * s * w); uv.push(s, v); tipo.push(-1); if (i < n && j < LADOS) { const k = i * (LADOS + 1) + j; ix.push(k, k + LADOS + 1, k + 1, k + 1, k + LADOS + 1, k + LADOS + 2); } }
  }
  // Los copos de lana donde llega a la laguna.
  const L = [deAgua(pos, uv, tipo, ix)], az = semilla(873), f = puntos.at(-3), q = f.p, l = Math.hypot(f.w.x, f.w.z) || 1;
  for (let i = 0; i < 14; i++) {
    const u = ((i % 7) / 6) * 2 - 1, fila = i > 6 ? 1 : 0, r = (0.21 + az() * 0.12) * (fila ? 0.8 : 1), e = new T.IcosahedronGeometry(1, 2), P = e.attributes.position;
    for (let k = 0; k < P.count; k++) { const h = 1 + 0.10 * Math.sin(P.getX(k) * 9 + i) * Math.cos(P.getY(k) * 8 + P.getZ(k) * 7); P.setXYZ(k, P.getX(k) * h, P.getY(k) * h, P.getZ(k) * h); }
    const N = [...P.array]; e.scale(r, r * 0.92, r).translate(q.x + (f.w.x / l) * (u + (fila ? 0.17 : 0)) * 1.22, NIVEL + r * 0.42, q.z + (f.w.z / l) * u * 1.22 + 0.1 + (1 - u * u) * 0.3 + fila * 0.34 + az() * 0.08);
    L.push(deAgua([...P.array], N.filter((_, a) => a % 3 < 2), Array(P.count).fill(-2), Array.from({ length: P.count }, (_, a) => a)));
  }
  return juntas(L);
}

/** Cómo se ve: lo que se le suma al agua de siempre (caidas.js: AGUA). */
export const DE_HILO = {
  /** La tela respira: una onda larga que baja con la corriente. */
  vertice: 'if (tipo < -.5 && tipo > -1.5) p.y += .035*sin(uv.y*1.9 - uTiempo*1.7)*(1. - uv.x*uv.x);',
  cabeza: 'uniform vec3 uAgua;',
  color: /* glsl */ `
      if (vT < -1.5) { // un copo de lana
        vec3 q = vMundo*13.; float h = ruido(q.xy + q.z)*.55 + ruido(q.zy*2.3 + 5.)*.45, rizo = abs(fract(h*3.2 + length(vS)*1.3) - .5)*2.; c = mix(mix(uRio, uEspuma, .52), uEspuma, clamp(.30 + vS.y*.62 + vS.x*.16 + (rizo - .5)*.42, 0., 1.));
      } else if (vT < -.5) {
        float t = uTiempo, noche = uNoche, L = vS.y, lejos = smoothstep(30., 95., distance(cameraPosition, vMundo));
        // Las hebras: van y vienen un poco, y cada tanto una pasa por encima de la de al lado.
        float x = vS.x*7.8 + (ruido(vec2(L*.55, 2.)) - .5)*1.7 + (ruido(vec2(L*1.3 + vS.x*1.5, 9.)) - .5)*.9, id = floor(x), f = fract(x) - .5, a = azar2(vec2(id, 3.)).x, b = azar2(vec2(id, 8.)).y;
        float lomo = sqrt(max(1. - f*f*3.7, 0.)), corre = L*4.2 - t*mix(2.6, 4.2, a);
        // Los cabos, retorcidos: es lo que se ve bajar.
        float ca = fract(corre + f*1.5), cabo = smoothstep(0., .20, ca)*smoothstep(1., .72, ca), pelo = ruido(vec2(x*9., corre*2.4));
        vec3 tono = a < .26 ? uRio*vec3(.52,.74,.92) : a < .52 ? uRio : a < .74 ? mix(uRio, uRioBajo, .85) : a < .88 ? mix(uAgua, uRioBajo, .4) : mix(uRioBajo, uEspuma, .72);
        // Un trecho blanco que baja por cada hebra: el brillo del agua.
        float cl = smoothstep(.60, .80, ruido(vec2(id*3.7 + 1., L*.34 - t*mix(.55, .95, b))));
        tono = mix(tono, uEspuma, cl*.80);
        float luz = mix(mix(.42, 1.12, lomo)*mix(.70, 1.06, cabo)*(.90 + .20*pelo), .94, lejos*.75);
        c = tono*luz + uBrillo*pow(lomo, 6.)*cabo*(1. - noche*.6)*.10*(1. - lejos);
        // El doblez: cada tanto la tela se recoge, con su lomo claro y su sombra.
        float d = L*.36 + (ruido(vec2(vS.x*1.1 + 4., 1.)) - .5)*.30 + (ruido(vec2(L*.4, 6.)) - .5)*.5, pl = fract(d); c *= mix(1., mix(.60, 1.14, smoothstep(.02, .40, pl))*mix(1., .86, smoothstep(.55, .95, pl)), .8); c = mix(c, uEspuma, smoothstep(.74, .90, pl)*smoothstep(1., .93, pl)*(.18 + .30*cl));
        // La vista de cada orilla, vuelta y con su pespunte.
        float o = smoothstep(.800, .815, s), y2 = fract(L*1.55), pu = smoothstep(.045, .025, abs(s - .895))*smoothstep(.16, .22, y2)*smoothstep(.84, .78, y2);
        vec3 vista = mix(uRio*vec3(.42,.66,.80), uRio*vec3(.62,.86,.95), smoothstep(.815, .90, s)*smoothstep(1., .93, s))*(.86 + .22*ruido(vec2(L*26., vS.x*60.)));
        c = mix(c*mix(1., .62, smoothstep(.70, .80, s)), vista, o);
        c = mix(c, vec3(1.,.97,.90)*mix(vec3(1.), uEspuma, .5), pu); hilo = pu;
      }`,
  /** El pespunte, encendido: va al final, después de la noche. */
  luz: 'c = mix(c, vec3(.26,1.,.68), hilo*uNoche*.95);',
};

/** Lo que sujeta la tela: un botón cosido cada tanto, a un lado y al otro, y una regla de costura puesta de orilla a orilla, que hace de puentecito. Va con las piedras del río. */
export function sujeta(m, puntos, altura) {
  const lado = (i, u) => { const q = puntos[i], l = Math.hypot(q.w.x, q.w.z) || 1; return [q.p.x + (q.w.x / l) * u, q.p.z + (q.w.z / l) * u, q]; };
  [[5, -1, '#e9a24a'], [13, -1, '#efe2c6'], [22, 1, '#e9a24a'], [27, -1, '#7a55b0'], [31, 1, '#2a8a60']].forEach(([i, l, c], k) => {
    const [x, z] = lado(i, l * 1.62), e = 0.4, nx = altura(x - e, z) - altura(x + e, z), nz = altura(x, z - e) - altura(x, z + e), [, , q] = lado(i, 0), y = Math.min(altura(x, z), q.p.y + [0.24, 0.02, -0.1, -0.18, -0.17][k]); // (879) sobre la arena que se ve, que ahí va más abajo que `altura`: flotaban
    botonGrande(m, x, y, z, 0.36, [c, c], { rx: Math.max(0.62, Math.atan2(nz, 2 * e)), rz: -Math.atan2(nx, 2 * e) * 0.5 }); // algo levantado hacia el prado: si no, se ven de canto
  });
  const [x, z, q] = lado(18, 0.12), [xa, za] = lado(17, 0), [xb, zb] = lado(19, 0), cae = Math.atan2(puntos[17].p.y - puntos[19].p.y, Math.hypot(xb - xa, zb - za)), y = Math.max(altura(...lado(18, 1.6).slice(0, 2)), altura(...lado(18, -1.6).slice(0, 2)), q.p.y - 0.08) + 0.13;
  m.en({ x, y, z, ry: Math.atan(-q.w.z / q.w.x) + 0.05, rx: cae }, () => {
    m.bloque(4.05, 0.12, 0.7, '#ecc571', { r: 0.03, de: 'tabla' });
    for (let i = 1; i < 27; i++) { const g = i % 5 ? 0.13 : i % 10 ? 0.2 : 0.29; m.caja(0.028, 0.012, g, '#4a2f1c', { x: -2.025 + i * 0.15, y: 0.066, z: 0.33 - g / 2 }); m.caja(0.028, i % 5 ? 0.05 : 0.085, 0.012, '#4a2f1c', { x: -2.025 + i * 0.15, y: i % 5 ? 0.03 : 0.012, z: 0.354 }); }
    for (const s of [-1, 1]) { m.pon(new T.TorusGeometry(0.1, 0.028, 5, 14), '#c08a3a', { x: s * 1.86, y: 0.07, z: -0.12, rx: Math.PI / 2 }); m.cil(0.085, 0.085, 0.014, '#5a3a20', { x: s * 1.86, y: 0.064, z: -0.12, n: 10 }); }
  });
}
