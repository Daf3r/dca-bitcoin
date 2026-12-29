// La terraza de los cinco. El piso acaba en y = 0. La baranda y los
// faroles dejan libre la circunferencia que recorre el telón al cerrar.
import * as T from 'three';
import { mate, RUIDO } from './materiales.js';
import { Modelo } from './util.js';

const oro = ['#975321', '#ffe195'],
  tinta = '#20315b',
  mar = '#206c70';
const piedra = ['#775957', '#f2dab0'],
  luz = '#ffe598';
const vuelta = Math.PI * 2,
  lados = 96;

// Una sola superficie de piedra. Las puntas de la rosa y los rombos de
// esmalte comparten los vértices del piso. No hay calcomanías sobre las que
// bailen los pies ni pequeños saltos de altura entre caliza, latón y pizarra.
function mosaico(m) {
  const pos = [],
    color = [],
    c = new T.Color(),
    centro = [0, 0, 0];
  const caliza = ['#d9c699', '#e3d1ac', '#e7d5b3', '#dfcea7', '#e8d4ab'];
  let previo;
  function corona(r, tono) {
    const borde = Array.from({ length: lados }, (_, i) => {
      const a = (vuelta * i) / lados,
        radio = typeof r === 'function' ? r(i) : r;
      return [Math.sin(a) * radio, 0, Math.cos(a) * radio];
    });
    for (let i = 0; i < lados; i++) {
      const j = (i + 1) % lados;
      const q = typeof tono === 'function' ? tono(i) : tono;
      c.set(q);
      if (previo) pos.push(...previo[i], ...borde[i], ...borde[j], ...previo[i], ...borde[j], ...previo[j]);
      else pos.push(...centro, ...borde[i], ...borde[j]);
      for (let k = previo ? 6 : 3; k > 0; k--) c.toArray(color, color.length);
    }
    previo = borde;
  }
  corona(0.27, mar);
  corona(0.36, '#c38b3a');
  const rosa = i => 0.56 + Math.abs((i % 12) - 6) * 0.19;
  corona(rosa, i => (Math.floor(i / 6) % 2 ? '#c0a47a' : '#b49c79'));
  corona(i => rosa(i) + 0.064, '#f6dfaa');
  for (let j = 0; j < 4; j++) {
    const s = [8, 6, 4, 4][j];
    corona(2.07 + 0.8 * j, i => caliza[(Math.floor((i + (j * s) / 2) / s) * 3 + j) % caliza.length]);
  }
  corona(4.53, mar);
  corona(4.62, '#e6b559');
  const zig = i => Math.abs((i % 6) - 3) / 3;
  corona(i => 4.71 + 0.23 * zig(i), '#f5e6c1');
  corona(
    i => 5.27 - 0.23 * zig(i),
    i => (Math.floor(i / 6) % 2 ? '#aa7332' : mar)
  );
  corona(5.37, '#f5e6c1');
  corona(5.46, '#d69c41');
  corona(5.68, tinta);
  corona(5.9, '#f4cb77');
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  m.hueso = 2;
  m.pon(g, new Float32Array(color));
  m.hueso = 0;
}

