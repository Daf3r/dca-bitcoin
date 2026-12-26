// ── El otro mundo, que viene hacia acá, y los pedazos que faltan por coser. Se cose en camino.js y sale por `nubesPropias`. ──
/** Dónde está y cuánto mide al pie y en la cumbre. A la derecha del rey, encima de la palma, visto de ancho y de pie. */
const OTRO = { x: 83, y: 69, z: -36, de: 23, a: 35 };
/** Un remiendo de otro cielo con su mundo adentro. De día, el pedazo es de noche; de noche, es de día. Crece con «Tú». Una sola llamada: un cuadrado que siempre mira a la cámara. */
function otroMundo() {
  const g = new T.PlaneGeometry(4.4, 4.4), S = ['.15,.36,.80', '-.62,.20,.70', '.58,-.10,.76', '-.05,-.62,.72', '-.80,-.42,.30', '.70,.62,.22', '-.20,.88,.35', '.35,-.90,.10', '.05,.02,1.', '-.93,.35,-.05', '.95,-.35,.05', '-.4,-.1,-.9', '.4,.2,-.9'];
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche, uTu: U.uTu, uNiebla: U.uNiebla },
    vertexShader: `varying vec2 vL; varying float vCre; uniform float uTu; void main(){ vL = position.xy; vec3 C = vec3(${OTRO.x}., ${OTRO.y}., ${OTRO.z}.), f = normalize(C - cameraPosition), r = normalize(cross(f, vec3(0.,1.,0.))), u = cross(r, f); vCre = smoothstep(0., ${largos.at(-1).toFixed(1)}, uTu); float R = mix(${OTRO.de}., ${OTRO.a}., vCre); gl_Position = projectionMatrix*viewMatrix*vec4(C + (r*vL.x + u*vL.y)*R, 1.); }`,
    fragmentShader: `varying vec2 vL; varying float vCre; uniform float uTiempo, uNoche; uniform vec3 uNiebla; ${RUIDO}
      const vec3 S[13] = vec3[13](${S.map((q) => `normalize(vec3(${q}))`).join(', ')});
      float lado(vec2 l, vec2 n, float d){ return dot(l, normalize(n)) - d; }
      void main(){
        vec2 l = vL; float r = length(l), t = uTiempo;
        // El remiendo: un pedazo de tela de cielo, de lados casi rectos.
        vec2 w = l + (vec2(ruido(l*1.6 + 3.), ruido(l*1.6 + 9.)) - .5)*.16; float k = 9., e = log(exp(k*lado(w, vec2(-1.,.22), 1.42)) + exp(k*lado(w, vec2(-.42,-1.), 1.36)) + exp(k*lado(w, vec2(.75,-.8), 1.50)) + exp(k*lado(w, vec2(1.,.2), 1.72)) + exp(k*lado(w, vec2(.2,1.), 1.50)) + exp(k*lado(w, vec2(-.8,1.), 1.62)))/k;
        float an = atan(l.y, l.x), px = fwidth(l.x) + fwidth(l.y);
        // El cielo de adentro.
        float y = clamp(l.y*.33 + .5, 0., 1.);
        vec3 nocheD = mix(vec3(.045,.115,.200), vec3(.022,.028,.110), y) + vec3(.03,.34,.27)*exp(-max(r - 1., 0.)*2.6)*.75 + vec3(.20,.12,.34)*smoothstep(.45, .8, fbm(l*1.4 + 5.))*.6;
        vec2 q = l*11.; vec2 i = floor(q), f = fract(q); vec2 z = azar2(i); float s = azar1(i + 3.1); nocheD += vec3(1.,.97,.88)*smoothstep(.05 + .10*s*s, .0, length(f - .15 - z*.7))*step(.45, s)*(.75 + .25*sin(t*(.6 + s*1.7) + s*40.))*1.3;
        vec3 diaD = mix(vec3(.98,.60,.34), vec3(.94,.78,.62), smoothstep(.06, .34, y)); diaD = mix(diaD, vec3(.42,.70,.76), smoothstep(.28, .60, y)); diaD = mix(diaD, vec3(.14,.44,.68), smoothstep(.56, .98, y)); diaD = mix(diaD, vec3(1.), smoothstep(.56, .8, fbm(vec2(l.x*1.1 + t*.01, l.y*4.)))*.42); diaD += vec3(.16,.13,.06)*exp(-max(r - 1., 0.)*3.);
        vec3 c = mix(nocheD, diaD*.80, uNoche);
        // El mundo: otra bola remendada, con sus costuras de luz.
        if (r < 1.0) {
          vec3 n = vec3(l, sqrt(max(1. - r*r, 0.))); float g = t*.006 + .5, cg = cos(g), sg = sin(g); vec3 p = vec3(n.x*.94 - n.y*.34, n.x*.34 + n.y*.94, n.z); p = vec3(p.x*cg + p.z*sg, p.y, p.z*cg - p.x*sg);
          vec3 pw = normalize(p + (vec3(ruido(p.xy*3.1 + p.z), ruido(p.yz*3.1 + 4.), ruido(p.zx*3.1 + 8.)) - .5)*.26); float a = -2., b = -2.; int ia = 0, ib = 0; for (int j = 0; j < 13; j++) { float d = dot(pw, S[j]); if (d > a) { b = a; ib = ia; a = d; ia = j; } else if (d > b) { b = d; ib = j; } }
          float ds = (a - b)/length(S[ia] - S[ib]), h = fbm(p.xy*4.2 + p.z*3.), h2 = fbm(p.yz*9. + p.x*7. + 2.); int m = ia % 7;
          vec3 T0 = m == 0 ? mix(vec3(.02,.24,.36), vec3(.10,.55,.56), h) : m == 1 ? mix(vec3(.10,.30,.10), vec3(.38,.56,.16), h) : m == 2 ? mix(vec3(.62,.42,.16), vec3(.88,.72,.36), h) : m == 3 ? mix(vec3(.03,.22,.40), vec3(.08,.46,.60), h) : m == 4 ? mix(vec3(.70,.80,.92), vec3(1.), h) : m == 5 ? mix(vec3(.34,.22,.56), vec3(.70,.46,.74), h) : mix(vec3(.10,.07,.09), vec3(.30,.16,.14), h);
          T0 *= .72 + .56*h2; float nu = smoothstep(.50, .70, fbm(vec2(atan(p.x, p.z)*2.2 + p.y*1.4 + t*.004, p.y*5.6)*1.25)); 
          vec3 sol = normalize(mix(vec3(-.66,.28,.52), vec3(-.35,.45,.85), uNoche)); float di = dot(n, sol), lu = smoothstep(-.16, .62, di);
          vec3 cp = mix(T0, vec3(1.,.99,.97), nu*.86)*(mix(.05, 1.18, lu)) + T0*vec3(.02,.08,.09); cp += vec3(1.,.52,.22)*smoothstep(.20, .0, abs(di + .02))*.10*(1. - uNoche);
          float cs = smoothstep(.030, .010, ds), la = exp(-ds*17.); vec3 hi = vec3(.36,1.,.66); cp = mix(cp, hi, cs*(.35 + .55*(1. - lu))*(1. - nu*.6)); cp += hi*la*(.10 + .34*(1. - lu))*(1. - uNoche*.6);
          vec2 qc = p.xy*30.; float ci = smoothstep(.30, .12, length(fract(qc) - .5))*step(.72, azar1(floor(qc)))*smoothstep(.42, .60, h)*smoothstep(.35, .0, lu); cp += vec3(1.,.72,.34)*ci*.8;
          float fr = pow(1. - n.z, 2.4); cp = mix(cp, mix(vec3(.30,.86,.80), vec3(.80,.96,1.), uNoche)*(.25 + .9*lu), fr*.72);
          cp = mix(cp*mix(1., .86, uNoche), diaD*.8, uNoche*.14); c = mix(c, cp, smoothstep(1., 1. - px*1.2, r));
        }
        // Su costura con nuestro cielo, y la luz que se cuela por la orilla.
        float ab = abs(e + .045), hilo = smoothstep(.013 + px*.5, .013 - px*.3, ab), pu = smoothstep(.17, .11, abs(fract(an*7.6) - .5))*smoothstep(.088, .074, ab); vec3 H = mix(vec3(.78,1.,.84), vec3(.42,1.,.68), .4 + .6*uNoche); float luz = max(hilo, pu);
        c *= 1. - .35*smoothstep(-.20, -.03, e); c = mix(c, H, luz); float den = smoothstep(px*.6, -px*.6, e), af = exp(-max(e, 0.)*8.)*.30*(1. - den);
        gl_FragColor = vec4(mix(mix(H, vec3(1.), .3), c, den), max(den, max(af, luz)));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -3; return o;
}
/** Un pedazo suelto: tapa de tierra, y abajo la peña cortada en punta. */
function pedazo(m, x, y, z, r, tapa, pena, s = 1, k = 1) {
  const az = semilla(s * 71 + 5), n = 15, L = Array.from({ length: n }, () => 0.78 + az() * 0.34), P = [], C = [], anillo = (q, h) => L.map((l, i) => { const a = (i / n) * Math.PI * 2, u = r * l * q * (1 + (az() - 0.5) * 0.2 * (q < 1)); return [x + Math.cos(a) * u * k, y + h + (q < 1 ? (az() - 0.5) * r * 0.12 : 0), z + Math.sin(a) * u]; });
  const A = [anillo(1, 0), anillo(1.02, -r * 0.09), anillo(0.8, -r * 0.34), anillo(0.46, -r * 0.7), anillo(0.16, -r * 1.05)], tri = (a, b, c, t) => { P.push(...a, ...b, ...c); const q = new T.Color(t).multiplyScalar(0.86 + az() * 0.26); for (let i = 0; i < 3; i++) C.push(q.r, q.g, q.b); };
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri([x, y + r * 0.05, z], A[0][j], A[0][i], tapa[i % tapa.length]); for (let q = 0; q < 4; q++) { const t = q ? pena[(i + q) % pena.length] : tapa[0]; tri(A[q][i], A[q][j], A[q + 1][i], t); tri(A[q][j], A[q + 1][j], A[q + 1][i], t); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); m.pon(g, new Float32Array(C));
}
/** Los cinco que faltan, ya cerca de la orilla. Cada uno deja caer su agua, y un hilo de luz lo trae. */
const EN_CAMINO = [[-166, 21, -350, 25, 'selva', 1.25], [-118, 27, -430, 27, 'volcan', 1.1], [-66, 15, -335, 21, 'reino', 1.3], [-24, 33, -470, 23, 'nieve', 1.1], [150, 22, -330, 24, 'mar', 1.3]];
function pedazosPorLlegar() {
  const m = new Modelo(), l = new Modelo(), G = new T.Group(), aguas = [], az = semilla(77), PENA = ['#6d5a66', '#84707a', '#5b4c5b', '#97828a'];
  EN_CAMINO.forEach(([x, y, z, r, que, k], i) => {
    const T0 = { selva: ['#2f7d46', '#3b9150', '#256b3c'], volcan: ['#4a4048', '#584a50', '#3b343c'], reino: ['#d9b45f', '#8fb04c', '#e6c67c'], nieve: ['#eef4fa', '#dbe7f2', '#ffffff'], mar: ['#f0dba4', '#e6cd90', '#f7e7bd'] }[que]; pedazo(m, x, y, z, r, T0, PENA, i + 1, k);
    if (que === 'selva') { m.tubo([[x - 2, y, z], [x - 2.4, y + 9, z], [x - 1, y + 17, z]], (t) => 2.6 - 1.2 * t, '#a58a78', { n: 8, tramos: 6 }); for (const [a, b, c, q] of [[-2, 21, 0, 9], [6, 19, 1, 6.4], [-10, 18.4, 1, 6.6], [0, 24, -2, 6.6]]) m.pon(new T.IcosahedronGeometry(q, 1).scale(1, 0.56, 0.9), ['#2c7c46', '#5fb055'], { x: x + a, y: y + b, z: z + c }); for (let j = 0; j < 14; j++) { const a = az() * 6.28, q = r * (0.35 + az() * 0.45); m.pon(new T.IcosahedronGeometry(2.2 + az() * 1.8, 0).scale(1, 0.9, 1), ['#246b3c', '#4c9c4c'], { x: x + Math.cos(a) * q * k, y: y + 1.6, z: z + Math.sin(a) * q }); } }
    if (que === 'volcan') { m.pon(new T.CylinderGeometry(4, 19, 19, 11, 3), ['#3d333b', '#6d5a60'], { x, y: y + 9, z }); l.pon(new T.CylinderGeometry(3.4, 3.4, 0.6, 11), '#ffb04a', { x, y: y + 18.6, z }); l.tubo([[x + 1, y + 18.6, z + 3.6], [x + 2.6, y + 12, z + 8.8], [x + 1, y + 6, z + 13.4], [x + 3, y + 1, z + 18]], (t) => 0.8 + t * 0.6, '#ff7a2c', { n: 5, tramos: 10 }); }
    if (que === 'reino') { const P = '#e9dcc0', Z = '#3d62b4'; m.bloque(17, 6, 7, P, { x, y: y + 3, z, r: 0.4 }).bloque(8, 11, 7, P, { x: x + 1, y: y + 5, z: z - 1, r: 0.4 }); for (const [a, h, q] of [[-9, 11, 2.3], [9.4, 9, 2.2], [-2.6, 17, 2.4], [4.6, 13.5, 2]]) m.cil(q, q * 0.95, h, P, { x: x + a, y: y + h / 2, z, n: 10 }).cil(q * 1.35, 0.1, q * 2.8, Z, { x: x + a, y: y + h + q * 1.4, z, n: 10 }); for (let j = 0; j < 7; j++) l.bloque(0.8, 1.3, 0.3, '#ffd489', { x: x - 7 + j * 2.4, y: y + 3.2 + (j % 2), z: z + 3.7, r: 0.1 }); }
    if (que === 'nieve') { for (const [a, b, q, h] of [[-3, -2, 11, 24], [8, 1, 8, 15], [-12, 2, 7, 12]]) m.pon(new T.ConeGeometry(q, h, 7, 2), ['#8fa9c6', '#ffffff'], { x: x + a, y: y + h / 2 - 0.6, z: z + b, ry: a }); for (let j = 0; j < 9; j++) { const a = az() * 6.28, q = r * (0.45 + az() * 0.35); m.pon(new T.ConeGeometry(1.5, 5, 6), ['#3f7a72', '#e4f0f4'], { x: x + Math.cos(a) * q * k, y: y + 2.8, z: z + Math.abs(Math.sin(a)) * q }); } }
    if (que === 'mar') for (const [a, h] of [[-8, 11], [-3, 8]]) { m.tubo([[x + a, y, z], [x + a + 1, y + h * 0.6, z], [x + a + 3, y + h, z]], 0.6, '#a57b54', { n: 6, tramos: 5 }); for (let j = 0; j < 7; j++) { const g = (j / 7) * 6.28; m.tubo([[x + a + 3, y + h, z], [x + a + 3 + Math.cos(g) * 3.4, y + h + 1.2, z + Math.sin(g) * 3.4], [x + a + 3 + Math.cos(g) * 6, y + h - 1.6, z + Math.sin(g) * 6]], (t) => 0.75 * (1 - t * 0.8), '#4fa860', { n: 4, tramos: 4 }); } }
    // El agua que se le cae y el hilo que lo jala.
    const q = que === 'mar' ? 5 : 2.6, ax = x + (que === 'reino' ? 13 : que === 'volcan' ? -14 : que === 'mar' ? 6 : 9); aguas.push(cortina([ax, y + 0.5, z + r * 0.8], [ax, y - r * 1.5, z + r * 0.8 + 5], q, q * 1.5, 1, { hebras: false, espuma: false }));
    const o = [[-96, 6, -40], [-70, 8, -30], [-34, 10, -30], [-6, 12, -34], [70, 8, -40]][i]; l.tubo([[x, y + 0.6, z + r * 0.86], [mezcla(x, o[0], 0.5), mezcla(y, o[1], 0.5) - 5, mezcla(z, o[2], 0.5)], o], 0.34, '#5dffb0', { n: 5, tramos: 26 });
    for (let j = 0; j < 7; j++) { const t = 0.08 + az() * 0.5, s = 1 + az() * 2.4; m.pon(new T.IcosahedronGeometry(s, 0).scale(1.2, 0.8, 1), PENA[j % 4], { x: mezcla(x, o[0], t) + (az() - 0.5) * 20, y: mezcla(y, o[1], t) - 2 + (az() - 0.5) * 9, z: mezcla(z, o[2], t), ry: az() * 6 }); }
  });
  G.add(new T.Mesh(m.geometria(), mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(.10,.17,.20)*uNoche;' })), new T.Mesh(l.geometria(), mate({}, { brillo: 'outgoingLight = diffuseColor.rgb*(.80 + .5*uNoche);' })), new T.Mesh(juntas(aguas), deLejos())); return G;
}
/** El agua que cae al vacío: blanca arriba, y abajo se deshace. */
const deLejos = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTiempo: U.uTiempo, uNoche: U.uNoche }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }',
  fragmentShader: `varying vec2 vU; uniform float uTiempo, uNoche; ${RUIDO} void main(){ float h = vU.y, r = ruido(vec2(vU.x*4.2, h*.30 - uTiempo*.5)); vec3 c = mix(vec3(.34,.74,.84), vec3(.97,1.,1.), smoothstep(.36, .62, r)); c *= mix(vec3(1.), vec3(.42,.54,.80), uNoche); gl_FragColor = vec4(c, smoothstep(1.02, .7, abs(vU.x))*smoothstep(26., 6., h)*.95);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
