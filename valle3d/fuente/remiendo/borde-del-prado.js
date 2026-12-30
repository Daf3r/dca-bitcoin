// Una costura une una lengua de páramo frío al suelo cobrizo del volcán.
// Las puntadas nacen en las dos caras de la loma y los cristales entre ellas.
import * as T from 'three';

export const PRADERA = `
  float anchoCostura = max(.09,fwidth(curva));
  float ladoFrio = .5+.5*sin(.193*P.x + .231*curva + (m1-.5)*2.);
  float frio = mix(1.-ladoFrio,ladoFrio,smoothstep(-.3,.3,curva));
  vec3 retazo = mix(mix(vec3(.32,.106,.153),vec3(.64,.296,.108),m2),
      mix(vec3(.049,.212,.323),vec3(.049,.534,.383),m2),frio);
  float fuerza = dentro*.80*(1.-smoothstep(.4,3.6,abs(curva)+(m2-.5)*2.)); // solo junto a la costura: más allá sigue la colcha (prado-cosido.js)
  c = mix(c,retazo*(.94+.34*hierba),fuerza);
  // Dos orillas más oscuras y el pespunte de oro en la junta.
  float canto = abs(abs(curva)-1.26);
  float dobladillo = 1.-smoothstep(.06,.17+anchoCostura,canto);
  c = mix(c,vec3(.073,.029,.089),dobladillo*dentro*.68);
  hiloPrado = dentro*(1.-smoothstep(.045,.07+anchoCostura,abs(curva)));
  c *= 1. - .5*dentro*(1.-smoothstep(.04,.55+anchoCostura,abs(curva)));
  c = mix(c,vec3(.85,.45,.095),hiloPrado);
  claro = max(claro,fuerza*.61);`;

export function siembra({ m, az, piso, libre, curva, mata, piedra, planta, marca }) {
  const hilo = ['#c6632a', '#fff2a8'],
    cristal = [
      ['#0a677b', '#9cfff8'],
      ['#b74029', '#ffc363'],
    ];
  // Seis facetas alrededor de un ápice desplazado. Los dos anillos
  // superiores se estrechan y se inclinan en direcciones distintas.
  const veta = new T.CylinderGeometry(1, 1, 1, 6, 2).toNonIndexed();
  const p = veta.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    if (y > 0) p.setXYZ(i, 0.23 + 0.046 * x, 0.987 + 0.013 * z, 0.045 * z);
    else p.setY(i, y < 0 ? -0.24 : 0.68 + 0.085 * x);
  }
  veta.computeVertexNormals();
  for (let i = -38; i <= 38; i++) {
    const x = i * 1.32,
      z = curva(x);
    const a = x - 0.26,
      b = x + 0.26,
      za = curva(a) - 0.83,
      zb = curva(b) + 0.83;
    if (!libre(a, za) || !libre(b, zb) || !libre(x, z)) continue;
    const pa = piso(a, za),
      pb = piso(b, zb);
    marca(x, z, 0.62, 0.35);
    m.hueso = 0.9;
    m.tubo(
      [
        [a, pa - 0.13, za],
        [a, pa + 0.13, za],
        [x, piso(x, z) + 0.28, z],
        [b, pb + 0.13, zb],
        [b, pb - 0.13, zb],
      ],
      0.101,
      hilo,
      { n: 5, tramos: 7, tapas: false }
    );
    m.hueso = 0;
    for (const [u, v, y] of [
      [a, za, pa],
      [b, zb, pb],
    ]) {
      marca(u, v, 0.56);
      m.cil(0.235, 0.196, 0.28, ['#25183a', '#a66b52'], { x: u, y: y - 0.045, z: v, n: 6 });
      m.cil(0.22, 0.21, 0.043, hilo, { x: u, y: y + 0.093, z: v, n: 8 });
    }
  }
  for (const [x, d, j] of [
    [-42, -1, 0],
    [-34, 10, 1],
    [-24, 9, 0],
    [-10, 2, 1],
    [1, -2, 0],
    [12, 3, 1],
    [18, -3, 0],
    [41, 2, 1],
  ]) {
    const z = curva(x) + d;
    for (let i = -3; i <= 3; i++) {
      const h = (2.38 - Math.abs(i) * 0.48) * (0.76 + az() * 0.51),
        r = 0.19 + 0.072 * h;
      planta(
        x + i * 0.59,
        z + (i % 2 ? 0.55 : -0.27) + az() * 0.32,
        () => {
          m.pon(veta, cristal[j], { sx: r, sy: h, sz: r, rz: -i * 0.19, rx: 0.18 * Math.sin(i) });
        },
        2,
        0.94,
        0.18
      );
    }
    for (let i = 0; i < 10; i++) {
      const xx = x + (az() - 0.5) * 6,
        zz = z + az() * 2;
      if (i % 3 === 0) piedra(xx, zz, 0.36 + az() * 0.53, ['#51354c', '#a485a0']);
      else mata(xx, zz, az() * 0.5 + 0.51, cristal[1 - j], true);
    }
  }
  return 'La costura del desfiladero';
}
