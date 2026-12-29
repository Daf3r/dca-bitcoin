// (777) Moldes de los siete juguetes. En la escena solo quedan las piezas rígidas
// reunidas por eje, las dos tandas de semillas y su mica. Las medidas son metros.
import * as T from 'three';
import { Modelo } from './util.js';
import { mate } from './materiales.js';

export const paleta = {
  nogal: '#713f2d',
  cacao: '#442b26',
  miel: '#dc9045',
  canela: '#aa592f',
  crema: '#ffedbd',
  laton: '#da9535',
  oro: '#ffd579',
  cobre: '#bf7033',
  sombra: '#663631',
  rojo: '#d3433a',
  coral: '#f47754',
  tinta: '#202b41',
  noche: '#202d56',
  azul: '#34549c',
  anil: '#213a7d',
  agua: '#2d9797',
  menta: '#89dad0',
  lago: '#115466',
  junco: '#6b983e',
  lima: '#b3cf60',
  rosa: '#db677d',
  carmin: '#8a2746',
  lino: '#f8d9a7',
  blanco: '#fffaf0',
  rubor: '#f59984',
  ojo: '#251b24',
  verde: '#2a735d',
};
export const tau = Math.PI * 2,
  PI = Math.PI;
export function taller(nombre) {
  const root = new T.Group();
  root.name = nombre;
  const P = paleta,
    V = (p) => new T.Vector3(...p);
  const mat = (color, metal = 0, brillo = 0) => (typeof color === 'string' ? { color: P[color] || color, metal, brillo } : color);
  const oro = mat('oro', 0.45),
    bronce = mat('laton', 0.5),
    cobre = mat('cobre', 0.36);
  function pon(h, n, p, o, r) {
    h.name = n;
    h.position.fromArray(p || [0, 0, 0]);
    if (r) h.rotation.set(...r);
    (o || root).add(h);
    return h;
  }
  const grupo = (n, p, o, r) => pon(new T.Group(), n, p, o, r);
  const forma = (n, g, c, p, o, r) => {
    const m = new T.Mesh(g, mat(c));
    return pon(m, n, p, o, r);
  };
  function bola(n, p, radio, c, o, r, seg = 12, anillos = 7) {
    const h = forma(n, new T.SphereGeometry(1, seg, anillos), c, p, o, r);
    if (Array.isArray(radio)) h.scale.fromArray(radio);
    else h.scale.setScalar(radio);
    return h;
  }
  function caja(n, p, t, c, o, r) {
    return forma(n, new T.BoxGeometry(...t), c, p, o, r);
  }
  function palo(n, a, b, rad, c, o, fin = rad, seg = 10) {
    const ini = V(a),
      dif = V(b).sub(ini),
      long = dif.length();
    if (!long) throw Error(n + ' sin longitud');
    const h = forma(n, new T.CylinderGeometry(fin, rad, long, seg, 1, false), c, ini.addScaledVector(dif, 0.5).toArray(), o);
    h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dif.normalize());
    return h;
  }
  const disco = (n, p, rad, h, c, o, seg = 24, r) => forma(n, new T.CylinderGeometry(rad, rad, h, seg), c, p, o, r);
  const aro = (n, p, rad, tubo, c, o, r = [0, 0, 0], seg = 28, cara = 6) => forma(n, new T.TorusGeometry(rad, tubo, cara, seg), c, p, o, r);
  function hilo(n, pts, rad, c, o, tramos = 10, caras = 5, cierra = false) {
    const path = new T.CatmullRomCurve3(pts.map(V), cierra, 'centripetal');
    const g = new T.TubeGeometry(path, tramos, rad, caras, cierra);
    if (!cierra) {
      const idx = Array.from(g.index.array),
        offset = tramos * (caras + 1);
      for (let i = 1; i < caras - 1; i++) idx.push(0, i + 1, i, offset, offset + i, offset + i + 1);
      g.setIndex(idx);
    }
    return forma(n, g, c, [0, 0, 0], o);
  }
  function placa(n, p, pts, d, c, o, r, b = 0) {
    const path = new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y)));
    path.closePath();
    b = Math.min(b, d * 0.45);
    const ge = new T.ExtrudeGeometry(path, {
      steps: 1,
      depth: d - b * 2,
      bevelEnabled: b > 0,
      bevelSize: b * 0.77,
      bevelThickness: b,
      bevelSegments: 1,
      curveSegments: 3,
    });
    ge.translate(0, 0, -d / 2 + b);
    ge.clearGroups();
    return forma(n, ge, c, p, o, r);
  }
  function tabla(n, p, t, c, o, r, radio = 0.035) {
    const [w, h, d] = t;
    const x = w / 2,
      y = h / 2,
      v = Math.min(radio, x * 0.66, y * 0.66),
      b = Math.min(v * 0.57, d * 0.4);
    return placa(
      n,
      p,
      [
        [-x + v, -y],
        [x - v, -y],
        [x, -y + v],
        [x, y - v],
        [x - v, y],
        [-x + v, y],
        [-x, y - v],
        [-x, -y + v],
      ],
      d,
      c,
      o,
      r,
      b,
    );
  }
  function torno(n, p, perfil, c, o, seg = 20, r) {
    const g = new T.LatheGeometry(
      perfil.map(([rad, y]) => new T.Vector2(rad, y)),
      seg,
    );
    return forma(n, g, c, p, o, r);
  }
  function estrella(n, p, rad, c, o, r, razon = 0.44, puntas = 5, d = 0.03) {
    return placa(
      n,
      p,
      Array.from({ length: puntas * 2 }, (_, i) => {
        const a = (PI * i) / puntas,
          s = i % 2 ? rad * razon : rad;
        return [Math.sin(a) * s, Math.cos(a) * s];
      }),
      d,
      c,
      o,
      r,
      0.002,
    );
  }
  const pie = (n, p, t, c, o, r) => tabla(n, p, [t[0], t[2], t[1]], c, o, [PI / 2, 0, r || 0], 0.045);
  function puntada(n, a, b, r, c, o) {
    return palo(n, a, b, r, c, o, r, 5);
  }
  function rueda(o, p, ru, ri, c, n = 8, z = 0.04, a = 0) {
    const g = grupo('Engranaje', p, o);
    g.rotation.z = a;
    disco('Núcleo', [0, 0, 0], ri, z, c, g, 24, [PI / 2, 0, 0]);
    for (let j = 0; j < n; j++) {
      const f = (j * tau) / n;
      const r = ri + (ru - ri) * 0.34;
      caja('Diente ' + (j + 1), [r * Math.cos(f), r * Math.sin(f), 0], [(ru - ri) * 1.32, ((ri * PI) / n) * 0.87, z * 0.95], c, g, [0, 0, f]);
    }
    return g;
  }
  return { root, mat, oro, bronce, cobre, grupo, forma, bola, caja, palo, disco, aro, hilo, placa, tabla, torno, estrella, pie, puntada, rueda };
}
// Limpieza de polos y normales de revolución. Los modelos de evidencia conservan la topología de origen.
function depurar(o) {
  o.traverse((h) => {
    if (!h.isMesh) return;
    const g = h.geometry,
      ps = g.attributes.position,
      ix = g.index?.array;
    const nx = ix ? ix.length : ps.count;
    const a = new T.Vector3(),
      b = new T.Vector3(),
      c = new T.Vector3(),
      n = [];
    for (let i = 0; i < nx; i += 3) {
      const u = ix ? ix[i] : i,
        v = ix ? ix[i + 1] : i + 1,
        w = ix ? ix[i + 2] : i + 2;
      a.fromBufferAttribute(ps, u);
      b.fromBufferAttribute(ps, v);
      c.fromBufferAttribute(ps, w);
      if (b.sub(a).cross(c.sub(a)).lengthSq() > 1e-19) n.push(u, v, w);
    }
    if (n.length !== nx) {
      g.setIndex(n);
      g.clearGroups();
    }
    g.deleteAttribute('uv');
    if (!g.attributes.normal) g.computeVertexNormals();
    g.normalizeNormals();
    const nor = g.attributes.normal;
    for (let i = 0; i < nor.count; i++) {
      if (a.fromBufferAttribute(nor, i).lengthSq() < 0.01) nor.setXYZ(i, 0, 1, 0);
    }
  });
  o.updateMatrixWorld(true);
  return o;
}

