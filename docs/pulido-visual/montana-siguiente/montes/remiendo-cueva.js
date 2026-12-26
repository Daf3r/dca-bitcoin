// ── La cueva del mundo remendado (se cose en cueva.js): por dentro, la montaña es el forro de la capa. Hay costuras de oro, un hilo que la cruza y un descosido por el que se ve otro cielo ──
function forro(m, G) {
  const an = angosta, W = '#c79a5e', LUZ = '#54f0ae';
  // El descosido: un hueco en la pared, con estrellas y, adentro, el mundo que viene. Se mira de frente desde donde queda la cámara.
  const cx = 3.95 * an, cy = 4.7, cz = 3.35, ry = -0.36, rx = 0.3, n = 40, L = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; return 1 + 0.10 * sin(a * 3 + 1) + 0.07 * sin(a * 7) + (i % 5 === 0 ? 0.10 : 0); }), sx = 1.75 * Math.max(an, 0.72), sy = 1.18, P = [], I = [];
  P.push(0, 0, 0); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; P.push(cos(a) * sx * L[i], sin(a) * sy * L[i], 0); I.push(0, i + 1, ((i + 1) % n) + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
  const o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uTiempo: U.uTiempo }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
    fragmentShader: `varying vec2 vP; uniform float uTiempo; ${RUIDO} void main(){ vec2 p = vP; vec3 c = mix(vec3(.015, .03, .10), vec3(.10, .05, .22), smoothstep(-1., 1., p.y + ruido(p*1.3)*.8)); c += vec3(.02,.16,.20)*pow(ruido(p*1.1 + 4.), 2.);
      vec2 e = p*5.5, k = floor(e); float a = azar1(k); c += vec3(.9,.97,1.)*step(.62, a)*smoothstep(.10*a, 0., length(fract(e) - .5 - (azar2(k) - .5)*.7))*(.7 + .3*sin(uTiempo*(.4 + a) + a*40.));
      vec2 q = (p - vec2(.75, -.55))/1.0; float r = length(q); if (r < 1.) { vec3 N = vec3(q, sqrt(1. - r*r)); float l = max(dot(N, normalize(vec3(-.7, .5, .5))), 0.), t = smoothstep(.48, .56, ruido(vec2(atan(N.x, N.z)*2.2 + uTiempo*.02, N.y*2.6)) ); c = mix(vec3(.03,.24,.42), vec3(.16,.34,.20), t)*(.10 + 1.1*l) + vec3(.8,.9,1.)*smoothstep(.55, .75, ruido(vec2(N.x*2. + uTiempo*.03, N.y*5.)))*l*.5; c += vec3(.15,.6,.9)*pow(r, 6.)*.45; } else c += vec3(.12,.5,.8)*exp(-(r - 1.)*9.)*.5;
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); o.position.set(cx, cy, cz); o.rotation.set(rx, ry, 0, 'YXZ'); G.add(o);
  // Sus labios de roca, el filo de luz y las puntadas que lo sujetan para que no se abra más.
  const B = L.map((l, i) => { const a = (i / n) * 2 * PI; return [cos(a) * sx * l, sin(a) * sy * l, 0]; }), luz = new Modelo();
  m.en({ x: cx, y: cy, z: cz, rx, ry }, () => { m.tubo(B.map(([x, y]) => [x * 1.05, y * 1.05, 0]), 0.24, '#456b60', { cerrado: true, n: 6, tramos: 60 }); for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI + 0.2, k = L[Math.round((a / 2 / PI) * n) % n], c = cos(a), s = sin(a); m.tubo([[c * sx * k * 0.72, s * sy * k * 0.72, 0.1], [c * sx * k * 0.95, s * sy * k * 0.95, 0.42], [c * sx * k * 1.2, s * sy * k * 1.2, 0.42], [c * sx * k * 1.38, s * sy * k * 1.38, -0.1]], 0.12, i % 2 ? W : '#e0b67c', { n: 6, tramos: 7 }); } });
  luz.en({ x: cx, y: cy, z: cz, rx, ry }, () => luz.tubo(B.map(([x, y]) => [x, y, 0.06]), 0.05, LUZ, { cerrado: true, n: 5, tramos: 60 }));
  // El hilo: sale del carrete, cruza la cueva por lo alto, se enhebra en el descosido.
  const X0 = -6.5 * an, Z0 = 6.4, y0 = suelo(X0, Z0) - 0.1; luz.tubo([[X0 + 0.6, y0 + 1.7, Z0], [X0 + 1.6, y0 + 3.6, Z0 - 0.6], [-3.4 * an, 5.5, 4.6], [-0.4 * an, 5.2, 3.6], [cx - 2.4 * an, 5.6, cz + 0.6], [cx - 0.7, cy + 0.35, cz + 0.35], [cx + 0.1, cy - 0.1, cz - 0.2]], 0.06, LUZ, { n: 6, tramos: 60 });
  const carrete = (x, z, s, c, gi, ac = 0) => m.en({ x: x * an, y: suelo(x * an, z) - 0.12 + ac * 0.7 * s, z, s, ry: gi, rz: ac * PI / 2 }, () => { for (const h of [0.12, 2.1]) m.cil(0.95, 0.95, 0.24, ['#a57a48', '#e4c08a'], { y: h, n: 18 }); m.cil(0.6, 0.6, 1.8, c, { y: 1.1, n: 16 }); for (let j = 0; j < 7; j++) m.pon(new T.TorusGeometry(0.62, 0.09, 5, 18), c, { y: 0.4 + j * 0.24, rx: PI / 2 }); m.cil(0.2, 0.2, 0.06, '#4b3326', { y: 2.24, n: 8 }); });
  carrete(-6.5, 6.4, 1, '#2fc98a', 0.2); carrete(7.2, 9.4, 0.62, '#7a55b0', 0.8);
  // Tres botones caídos junto al camino y un alfiler clavado en el piso.
  for (const [x, z, s, c] of [[2.05, 4.2, 0.34, '#c4574a'], [-3.7, 8.7, 0.42, '#3d62b4'], [-4.3, 9.5, 0.28, '#e9a24a']]) m.en({ x: x * an, y: suelo(x * an, z) + 0.03, z, rx: 0.2, s }, () => { m.cil(1, 1, 0.26, c, { y: 0.1, n: 16 }).pon(new T.TorusGeometry(0.86, 0.13, 5, 18), c, { y: 0.24, rx: PI / 2 }); for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) m.cil(0.13, 0.13, 0.05, '#241d1b', { x: e * 0.27, y: 0.25, z: f * 0.27, n: 6 }); });
  G.add(new T.Mesh(luz.geometria(), new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
}
