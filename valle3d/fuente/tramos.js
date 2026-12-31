// (651, 660) Los tramos del camino de las montañas nuevas: qué lleva cada pieza en `hueso`, cómo se enciende lo que «Tú» ya anduvo y el andador de losas con su baranda. Lo usan
// reino/sendero.js y el camino del mundo remendado.
import { piedra } from './canteria.js';
import { RUIDO } from './materiales.js';
import { camino, largos } from './terreno.js';
import { mezcla, semilla } from './util.js';
// hueso: de 0 a 1, cuánto se mece · -1.01-L, el muro · -(1000+s), una losa · -(2000+s), las juntas · -(3000+s), arena · de 10 en adelante, una tabla de puente (10·(1+2s) + 5·lo que se mece).
export const LOSA = (s) => -(1000 + s), JUNTA = (s) => -(2000 + s), ARENA = (s) => -(3000 + s), TABLA = (s) => 10 * (1 + Math.round(s * 2));
/** (661) La orilla de tela del camino cosido (remiendo/sendero.js). */
export const ORILLA = (s) => -(4000 + s);
// Cada pieza lleva en `hueso` cuánto la mece el viento o qué parte del camino es (arriba). Todo sale del reloj.
/**
 * El material de los refugios y del camino. Cuando nieva arriba, también se blanquea lo de encima de las piezas. `deDia`: cuánto se tiñe de tibio lo andado a pleno sol (1, lo mismo que de noche), y `brasa`, lo que alumbra;
 * `orilla`, cómo se enciende la orilla de tela, si el camino la lleva; `losa`, (861) de qué está hecho lo que se pisa, y `canto`, lo que alumbra su costado; `viva`, lo que alumbra de noche; `cabeza` y `fin`, (844) lo que un mapa le pone encima a cada cosa, ya encendida.
 */
