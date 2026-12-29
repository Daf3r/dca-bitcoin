// ── Delfines detrás de la tortuga ── Cuatro delfines nariz de botella que saltan en fila por el lado del mar: lo que se ve al darle la vuelta al mundo. Se cose al final de camino.js. Una llamada.
function delfines() {
  const m = new Modelo(); m.detalle = 1; const gris = '#5f86a6', panza = '#e6eef2';
  m.esfera(0.5, (_x, y) => (y < -0.28 ? panza : gris), { sx: 1.05, sy: 1.12, sz: 2.9, n: 20 }); m.esfera(0.36, (_x, y) => (y < -0.3 ? panza : gris), { y: 0.03, z: 1.12, sz: 1.2, n: 14 });
  m.esfera(0.15, (_x, y) => (y < -0.1 ? panza : gris), { y: -0.09, z: 1.68, sx: 0.95, sy: 0.62, sz: 1.9, n: 10 });
  m.esfera(0.24, gris, { y: 0.05, z: -1.5, sy: 0.9, sz: 2.2, n: 10 });
  m.esfera(0.42, gris, { y: 0.66, z: -0.12, sx: 0.16, sy: 0.95, sz: 0.62, rx: -0.55, n: 10 });
  for (const l of [-1, 1]) { m.esfera(0.045, '#16222c', { x: 0.31 * l, y: 0.09, z: 1.34, n: 6 }); m.esfera(0.36, gris, { x: 0.58 * l, y: -0.3, z: 0.5, sx: 1.1, sy: 0.16, sz: 0.5, ry: 0.5 * l, rz: -0.45 * l, n: 10 }); m.esfera(0.36, gris, { x: 0.32 * l, y: 0.1, z: -2.12, sx: 1.15, sy: 0.15, sz: 0.55, ry: -0.5 * l, n: 10 }); }
  const N = 4, o = new T.InstancedMesh(m.geometria(), mate(), N), q = new T.Object3D(); o.layers.set(1); o.frustumCulled = true; o.boundingSphere = new T.Sphere(new T.Vector3(76, 2, -62), 40); let quiere = true, visto = -1;
  // Van de un lado al otro y vuelven a empezar lejos, donde no se nota; con lluvia o de noche se quedan abajo.
  const pon = () => {
    const t = U.uTiempo.value; if (t === visto) return; visto = t;
    for (let i = 0; i < N; i++) { const ciclo = (t * 0.34 + i * 0.23 + 0.12) % 1, u = ciclo / 0.62, x0 = 46 + ((Math.floor(t * 0.34 + i * 0.23 + 0.12) * 11 + i * 6.5) % 38), x = x0 + u * 9, y = u < 1 ? AGUA - 1.9 + Math.sin(Math.PI * u) * 5.2 : -9; q.position.set(x, y, -60 - (i % 2) * 5); q.rotation.set(-Math.cos(Math.PI * Math.min(u, 1)) * 0.95, Math.PI / 2, 0, 'YXZ'); q.scale.setScalar(2.15 - (i % 3) * 0.2); q.updateMatrix(); o.setMatrixAt(i, q.matrix); }
    o.instanceMatrix.needsUpdate = true;
  };
  Object.defineProperty(o, 'visible', { get: () => { const si = quiere && U.uLluvia.value < 0.05 && U.uNoche.value < 0.6; if (si) pon(); return si; }, set: (v) => { quiere = v; } });
  return o;
}
