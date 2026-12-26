// El volcán que florece (composición, en bloques): el bosque de la boca, los ríos de flores, el patio de secado, el cafetín de la boca de lava y el balcón de la cumbre.
const ROSAS = [['#d8468f', '#ffb3d6'], ['#e35a9c', '#ffc6e0'], ['#c93a86', '#ff9ecb'], ['#ee7fb4', '#ffd9ea']];
/** Un maquilishuat grande: tronco claro que se abre en brazos y la copa ancha, en nubes. */
function maquilishuat(H, m, x, y, z, s, k, az) {
  m.tubo([[x, y - 1, z], [x + 0.2 * s, y + 2.2 * s, z], [x + 0.5 * s, y + 4 * s, z]], (t) => (0.55 - 0.2 * t) * s, '#b09a8c', { n: 8, tramos: 5, tapas: false });
  for (let i = 0; i < 5; i++) { const a = (i / 5) * ARO + az(), r = (2.2 + az() * 1.2) * s, h = y + (5 + az() * 1.2) * s, u = x + 0.8 * s + Math.cos(a) * r, w = z + Math.sin(a) * r * 0.8; m.tubo([[x + 0.3 * s, y + 3 * s, z], [mezcla(x, u, 0.5), y + 4.3 * s, mezcla(z, w, 0.5)], [u, h, w]], (t) => (0.3 - 0.16 * t) * s, '#b09a8c', { n: 5, tramos: 3, tapas: false }); }
  // La copa, en muchas nubes chicas: anchas y bajas en la orilla, más altas al medio.
  for (let i = 0; i < 15; i++) { const q = Math.sqrt((i + 0.5) / 15), a = i * 2.4 + k, r = q * 3.9 * s, c = Math.sqrt(1 - q * q * 0.86), y1 = y + (5.1 + c * 2.7 + (az() - 0.5) * 0.7) * s; follaje(H, x + 0.9 * s + Math.cos(a) * r, y1, z + Math.sin(a) * r * 0.78, (1.05 + c * 0.55 + az() * 0.35) * s, ROSAS[Math.floor(az() * 4)], i, true); }
}
function llegada(m, v, ha, b, o) {
  // 10M: el balcón de la cumbre, con su baranda de cal y su banca.
  const y = altura(o.x, o.z); m.cil(3.1, 3.3, 0.5, '#e6cfa8', { x: o.x, y: y + 0.05, z: o.z, n: 14 }); for (let i = 0; i < 9; i++) { const a = -0.5 + (i / 8) * 4.1 + Math.PI; m.cil(0.13, 0.16, 1, CAL, { x: o.x + Math.cos(a) * 2.8, y: y + 0.7, z: o.z + Math.sin(a) * 2.8, n: 7 }); }
  m.bloque(2.4, 0.18, 0.7, MADERA, { x: o.x + 0.8, y: y + 0.9, z: o.z - 1, r: 0.05 });
  ha.push([o.x, y + 1.6, o.z + 0.8, 3.4]); b.push([o.x - 2.6, y, o.z - 0.4, 9.4, 1.35, '#ffb43c']);
}
function propio(m, v, ha, b) {
  const az = semilla(29), H = new Modelo(), [cx, cz] = SUYO.C;
  // El bosque de la boca, echado por el viento hacia la derecha: el más alto, pasado el centro.
  for (const [dx, dz, s, k] of [[-8, -1.4, 1, 0], [-4, 2.4, 1.2, 1], [-1.6, -4, 1.62, 2], [3, 1.4, 1.5, 3], [6, -3.4, 1.9, 0], [10, 1, 1.5, 1], [13, -3, 1.5, 2], [16, 0.4, 1.05, 3]]) maquilishuat(H, m, cx + dx, 43.4, cz + dz, s, k, az);
  // De noche, faroles colgados de las ramas: el volcán, encendido por dentro.
  for (const [dx, y, dz] of [[-9, 47.6, 2], [-5, 49, 5], [-0.6, 48, 5.6], [3.6, 49.4, 5.4], [8, 48.2, 5], [12.4, 49, 4.2], [16.4, 47.8, 3]]) { m.cil(0.03, 0.03, 1.4, MADERA, { x: cx + dx, y: y + 0.9, z: cz + dz, n: 4 }).cil(0.34, 0.1, 0.24, '#33424e', { x: cx + dx, y: y + 0.36, z: cz + dz, n: 6 }); v.cil(0.24, 0.2, 0.5, '#ffd98a', { x: cx + dx, y, z: cz + dz, n: 7 }); ha.push([cx + dx, y, cz + dz, 4.2]); }
  bosque = H;
  ojoDeAgua(m, rioAlto[0].p, { r: 1.5, piedra: ['#a87458', '#c08a6a', '#8f5d48'], tapa: ['#6fae4a', '#9ccb5c'] });
  // 100k: el patio de secado, con su rancho de teja.
  const c = rellanos.cabana; { const q = rellanos.patio; patioDeSecado(m, q.x, q.y + 0.34, q.z, 11, 4.6, 0.14); } corredor(m, v, { x: c.x - 0.4, y: c.y, z: c.z - 1.6, ry: 0.12, s: 1.08 }, { w: 8, sale: 2, columnas: 4 }); b.push([c.x + 7.4, c.y, c.z - 0.6, 8, 1.25, '#ff9a2e']); ha.push([c.x, c.y + 1.8, c.z + 1, 5]);
  // 1M: el cafetín de la boca de lava: el camino entra por ella y sale arriba, bajo las flores.
  const [bx, bz] = SUYO.BOCA; bocaDeLava(m, ha, [bx, 34.6, bz], 0.1, 2.9);
  const t = rellanos.cafe; m.en({ x: t.x - 0.2, y: t.y, z: t.z - 0.6, s: 1.2 }, () => { m.bloque(4, 1.2, 0.8, MADERA, { y: 0.6, r: 0.05 }).bloque(4.3, 0.14, 1.1, '#e2b27c', { y: 1.26, r: 0.04 }); for (const x of [-2, 2]) m.cil(0.09, 0.11, 3.4, MADERA, { x, y: 1.7, z: 0.5, n: 6 }); for (let i = 0; i < 6; i++) m.bloque(0.76, 0.1, 2.2, TOLDO[i % 2], { x: (i - 2.5) * 0.74, y: 3.3, z: 0.3, rx: 0.28, r: 0.03 }); m.esfera(0.42, '#c9502f', { x: -1.1, y: 1.7, sy: 1.1, n: 12 }).cil(0.3, 0.3, 0.5, '#f7ecd9', { x: 0.9, y: 1.6, n: 10 }); });
  b.push([t.x - 4.6, t.y - 0.8, t.z - 0.8, 9.8, 1.25, '#ff9a2e']); ha.push([t.x - 0.2, t.y + 2.4, t.z + 0.6, 4]);
  asiento(m, rellanos.osos, { arriba: '#7fae50', tapa: ['#9c6a4e', '#8a5a44'], canto: ['#a87458', '#8f5d48', '#b98566'], pie: ['#7a4c3c', '#93624c', '#6a4034'], ancho: [5.3, 5.2] });
}
let bosque = null;
/** Los pétalos que se lleva el viento: salen de las copas, cruzan el cielo despacio y se posan. */
function petalos(n = 90) {
  const g = new T.InstancedBufferGeometry(), b = new T.CircleGeometry(0.2, 5).scale(1, 0.62, 1), az = semilla(3); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('en', new T.InstancedBufferAttribute(new Float32Array(Array.from({ length: n * 4 }, () => az())), 4)); g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U }, vertexShader: `attribute vec4 en; varying vec3 vMundo; varying float vL; uniform float uReloj; void main(){ float t = fract(uReloj/40. + en.x), s = uReloj*(1.1 + en.y) + en.z*6.28; vec3 c = vec3(mix(16., 46., en.y) + t*34., mix(58., 50., en.w) - t*t*30., mix(-12., 4., en.z)) + vec3(sin(s)*.9, sin(s*.7)*.5, 0.); vec3 p = position*smoothstep(0., .06, t)*smoothstep(1., .92, t); float a = s, q = sin(s*.8); p = vec3(p.x*cos(a) - p.y*sin(a)*q, p.x*sin(a) + p.y*cos(a)*q, p.y*sqrt(1. - q*q)); vL = .8 + .2*q; vMundo = c + p; gl_Position = projectionMatrix*viewMatrix*vec4(vMundo, 1.); }`,
    fragmentShader: `varying vec3 vMundo; varying float vL; ${NIEBLA} void main(){ gl_FragColor = vec4(conNiebla(vec3(1.,.55,.76)*vL*mix(1., .42, uNoche), vMundo), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; return m;
}
function agüita(G) {
  if (bosque) { const o = new T.Mesh(bosque.geometria(), hojasMate()); o.castShadow = o.receiveShadow = true; G.add(o); }
  G.add(petalos());
}
const nubesPropias = () => algodon([[-34, 20, -34, 4], [-28, 21.5, -38, 5], [92, 19, -34, 6]]);