export function balcon() {
  const grupo = new T.Group(),
    m = new Modelo();
  grupo.name = 'El trébol de los vientos';
  function enciende(f) {
    m.hueso = 1;
    f();
    m.hueso = 0;
  }
  mosaico(m);
  // El canto tiene los mismos 96 lados en los dos niveles de detalle.
  m.pon(new T.CylinderGeometry(5.9, 5.76, 0.22, lados, 1, true), oro, { y: -0.11 });
  m.cil(5.64, 5.78, 0.16, ['#623e32', '#a77448'], { y: -0.28, n: 64 });
  m.cil(5.45, 5.69, 0.68, [tinta, '#346a91'], { y: -0.62, n: 64 });
  m.cil(5.47, 5.65, 0.17, oro, { y: -0.96, n: 64 });
  m.cil(3.13, 5.47, 0.94, piedra, { y: -1.5, n: 48 });
  m.cil(3.29, 3.46, 0.14, mar, { y: -1.98, n: 48 });
  m.cil(2.74, 3.34, 0.28, oro, { y: -2.14, n: 32 });
  m.cil(1.1, 2.87, 0.77, tinta, { y: -2.63, n: 16 });
  const gema = new T.OctahedronGeometry(1);
  enciende(() => m.pon(gema, ['#318789', '#adffdd'], { y: -2.95, sx: 1.45, sy: 1.7, sz: 1.45 }));
  const can = new T.Shape();
  can.moveTo(2.66, -2.23);
  can.bezierCurveTo(3.87, -2.58, 3.83, -1.32, 5.3, -1.36);
  can.lineTo(5.53, -0.98);
  can.lineTo(4.62, -0.97);
  can.lineTo(2.66, -1.85);
  can.closePath();
  for (let i = 0; i < 16; i++) {
    m.en({ ry: (vuelta * i) / 16 }, () => {
      // Ménsulas talladas con filete de bronce. Su remate entra en el
      // cuerpo de la terraza y tapa la junta con la cornisa.
      m.placa(can, 0.41, piedra, { ry: -Math.PI / 2, x: 0.205, curva: 5 });
      m.tubo(
        [
          [0, -2.16, 2.7],
          [0, -2.25, 3.14],
          [0, -1.67, 4.27],
          [0, -1.37, 5.2],
        ],
        0.081,
        oro,
        { tramos: 10, n: 5 }
      );
      m.cil(0.25, 0.32, 0.3, piedra, { z: 5.19, y: -1.18, n: 8 });
      if (i !== 0) {
        m.pon(gema, oro, { z: 5.62, y: -0.6, sx: 0.42, sy: 0.38, sz: 0.22 });
        enciende(() => m.pon(gema, '#82d3bc', { z: 5.76, y: -0.6, sx: 0.21, sy: 0.22, sz: 0.14 }));
      }
      m.en({ ry: Math.PI / 16 }, () => {
        m.tubo(
          [
            [-1.1, -0.46, 5.59],
            [0, -0.76, 5.6],
            [1.1, -0.46, 5.59],
          ],
          0.039,
          oro,
          { tramos: 8, n: 5, tapas: false }
        );
        m.esfera(0.09, oro, { y: -0.78, z: 5.62, n: 6 });
      });
    });
  }
  // Relieve de esmalte y latón. Las seis valvas salen del engaste y dan
  // volumen a las tres hojas cuando se mira desde la muralla.
  m.en({ y: -0.96, z: 5.89 }, () => {
    const disco = (r, c, z, h) => m.cil(r, r, h, c, { z, rx: Math.PI / 2, n: 32 });
    disco(0.93, oro, -0.15, 0.53);
    disco(0.83, tinta, 0.11, 0.1);
    disco(0.75, mar, 0.156, 0.067);
    m.pon(new T.TorusGeometry(0.77, 0.037, 6, 36), oro, { z: 0.19 });
    for (let i = 0; i < 3; i++)
      m.en({ rz: (vuelta * i) / 3 }, () => {
        for (const l of [-1, 1]) m.esfera(0.177, oro, { x: l * 0.12, y: 0.369, z: 0.219, sy: 1.46, sz: 0.63, rz: -l * 0.42, n: 10 });
        m.pon(gema, oro, { y: -0.61, z: 0.22, sx: 0.062, sy: 0.097, sz: 0.054 });
      });
    m.esfera(0.168, luz, { z: 0.296, n: 10, sz: 0.78 });
  });

  for (let i = -3; i <= 3; i++)
    m.en({ ry: Math.PI + i * 0.36 }, () => {
      const extremo = Math.abs(i) === 3,
        z = extremo ? 6.13 : 5.78;
      // Los dos faroles descansan en salientes de obra. La cubierta más
      // ancha queda por fuera de r = 5,47 m aun con el telón desplegado.
      if (extremo) {
        m.cil(0.25, 0.55, 0.69, piedra, { y: -0.6, z: 5.88, n: 10, rx: 0.48 });
        m.cil(0.47, 0.49, 0.17, oro, { y: -0.074, z, n: 12 });
      }
      m.cil(0.23, 0.21, 0.15, piedra, { y: 0.074, z, n: 8 });
      m.cil(0.17, 0.122, 0.94, piedra, { y: 0.55, z, n: 8 });
      m.cil(0.23, 0.22, 0.13, oro, { y: 0.98, z, n: 8 });
      if (i < 3) {
        const siguiente = i === 2 ? 6.13 : 5.78;
        const dx = Math.sin(0.36) * siguiente,
          dz = Math.cos(0.36) * siguiente - z;
        for (const y of [0.33, 0.91]) {
          m.caja(Math.hypot(dx, dz), 0.11, 0.105, y < 0.5 ? mar : oro, { x: dx / 2, y, z: z + dz / 2, ry: -Math.atan2(dz, dx) });
        }
        for (const f of [0.25, 0.5, 0.75]) {
          m.cil(0.046, 0.046, 0.54, tinta, { x: dx * f, y: 0.62, z: z + dz * f, n: 5 });
          if (f === 0.5) m.pon(gema, oro, { x: dx * f, y: 0.62, z: z + dz * f, sx: 0.14, sz: 0.14, sy: 0.21 });
        }
      }
      if (extremo) {
        m.cil(0.105, 0.069, 1.57, tinta, { y: 1.8, z, n: 8 });
        for (const y of [1.12, 2.44]) m.cil(0.14, 0.14, 0.084, oro, { y, z, n: 8 });
        m.cil(0.13, 0.43, 0.26, oro, { y: 2.64, z, n: 6 });
        enciende(() => m.cil(0.31, 0.38, 0.75, ['#f59435', '#fff5be'], { y: 3.12, z, n: 6 }));
        for (let k = 0; k < 6; k++)
          m.en({ z, ry: (k * vuelta) / 6 }, () => {
            m.cil(0.033, 0.033, 0.83, tinta, { y: 3.12, z: 0.345, rx: 0.09, n: 5 });
          });
        m.cil(0.56, 0.48, 0.09, oro, { y: 3.5, z, n: 6 });
        m.cil(0.52, 0.22, 0.27, [tinta, '#37678d'], { y: 3.66, z, n: 6 });
        m.cil(0.24, 0.035, 0.28, ['#21355d', '#629fb3'], { y: 3.92, z, n: 6 });
        m.esfera(0.103, oro, { y: 4.05, z, n: 7 });
      }
    });
  const g = m.geometria(0);
  g.setAttribute('vidrio', g.getAttribute('hueso'));
  g.deleteAttribute('hueso');
  const o = new T.Mesh(
    g,
    mate(
      {},
      {
        cabezaV: 'attribute float vidrio; varying float vVidrio; varying vec2 vLosa;',
        vertice: 'vVidrio = vidrio; vLosa=position.xz;',
        cabeza: RUIDO + 'varying float vVidrio; varying vec2 vLosa;',
        color: `if(vVidrio>1.5){
      float r=length(vLosa);
      float a=atan(vLosa.x,vLosa.y+.00001)/6.2831853;
      float fila=clamp(floor((r-1.27)/.8),0.,3.);
      float n=fila<.5 ? 12. : fila<1.5 ? 16. : 24.;
      float dx=abs(fract(a*n+.5*fila+.5)-.5)*r*6.2831853/n;
      float dr=abs(fract((r-1.27)/.8+.5)-.5)*.8;
      float ancho=max(.002,fwidth(r));
      float rosa=.56 + abs(fract(a*8.)-.5)*2.28;
      float junta=min(r>1.68 ? dr : .8,r>rosa+.064 ? dx : .8);
      float sombra=(1.-smoothstep(.006,.016+ancho,junta))*(1.-smoothstep(.03,.12,ancho));
      vec2 p=vLosa*vec2(2.7,4.6);
      float veta=ruido(p*.5);
      float grano=ruido(p*5.+veta);
      float b=.79+.19*veta+.16*grano-.31*sombra;
      diffuseColor.rgb*=r<4.47 ? b : .85+.26*veta;
    }`,
        brillo: 'if(vVidrio>.5 && vVidrio<1.5)outgoingLight += diffuseColor.rgb*(.13 + uFaroles*1.14);',
      }
    )
  );
  o.receiveShadow = true;
  grupo.add(o);
  return grupo;
}