export const mece = ({ deDia = '', brasa = '.24', orilla = '', losa = '', canto = '.75', viva = '.62', cabeza = '', fin = '' } = {}) => ({
  cabezaV: 'attribute float hueso; uniform float uTu; varying float vHueso, vPiso, vPrende;',
  vertice: `vHueso = hueso; float hu = hueso < 0. ? 0. : hueso; vPiso = -1.;
    if (hueso > 9.) { float k = floor(hueso/10.); hu = (hueso - k*10.)/5.; vPiso = (k - 1.)*.5; vHueso = -1000.; }
    else if (hueso < -999.) vPiso = mod(-hueso, 1000.);
    // Lo que «Tú» ya anduvo. Las dos o tres losas de adelante quedan a medio encender.
    vPrende = vPiso < 0. ? 0. : clamp((uTu + 6.4 - vPiso)/4.4, 0., 1.);
    transformed.x += hu*.42*sin(uTiempo*1.05 + position.z*.22 + position.x*.05); transformed.z += hu*.24*sin(uTiempo*.83 + position.x*.31); transformed.y += hu*.10*sin(uTiempo*1.6 + position.x*.55 + position.z*.5);`,
  cabeza: `uniform float uNevada, uTu; varying float vHueso, vPiso, vPrende; ${RUIDO}${cabeza}`,
  color: `bool esLosa = vHueso < -999. && vHueso > -1999., esJunta = vHueso < -1999. && vHueso > -2999., esArena = vHueso < -2999.${orilla && ' && vHueso > -3999., esOrilla = vHueso < -3999.'};
    float cerca = exp(-max(uTu - vPiso, 0.)/17.), llama = ${orilla && '(esOrilla ? 0. : 1.)*'}vPrende*(vPrende < 1. ? .75 : mix(.70, 1., cerca)), ola = vPrende*exp(-pow((fract(vPiso*.011 - uTiempo*.045) - .5)*13., 2.));
    if (vHueso < -1.005 && vHueso > -999. && nm.y < .6) { // el muro del camino: hiladas a nivel, trabadas
      float fi = floor(vMundo.y/.46), u = (-vHueso - 1.)/1.2 + .5*mod(fi, 2.), az1 = fract(sin(dot(vec2(floor(u), fi), vec2(12.9, 78.2)))*43758.5), fx = fract(u), fy = fract(vMundo.y/.46);
      diffuseColor.rgb *= mix(.60, .80 + .30*az1, smoothstep(.0, .05, fx)*smoothstep(1., .95, fx)*smoothstep(.0, .12, fy)*smoothstep(1., .90, fy)); }
    if (esArena) { float o = sin(vPiso*5.2 + ruido(vMundo.xz*.9)*4.)*.5 + .5, g = ruido(vMundo.xz*9.); diffuseColor.rgb *= .84 + .16*o + .08*g; }
    if (esJunta) diffuseColor.rgb *= .62;
    ${losa}if (esLosa) diffuseColor.rgb *= .94 + .12*ruido(vMundo.xz*3.1 + vMundo.y);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.84,.90,1.), uNevada*smoothstep(.35,.7,nm.y)*smoothstep(25.,32.,vMundo.y)*(vHueso < -.5 ? .55 : 1.));
    // La piedra tibia: dorada por dentro, y más clara en su centro que en su canto.
    diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.80,.33,.07), vec3(1.,.56,.17), smoothstep(.10, .62, diffuseColor.g)), llama*(esJunta ? .3 : mix(.66, .88, smoothstep(.12, .4, diffuseColor.g)))${deDia});${fin}`,
  brillo: `${orilla}if (vHueso < -.5) outgoingLight = mix(outgoingLight, outgoingLight*1.35 + vec3(.050,.066,.105), uNoche*(1. - llama)); // de noche, lo que falta guarda la luz de la luna
    if (llama > .001) {
      float canto = smoothstep(.80, .30, nm.y);
      vec3 sale = esJunta ? vec3(1.,.50,.09)*1.35 : mix(vec3(1.,.44,.09)*mix(${brasa}, ${viva}, uNoche), vec3(1.,.42,.06)*${canto}, canto);
      sale += vec3(.42,.27,.10)*ola;
      outgoingLight = mix(outgoingLight, sale, esJunta ? llama*.92 : 0.) + (esJunta ? vec3(0.) : sale*llama*mix(.62, 1.15, uNoche));
    }`,
});
export const MECE = mece();
/** Los tramos del camino de una clase ('puente', 'tunel' o nada): [desde, hasta]. */
export const tramosDe = (que) => { const r = []; camino.forEach((c, i) => { if (c.que !== que) return; const u = r.at(-1); if (u && u[1] === i - 1) u[1] = i; else r.push([i, i]); }); return r.filter(([a, b]) => b > a); };
/** Cuánto sube el camino en ese punto. */
export const sube = (c, i) => { const n = camino[Math.min(camino.length - 1, i + 1)], b = camino[Math.max(0, i - 1)]; return (n.p.y - b.p.y) / (Math.hypot(n.p.x - b.p.x, n.p.z - b.p.z) || 1); };
/** Un punto de un tramo, de 0 a 1, con `l` metros a un lado y `y` hacia arriba. */
export const enTramo = ([a, b], t, l = 0, y = 0) => { const f = a + (b - a) * t, i = Math.min(b - 1, Math.floor(f)), p = camino[i].p.clone().lerp(camino[i + 1].p, f - i), w = camino[i].w; return [p.x + w.x * l, p.y + y, p.z + w.z * l]; };
export const largoDe = ([a, b]) => { let s = 0; for (let i = a; i < b; i++) s += camino[i].p.distanceTo(camino[i + 1].p); return s; };
/** El camino cavado en la roca: losas que se encienden, su bordillo, y del lado de afuera una baranda de postes y cuerda. Desde `grada` de pendiente (unos 22°) son gradas de verdad: cada losa a nivel, con su contrahuella. */
export function andador(m, tr, { losa, borde, poste = '#6e4026', cuerda = '#ecd9a8', cada = 2.7, medio = 1.02, grada = 0.42, canto = 0.2, alza = 0.12, juntas = null, salvo = null }) {
  const az = semilla(29 + tr[0]), [a, b] = tr, L = largoDe(tr), n = Math.round(L / (juntas ? (m.detalle < 1 ? 1.5 : 1) : m.detalle < 1 ? 1.08 : 0.72)), ej = (t) => camino[Math.min(b, Math.round(mezcla(a, b, t)))];
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = ej(t), ry = Math.atan2(q.t.x, q.t.z), cu = sube(q, Math.round(mezcla(a, b, t))), [x, y, z] = enTramo(tr, t, 0, 0.14); if (salvo && Math.hypot(x - salvo[0], z - salvo[1]) < salvo[2]) continue;
    const es = Math.abs(cu) > grada, rx = es ? 0 : -Math.atan(cu), gira = (az() - 0.5) * 0.06, al = es ? 0.36 + Math.abs(cu) * 0.6 : 0.36;
    m.hueso = LOSA(mezcla(largos[a], largos[b], t));
    if (juntas && !es) { // Losas de verdad, trabadas: tres por hilera (dos en la versión ligera), pegadas, con la junta cambiada de una a otra, y debajo su cama.
      const P = m.detalle < 1 ? (i % 2 ? [0, 0.42, 1] : [0, 0.6, 1]) : i % 2 ? [0, 0.3, 0.68, 1] : [0, 0.4, 0.72, 1], d = L / n; for (let k = 1; k < P.length; k++) { const u = medio * (P[k] + P[k - 1] - 1), w = 2 * medio * (P[k] - P[k - 1]); m.pon(piedra(Math.round((w - 0.05) * 100) / 100, 0.3, Math.round((d - 0.04) * 100) / 100, 0.04, false, true), losa[Math.floor(az() * losa.length)], { x: x + u * Math.cos(ry), y: y + alza - 0.15 + (az() - 0.5) * 0.03, z: z - u * Math.sin(ry), ry, rx }); }
      m.hueso = 0; m.caja(medio * 2 + 0.1, 0.1, d * 1.3, juntas, { x, y: y + alza - 0.12, z, ry, rx });
    } else m.pon(piedra(medio * 2, Math.round(al * 10) / 10, es ? 0.78 : m.detalle < 1 ? 1 : 0.66, es ? 0.035 : 0.06, false, true), losa[Math.floor(az() * losa.length)], { x, y: y + alza - Math.round(al * 10) / 20, z, ry: ry + (es ? 0 : gira), rx });
    m.hueso = 0; if (juntas || i % 2 === 0 || es) for (const l of [-1, 1]) { const [u, v, w] = enTramo(tr, t, (medio + 0.16) * l, canto); m.pon(piedra(0.34, 0.62, juntas && !es ? Math.round(L / n * 97) / 100 : es ? 0.7 : m.detalle < 1 ? 2.1 : 1.4, 0.08, false, true), borde[(i + l + 6) % borde.length], { x: u, y: v, z: w, ry, rx }); }
  }
  if (!poste) return;
  // La baranda va por fuera: del lado que mira al valle.
  const k = Math.max(1, Math.round(L / cada)); let P = [];
  for (let i = 0; i <= k; i++) { const q = ej(i / k), l = q.w.z >= 0 ? 1 : -1, p = enTramo(tr, i / k, l * (medio + 0.22), 0); m.cil(0.1, 0.12, 1.3, poste, { x: p[0], y: p[1] + 0.72, z: p[2], n: 5, abierto: true }); if (P.length && Math.hypot(P.at(-1)[0] - p[0], P.at(-1)[2] - p[2]) > cada * 1.7) { if (P.length > 2) m.tubo(P, 0.06, cuerda, { n: 3, tramos: P.length * 2, tapas: false }); P = []; } P.push([p[0], p[1] + 1.2, p[2]]); }
  if (P.length > 1) m.tubo(P, 0.06, cuerda, { n: 3, tramos: P.length * 2, tapas: false });
}
