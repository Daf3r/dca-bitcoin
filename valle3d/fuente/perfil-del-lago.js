// Sierra de El Salvador al otro lado del lago. Las gargantas se tallan
// antes de sembrar las laderas. La roca, la nieve y los rápidos ocupan el
// mismo relieve visto desde el valle o al rodearlo.
import * as T from 'three';
import { macizo } from './macizo.js';
import { fbm, mezcla, paso, ruido, tabla, tope } from './util.js';

const { abs, cos, sin, hypot, min, max, PI } = Math;
export const perfil = {
  nombre: 'La sierra de las dos aguas',
  x: 162,
  y: 409,
  d: 645,
  margen: 208,
  movimiento: `
    float j = bloque-2.;
    vec3 base = vec3(92.+j*35., 125.-abs(j)*14., 228.-j*11.);
    float a = uTiempo*.27-j*.12;
    float batir = sin(uTiempo*12.+j*2.4)*smoothstep(.12,.65,sin(a*3.+j*.47));
    // Al planear, orientan el cuerpo según la tangente y abren la cola.
    vec3 p = q-base;
    p.y += abs(p.z)*(.19+.55*batir)+j*p.z*.12;
    p.z *= 1.-.17*batir*batir;
    float giro = atan(-.37*sin(a),cos(a));
    p.xz = mat2(cos(giro),sin(giro),-sin(giro),cos(giro))*p.xz;
    vec3 vuelo = vec3(123.*sin(a),18.*sin(a*2.+.45),45.*cos(a));
    q = p+base+vuelo;
    // A la caída del sol se pierden detrás del pinar.
    q.z -= 330.*smoothstep(.39,.88,uNoche);
    q.y -= 122.*smoothstep(.39,.88,uNoche);
  `,
  // (873) El color de cada punto trae sus señas: r, qué tan a la orilla; g, cuánto cae; b, el azar. Donde cae es velo blanco con hebras; donde descansa, agua honda.
  agua: `
        float ori=diffuseColor.r*1.5, cae=smoothstep(.10,.55,diffuseColor.g), az=diffuseColor.b;
        float h1=ruido(vec2(P.x*.62+P.y*.05,P.y*.055+uTiempo*.95)), h2=ruido(vec2(P.x*1.7+7.,P.y*.12+uTiempo*1.7)), h=h1*.6+h2*.4;
        if(ori>.86+.30*(ruido(vec2(vLocal.y*.16+vLocal.z*.21,az*3.+vLocal.x*.05))-.5)*2.) discard;
        vec3 quieta=mix(vec3(.030,.150,.190),vec3(.110,.330,.350),h1)+vec3(.50,.62,.62)*smoothstep(.70,.90,ruido(vec2(P.x*.5+uTiempo*.4,vLocal.z*.6-uTiempo*.8)));
        vec3 velo=mix(vec3(.300,.560,.640),vec3(.98,1.04,1.06),smoothstep(.26,.58,h+.10*(1.-ori)));
        diffuseColor.rgb=mix(quieta,velo,max(cae,.55*smoothstep(.55,.95,ori)));`,
  arma({ m, az, cipres, parte, piel }) {
    // Cada estación del río da la profundidad en el plano, el centro,
    // la cota del agua y la distancia al borde. El salto usa más secciones.
    const borde = [];
    function canal(filas) {
      const columna = j => tabla(filas.map(f => [f[0], f[j]]));
      const x = columna(1),
        y = columna(2),
        r = columna(3);
      const inicio = filas[0][0],
        fin = filas.at(-1)[0],
        estaciones = [];
      for (let i = 0; i < filas.length - 1; i++) {
        const z = filas[i][0],
          d = filas[i + 1][0] - z;
        const n = Math.ceil(max(d / 3, abs(y(z) - y(z + d)) / 5));
        for (let j = 0; j < n; j++) estaciones.push(z + (d * j) / n);
      }
      estaciones.push(fin);
      for (const z of estaciones)
        for (const l of [-1, 1]) {
          borde.push([x(z) + r(z) * l * 0.87, z], [x(z) + (r(z) + 1.7) * l, z]);
        }
      return { x, y, r, inicio, fin, estaciones };
    }
    // Tres ventanas en la nieve, dos torrentes y un remanso que cambia
    // la dirección de la caída. Ninguna rama termina en el aire.
    const rios = [
      canal([
        [-29, -18, 166, 1.7],
        [-12, -17, 158, 2.6],
        [4, -27, 142, 3.3],
        [22, -6, 119, 2.47],
        [26, -4, 89, 3.4],
        [41, -11, 81, 4.3],
        [54, -1, 76, 3.2],
        [68, 11, 61, 4.1],
        [74, 16.48, 59, 6],
      ]),
      canal([
        [-5, 76, 142, 1.9],
        [11, 68, 132, 2.9],
        [32, 80, 114, 3.5],
        [38, 76, 87, 3.8],
        [51, 62, 83, 5.7],
        [62, 45, 69, 3.65],
        [74, 33.52, 59, 6],
      ]),
      canal([
        [74, 25, 59, 12],
        [79, 25, 58.9, 18],
        [88, 22, 58.6, 19],
        [98, 14, 58.2, 9],
        [107, 9, 53, 5.7],
        [109, 9, 30, 5.2],
        [116, 13, 19, 10],
        [134, 35, 18.2, 8.1],
        [142, 42, 15, 6.8],
        [147, 44, -17, 5.4],
        [153, 42, -39, 6.9],
        [167, 25, -46, 10.5],
        [181, 27, -62, 8],
        [202, 34, -71, 17],
      ]),
    ];
    function cauce(x, z) {
      let mejor = Infinity,
        altura = 0,
        d = 0;
      for (const r of rios) {
        const u = tope(z, r.inicio, r.fin);
        const dist = hypot(x - r.x(u), (z - u) * 2) - r.r(u);
        if (dist < mejor) {
          mejor = dist;
          altura = r.y(u);
          d = abs(z - u);
        }
      }
      return [mejor, altura, d];
    }
    function cota(x, z) {
      const a = x + 16 * (ruido(x * 0.036, z * 0.014) - 0.5),
        b = z + 12 * (ruido(x * 0.014, z * 0.036) - 0.5);
      const loma = (u, v, h, c, d) => h - hypot((a - u) * c, (b - v) * d);
      const cresta = max(
        loma(-198, -33, 114, 1.56, 1.33),
        loma(-145, -76, 162, 1.35, 1.2),
        loma(-28, -54, 216, 1.06, 1.1),
        loma(61, -39, 185, 1.17, 1.11),
        loma(105, -50, 153, 1.31, 1.33),
        loma(204, -87, 143, 1.32, 1.23),
        loma(-86, 47, 100, 1.15, 1.03),
        loma(122, 52, 87, 1.04, 0.92)
      );
      const erosiona = 74 * (fbm(a * 0.021, b * 0.013) - 0.5) + 28 * (ruido((a + b * 0.39) * 0.082, b * 0.03) - 0.5);
      const crudo = cresta + erosiona - 47 * paso(60, 188, z);
      const falda = mezcla(crudo, -98, paso(0.77, 0.994, hypot(x / 337, z / 253)));
      const [dist, h, cabo] = cauce(x, z);
      if (dist >= 64) return falda;
      const ribera = h + 1.2 + dist * 0.43 + 4 * (ruido(x * 0.08, z * 0.095) - 0.5);
      const ladera = mezcla(tope(falda, ribera, ribera + 12), falda, paso(12, 64, dist));
      const tallado = mezcla(h - 2.5, ribera, paso(-0.4, 1.6, dist));
      return mezcla(tallado, ladera, paso(2, 49, dist + 1.55 * cabo));
    }
    const verde = new T.Color('#509449'),
      musgo = new T.Color('#204e47'),
      tierra = new T.Color('#88856c');
    const roca = new T.Color('#465d74'),
      nieve = new T.Color('#f6f9ee'),
      verdin = new T.Color('#599d80'),
      mojada = new T.Color('#263a45');
    const pinta = (color, x, y, z, ny) => {
      const veta = ruido(x * 0.037, z * 0.033),
        cara = fbm(x * 0.015, z * 0.046, 3);
      const alta = y + 33 * (veta - 0.5) + 31 * (cara - 0.5);
      color
        .copy(musgo)
        .lerp(verde, tope(0.13 + cara * 0.94))
        .lerp(verdin, paso(72, 131, alta));
      const talud = 1 - paso(0.25, 0.72, ny);
      color.lerp(tierra, 0.61 * talud).lerp(roca, max(paso(82, 130, alta), talud * 0.73));
      color.lerp(nieve, paso(132, 156, alta + 18 * ny - 16 * talud));
      // (873) Junto al agua la peña está mojada: oscura, con musgo donde se remansa.
      const moja = paso(15, 1, cauce(x, z)[0] + 7 * (veta - 0.5));
      if (moja > 0) color.lerp(mojada, 0.78 * moja * (y > 126 ? 0.45 : 1)).lerp(verdin, 0.22 * moja * paso(0.5, 0.8, ny));
      return color;
    };
    const piso = piel(1, () => macizo(m, { ancho: 337, fondo: 253, pasoMalla: 8.15, cota, pinta, borde }));
    // Cada cauce se compone de una lámina cóncava, el hilo de corriente
    // y una orilla de espuma dentada. El centro va libre entre los saltos.
    function rapido({ x, y, r, estaciones }) {
      const pos = [],
        col = [],
        ix = [];
      const orilla = [-1.42, -1, -0.81, -0.58, -0.16, 0.27, 0.65, 0.91, 1.42];
      // La entrada del remanso comparte todos los vértices de los dos
      // afluentes. Dejar tres superficies superpuestas aquí hacía parpadear el agua.
      const cortes = estaciones[0] === 74 ? [...orilla.map(l => l * 0.5 - 0.71), ...orilla.slice(1).map(l => l * 0.5 + 0.71)] : orilla;
      const n = cortes.length;
      estaciones.forEach((z, i) => {
        const k = paso(0.44, 2.6, y(z - 0.5) - y(z + 0.5)),
          a = x(z),
          h = y(z),
          w = r(z);
        cortes.forEach((l, j) => {
          const u = a + w * l;
          const orilla = z === 74 ? abs(u - 25) / 12 : abs(l),
            espumaOrilla = paso(0.58, 0.97, orilla);
          const b = ruido(u * 0.87, z * 0.25);
          pos.push(u, h + 0.16 * b + 0.16 * espumaOrilla - 0.44 * paso(1, 1.5, orilla), z);
          col.push(orilla / 1.5, k, b);
          if (!i || !j) return;
          const f = i * n + j;
          ix.push(f - n - 1, f - 1, f, f - n - 1, f, f - n);
        });
      });
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      g.setIndex(ix);
      g.computeVertexNormals();
      piel(3, () => m.pon(g, new Float32Array(col)));
    }
    rios.forEach(rapido);
    const trozo = new T.IcosahedronGeometry(1);
    const piedras = ['#344655', '#939886'];
    for (const r of rios) {
      for (const z of r.estaciones) {
        if (yDeSalto(r, z)) {
          for (let j = 0; j < 4; j++) {
            const x = r.x(z) + r.r(z) * (az() * 1.89 - 0.95);
            m.pon(trozo, '#dff0f2', { x, y: r.y(z) + 0.36, z, sx: 1.4 + az() * 1.7, sy: 0.64 + az() * 2.4, sz: 2.41 });
          }
        }
        if (az() > 0.5) continue;
        const x = r.x(z) + (r.r(z) + 4 + az() * 6) * (az() < 0.5 ? 1 : -1),
          y = piso(x, z),
          h = 2 + az() * 4;
        if (!Number.isFinite(y)) continue;
        piel(1, () =>
          m.pon(trozo, y > 121 ? ['#77869a', '#fafceb'] : piedras, { x, y: y - h * 0.39, z, sx: h * 1.29, sy: h, sz: h * 0.82, rz: az() - 0.5 })
        );
      }
    }
    function yDeSalto(r, z) {
      return r.y(z - 1.6) - r.y(z) > 1.7 && r.y(z) - r.y(z + 1) < 1.2;
    }
    for (let i = 0; i < 255; i++) {
      const x = az() * 476 - 238,
        z = az() * 191 - 8,
        y = piso(x, z);
      if (!(y > -60 && y < 99) || cauce(x, z)[0] < 8 || ruido(x * 0.017, z * 0.022) < 0.31) continue;
      const h = 8 + az() * 11;
      cipres(x, y - 1, z, h, '#154944', i % 6 ? '#48905e' : '#96bb55');
    }
    // Tres golondrinas. Garganta clara, lomo oscuro y cola ahorquillada.
    const pluma = new T.OctahedronGeometry(1);
    for (const j of [-1, 0, 1])
      parte(2 + j, () => {
        m.en({ x: 92 + 35 * j, y: 125 - 14 * Math.abs(j), z: 228 - 11 * j }, () => {
          const tinta = '#192b48';
          m.pon(pluma, ['#fff3d6', tinta], { sx: 5.9, sy: 2.05, sz: 1.82 });
          m.esfera(1.76, tinta, { x: 3.57, y: 0.78, n: 6 });
          m.cil(0.72, 0.02, 2, '#ec8941', { x: 5.72, y: 0.68, n: 5, rz: -1.57 });
          for (const l of [-1, 1]) {
            m.pon(pluma, tinta, { x: -5.75, z: l * 1.44, sx: 4.1, sy: 0.54, sz: 0.81, ry: l * 0.33 });
            m.pon(pluma, tinta, { x: 0.41, z: l * 4.8, sx: 2.56, sy: 0.78, sz: 6.6, ry: l * 0.29 });
            m.pon(pluma, tinta, { x: -1.23, z: l * 10.2, sx: 1.45, sy: 0.47, sz: 6.51, ry: -l * 0.71 });
          }
        });
      });
  },
};