// Una sola materia de escena con la luz local del valle. Por encima de 1 se
// codifica el número de tecla, de 0 a 1 la luz propia, y en negativo el metal.
export function barniz() {
  const nota = { value: 0 };
  const materia = mate(
    { side: T.DoubleSide, uniforms: { uNota: nota } },
    {
      cabezaV: 'attribute float hueso; varying float vBarniz;',
      vertice: 'vBarniz = hueso;',
      cabeza: 'varying float vBarniz; uniform float uNota;',
      brillo: `
      if (vBarniz > 1.) {
        if (abs(vBarniz - 1. - uNota) < .1) outgoingLight += vec3(1.1, .64, .16);
      } else if (vBarniz > 0.) outgoingLight += vColor.rgb * vBarniz * (0.6 + uNoche);
      else if (vBarniz < 0.) outgoingLight += vec3(.93, .71, .32) * (-vBarniz * .6)
        * pow(max(dot(normal, vec3(.32, .69, .64)), 0.), 12.);
    `,
    },
  );
  return { materia, nota };
}

/** Junta la madera y las decoraciones rígidas de cada eje con sus normales y
 * colores originales. También la forma de la cara posterior, no solo la silueta. */
export function montaPiezas(original, ejes, materia) {
  depurar(original);
  const grupo = new T.Group(),
    piezas = [original, ...ejes];
  grupo.name = original.name;
  const reunidas = new Map(
    piezas.map((pieza) => [
      pieza,
      {
        modelo: new Modelo(),
        mica: new Modelo(),
        inversa: pieza.matrixWorld.clone().invert(),
      },
    ]),
  );
  original.traverse((p) => {
    if (!p.isMesh) return;
    let padre = p.parent;
    while (!reunidas.has(padre)) padre = padre.parent;
    const { modelo, mica, inversa } = reunidas.get(padre),
      c = p.material,
      m = c.transparent ? mica : modelo;
    m.m.multiplyMatrices(inversa, p.matrixWorld);
    m.hueso = p.userData.nota ? p.userData.nota + 1 : c.brillo || -c.metal;
    m.pon(p.geometry, c.color);
    p.geometry.dispose();
  });
  const partes = piezas.map((p) => {
    const { modelo, mica } = reunidas.get(p);
    const g = new T.Mesh(modelo.geometria(0), materia);
    g.applyMatrix4(p.matrixWorld);
    g.name = p.name;
    g.userData.entera = true;
    g.castShadow = g.receiveShadow = true;
    if (mica.partes.length) {
      const ventana = new T.Mesh(mica.geometria(0), mate({ side: T.DoubleSide, transparent: true, opacity: 0.137, depthWrite: false }));
      ventana.name = 'Visores de mica';
      ventana.userData.entera = true;
      g.add(ventana);
    }
    grupo.add(g);
    return g;
  });
  return { grupo, partes };
}

// Un solo reloj de animación por mecanismo. Los fotogramas de captura y la
// preferencia de calma lo dejan en su tope sin reproducir los pasos intermedios.
export function mecanismo(grupo, segundos, pulsa, cuadro, estado) {
  let tiempo = segundos;
  return {
    grupo,
    estado,
    get ocupado() {
      return tiempo < segundos;
    },
    pulsa(n, calma) {
      if (tiempo < segundos) return estado();
      const indicacion = pulsa(n, calma);
      if (indicacion) return indicacion;
      tiempo = calma ? segundos : 0;
      cuadro(calma ? 1 : 0, calma);
      return estado();
    },
    mueve(dt, calma) {
      if (tiempo >= segundos || (!calma && dt <= 0)) return;
      tiempo = calma ? segundos : Math.min(segundos, tiempo + dt);
      cuadro(tiempo / segundos, calma);
    },
  };
}
