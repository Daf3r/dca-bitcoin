// Laderas de hierba doblada por el viento, con franjas de amapolas,
// margaritas y flores de espiga alrededor de las peñas.
import { pastoBajo } from './pasto-bajo.js';

export const PRADERA = `
  float ribazo = abs(curva + (m2-.5)*3.);
  float verde = (1.-smoothstep(.8,5.4,ribazo))*.66 + .31*smoothstep(.52,.77,m1);
  float haz = ruido(vec2(P.x*.54+P.z*.15,P.z*2.3 + m2*.75));
  vec3 pasto = mix(vec3(.052,.21,.092),vec3(.29,.47,.131),clamp(m1*.7+haz*.42,.0,1.));
  pasto *= mix(vec3(1.),vec3(1.31,1.07,.88),uSeca);
  c = mix(c,pasto,verde*dentro);
  c *= 1. + dentro * (.25*(haz-.5)+.12*sin(curva*1.18-hn*4.5));`;

export function siembra({ m, az, piso, libre, marca, planta, curva, mata, piedra, hoja, grano }) {
  const tonos = [
    ['#d03628', '#ff8052'],
    ['#ffd59a', '#fffbec'],
    ['#365bb7', '#a6bbff'],
    ['#f09823', '#ffe081'],
  ];
  for (const [x, d, j] of [
    [-42, 1, 2],
    [-37, -1, 1],
    [-32, 8, 0],
    [-24, 9, 2],
    [-10, -1, 0],
    [-5, 5, 3],
    [4, 2, 1],
    [14, -3, 2],
    [18, 4, 0],
    [28, 10, 3],
    [41, 2, 0],
    [47, -1, 2],
  ]) {
    const z = curva(x) + d;
    const ancho = 3 + az() * 2;
    if (j !== 1) {
      for (let i = 0; i < 4; i++) piedra(x - 0.7 + i * 0.75, z + az(), 0.3 + az() * 0.9, ['#655947', '#beb48b']);
    }
    for (let i = 0; i < 25; i++) {
      const u = (az() - 0.5) * 2,
        xx = x + ancho * u,
        zz = z + (az() - 0.5) * 3.4 + 2 * u * u;
      const flor = az() > 0.79 ? (j + 1) % 4 : j,
        alto = 0.37 + az() * 0.56;
      if (i % 3) mata(xx, zz, flor === 2 ? alto * 1.33 : alto, tonos[flor], flor === 2);
      // Espadas de zacate con el borde iluminado.
      else
        planta(
          xx,
          zz,
          () => {
            for (let k = 0; k < 5; k++)
              m.en({ ry: k * 1.38 }, () => {
                const h = 0.24 + az() * 0.37;
                m.pon(hoja, ['#437337', '#d2c360'], { y: h * 0.46, z: h * 0.27, sx: 0.06, sy: h * 0.68, sz: 0.053, rx: 0.44 + az() * 0.28 });
              });
          },
          -1
        );
    }
  }
  // Flores de tallo alto en el ribazo y una franja baja de margaritas
  // siguiendo las piedras. Se insinúan las dos curvas sin cercar el prado.
  for (const [desde, hasta, d, j] of [
    [-54, -36, 6, 3],
    [-35, -12, 12, 1],
    [-13, 4, 7, 2],
    [9, 29, 10, 0],
    [37, 52, 4, 2],
  ]) {
    for (let i = 0; i < 46; i++) {
      const t = (i + az()) / 46,
        x = desde + (hasta - desde) * t;
      const z = curva(x) + d + 2.1 * Math.sin(6 * t) + 1.38 * (az() - 0.5);
      const a = 0.32 + (0.36 + 0.62 * Math.sin(Math.PI * t)) * (0.4 + 0.53 * az());
      if (i % 9 === 2) piedra(x, z, 0.51 + a * 0.33, ['#54493d', '#ac9665']);
      else if (i % 3 === 0 || j === 2) mata(x, z, j === 2 ? a * 1.19 : a, tonos[i % 5 ? j : 1], j === 2);
      else
        planta(
          x,
          z,
          () => {
            for (const k of [-1, 1]) {
              m.pon(hoja, ['#3a7129', '#babb51'], { x: 0.108 * k, y: a * 0.25, sx: 0.078, sy: a * 0.49, sz: 0.056, rz: 0.63 * k });
              m.pon(grano, tonos[i % 4 ? j : 1], { x: -0.126 * k, y: a * 0.55, sx: 0.175, sy: 0.129, sz: 0.16, rz: -0.29 * k });
            }
          },
          -1
        );
    }
  }
  pastoBajo({ m, piso, libre, marca }, { flores: [['#d8cf9a', '#ffffff'], ['#d9622c', '#ffb45e'], ['#4f6fd0', '#a9bbff'], ['#d9a02c', '#ffe89a']] }); // (873)
  return 'Los rodales de amapolas';
}
