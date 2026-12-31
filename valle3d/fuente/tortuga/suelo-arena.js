// El piso de la plaza: arena apisonada con caracoles de piedritas oscuras, coral y concha, incrustados a mano. El dibujo se hace en el sombreador, así que no pesa ni se repite:
// un caracol grande que nace de la fuente y otros siete, cada uno con su tamaño, su giro y su paso. Alrededor, un filo de piedra de coral.
import * as T from 'three';
import { ARENA_FINA } from './arena-fina.js';
import { MAR } from './piezas-mar.js';
import { mate, RUIDO } from './materiales.js';
import { semilla } from './util.js';

/** Cada caracol: x, z, desde qué radio, hasta cuál, el paso entre vuelta y vuelta, hacia dónde gira y desde qué ángulo. */
export const CARACOLES = [[-45.6, 104.2, 3.0, 9.2, 2.3, 1, 0.4], [-31.4, 104.6, 0.5, 5.7, 1.9, -1, 2.2], [-22.6, 101.4, 0.35, 2.7, 1.15, 1, 0.9], [-61.2, 104.6, 0.6, 5.8, 1.95, -1, 1.1], [-38.2, 110.6, 0.3, 2.3, 1.02, 1, 3.6], [-25.6, 109.4, 0.3, 2.0, 0.95, -1, 5.0], [-53.6, 112.9, 0.3, 2.1, 0.98, 1, 2.6], [-75.6, 104.8, 0.7, 8.2, 2.4, 1, 0.2]];
const f = (n) => n.toFixed(3);
const col = (c) => { const q = new T.Color(c); return `vec3(${f(q.r)}, ${f(q.g)}, ${f(q.b)})`; };
/** La arena con su dibujo. Va por `uv`, y no por el mundo, para que la maqueta la pinte igual. */
export function arenaDePlaza() {
  return mate({ vertexColors: false, color: '#ffffff' }, {
    cabezaV: 'varying vec2 vPl;', vertice: 'vPl = vec2(uv.x*6.4, -uv.y*5.6);',
    cabeza: `varying vec2 vPl; ${RUIDO} ${ARENA_FINA}
      // Una piedrita: mancha redonda, con su lomo claro y su sombrita al pie. La posición local va en metros.
      void piedrita(inout vec3 c, vec2 q, float r, vec3 t, float fino){ float d = length(q*vec2(1., 1.12)); c *= 1. - .34*smoothstep(r*1.42, r*.9, length(q - vec2(.02, .045))); float m = smoothstep(r + fino, r - fino, d); vec3 l = t*(.80 + .42*smoothstep(r, -r*.8, q.y + q.x*.4)); c = mix(c, l, m); }
      void caracol(inout vec3 c, vec2 p, vec2 en, float r0, float r1, float paso, float gira, float giro, float fino){
        vec2 d = p - en; float r = length(d); if (r > r1 + .5) return; float a = mod(atan(d.y, d.x)*gira + giro, 6.2832), v = r/paso - a/6.2832, k = floor(v + .5), th = k*6.2832 + a, R = paso*th/6.2832;
        // La vuelta, abombada como la de una concha: clara en el lomo y honda en la junta.
        float w = v - floor(v), dentro = smoothstep(r1 + .2, r1 - .5, r)*smoothstep(r0 - .1, r0 + .5, r); c = mix(c, c*mix(vec3(.84,.79,.75), vec3(1.13,1.10,1.06), sin(3.1416*w)), dentro*.75);
        if (R < r0 || R > r1) return; float crece = smoothstep(r0, r0 + 1.6, R)*.55 + .45, e = r - R;
        // El lecho donde van puestas: una franja más oscura y lisa.
        c = mix(c, c*vec3(.70,.62,.58), smoothstep(.40*crece + .05, .40*crece - .03, abs(e)));
        for (int k = -1; k <= 1; k++) { float fk = float(k), g = (k == 0 ? .44 : .25)*(.62 + .38*crece), s = paso*th*th/12.5664/g + fk*.37, n = floor(s), z = da(n + en.x*3.1 + fk*17.), z2 = da(n*1.7 + en.y + fk*5.);
          vec3 t = k == 0 ? (z < .56 ? mix(${col('#3f4a55')}, ${col('#5f6672')}, z2) : z < .80 ? ${col(MAR.coral)} : ${col(MAR.cal)}) : (z < .72 ? ${col(MAR.cal)} : z < .86 ? ${col(MAR.poza)} : ${col(MAR.rosa2)});
          piedrita(c, vec2((fract(s) - .5)*g, e - fk*.30*crece + (z2 - .5)*.03), g*(.37 + .09*z2), t, fino); }
      }`,
    color: `vec2 P = vPl; float fino = max(.02, length(fwidth(P))*.7), n1 = ruido(P*.32), n2 = ruido(P*1.3 + 7.), n3 = ruido(P*5.1);
      vec3 ar = mix(${col('#c69a6c')}, ${col('#d9b184')}, n1*.6 + n2*.4); ar *= .93 + .12*n3; ar = mix(ar, ar*vec3(.86,.82,.80), smoothstep(.62, .82, ruido(P*.62 + 31.)));
      // El charquito de quien salpica: arena mojada alrededor de la fuente, con la orilla desigual.
      float ru = length(P - vec2(-45.6, 104.2)) + 1.1*(ruido(P*.9 + 3.) - .5) + .22*(ruido(P*4.6) - .5), moja = smoothstep(4.7, 4.15, ru);
      ar = mix(ar, ar*vec3(.60, .56, .58), moja*.9); ar *= 1. - .12*smoothstep(.16, 0., abs(ru - 4.55))*smoothstep(.2, .05, fino);
      ar = arena(ar, P, fino, moja);
      // Pedacitos de concha sueltos.
      vec2 ce = floor(P*1.15), lo = (fract(P*1.15) - .5)/1.15; float su = da(ce.x*7.3 + ce.y*13.7); if (su > .80) piedrita(ar, lo - (vec2(da(su*91.), da(su*47.)) - .5)*.5, .05 + .045*da(su*17.), su > .92 ? ${col('#f3dcc0')} : su > .87 ? ${col(MAR.rosa2)} : ${col('#6d6462')}, fino);
      ${CARACOLES.map(([x, z, r0, r1, p, g, a]) => `caracol(ar, P, vec2(${f(x)}, ${f(z)}), ${f(r0)}, ${f(r1)}, ${f(p)}, ${f(g)}, ${f(a)}, fino);`).join('\n')}
      diffuseColor.rgb = ar;`,
  });
}
/** El filo de la plaza: piedras de coral medio enterradas y, cada tanto, una concha o una estrella. `q`, los puntos del borde, parejos. */
export function filo(m, q, y, { conchas = true, abanico, estrella, sem = 8 } = {}) {
  const az = semilla(sem), C = ['#f0d6b8', '#e2b9a0', '#f7e8d2', '#d9a48c', '#e9cfae'];
  for (let i = 0; i < q.length - 1; i++) {
    const a = q[i], e = q[i + 1], x = (a.x + e.x) / 2, z = (a.z + e.z) / 2, L = Math.hypot(a.x - e.x, a.z - e.z), ry = Math.atan2(a.z - e.z, e.x - a.x);
    if (conchas && i % 9 === 4 && abanico) { m.en({ x, y: y - 0.02, z, ry, rx: -0.5 }, () => abanico(m)); continue; } if (conchas && i % 9 === 8 && estrella) { m.en({ x, y: y + 0.04, z, ry: i }, () => estrella(m)); }
    m.esfera(1, C[Math.floor(az() * 5)], { x, y: y - 0.05 + az() * 0.05, z, ry: ry + (az() - 0.5) * 0.3, sx: L * 0.56, sy: 0.2 + az() * 0.07, sz: 0.26 + az() * 0.08, n: 8, m: 5 });
  }
}
