// (873) Las lomas de siempre del otro lado del lago, con su bosque. El valle ya trae las suyas (../lomas.js).
import * as T from 'three';
import { VOLCAN } from './confines.js';
import { F, OJO, rayo } from './encuadre.js';
import { EPOCA } from './epoca.js';
import { LEJOS } from './geometria.js';
import { sierra } from './lejania.js';
import { mate, RUIDO } from './materiales.js';
import { fbm, mezcla, paso, semilla, tabla } from './util.js';

export function lomas() {
  const l = [], TINTE = 'diffuseColor.rgb *= mix(vec3(1.), uTinte*vec3(1.05, .85, 1.1), smoothstep(0., .15, uNoche));', m = mate({}, { color: TINTE }), volcan = tabla(LEJOS.filter((_, i) => i % 2 === 0));
  const cr = (px) => (px < -20 ? mezcla(294, 330, paso(-20, -260, px)) + (fbm(px * 0.012, 2) - 0.5) * 40 * paso(-20, -200, px) : px > 1950 ? 334 - 46 * paso(1950, 2250, px) * paso(2600, 2350, px) + (fbm(px * 0.012, 5) - 0.5) * 24 : volcan(px));
  l.push(new T.Mesh(sierra({ cresta: cr, d: 1250, fondo: 260, filas: 12, ...VOLCAN, barranco: 0.9, ancho: 0.03, salto: 12 }), m));
  const b = (base, amp, k, s) => (px) => base - (fbm(px * k + s, s, 3) - 0.5) * amp;
  l.push(new T.Mesh(sierra({ cresta: b(372, 46, 0.006, 3), d: 1000, fondo: 130, filas: 6, abajo: '#4f8a72', arriba: '#6aa286', barranco: 0.5 }), m));
  l.push(new T.Mesh(sierra({ cresta: b(399, 40, 0.0075, 11), d: 830, fondo: 110, filas: 6, abajo: '#3d7a5c', arriba: '#5b9a70', barranco: 0.4 }), m));
  // La orilla con bosque: alta a los lados y casi al ras del agua junto a la montaña.
  const lado = (px) => mezcla(438, 482, paso(150, 760, px)) - 52 * paso(1400, 1560, px) + 14 * paso(1650, 1960, px) - 10 * paso(2100, 2400, px) - (fbm(px * 0.011 + 2, 6, 3) - 0.5) * 22 - 8 * paso(-100, -500, px);
  const orilla = sierra({ cresta: lado, d: 690, fondo: 62, filas: 6, abajo: '#5c9a55', arriba: '#3f7f52', barranco: 0.25 });
  // (530) En la época seca, los potreros entre los pinos también se doran.
  l.push(new T.Mesh(orilla, mate({}, { cabeza: `${RUIDO}\n${EPOCA}`, color: `if (uSeca > .004) diffuseColor.rgb = secado(diffuseColor.rgb, clamp(ruido(vMundo.xz*vec2(.030, .06) + 3.), 0., 1.), .72);\n${TINTE}` })));
  // Sus pinos: conos de pocas caras; a esa distancia basta la silueta.
  const cono = new T.ConeGeometry(1, 3.2, 5, 1).translate(0, 1.5, 0), az = semilla(31), n = 760, im = new T.InstancedMesh(cono, mate({ vertexColors: false, color: '#2f6f55' }), n), M = new T.Matrix4(), c = new T.Color();
  for (let i = 0; i < n; i++) {
    const px = az() < 0.55 ? mezcla(-700, 730, az()) : mezcla(1500, 2650, az()), u = 0.25 + 0.75 * az() ** 0.5, d = 690 - 62 * (1 - u), H = rayo(px, lado(px), 690).y, y = mezcla(-3, H, u ** 1.35), s = 1.5 + az() * 1.7;
    M.compose(new T.Vector3(((px - 960) / F) * 690, y - 0.4, OJO.z - d), new T.Quaternion(), new T.Vector3(s, s * (1 + az() * 0.5), s));
    im.setMatrixAt(i, y < -0.6 ? M.makeScale(0, 0, 0) : M);
    im.setColorAt(i, c.set('#ffffff').multiplyScalar(0.75 + az() * 0.6));
  }
  im.frustumCulled = false;
  l.push(im);
  return l;
}
