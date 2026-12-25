// Las piezas del acantilado: la pared de capas con sus caracoles de piedra, el arco, la aguja con el camino cavado, el balcón de los tres, la casita blanca, y el mar: las olas, el velero que pasa por debajo y las gaviotas.
const { X0, CLAVE, abre, lomo, AX, AZ, ancho, CAPAS, capa, filo, talla, surco, cara, labio, prado, techo, deAguja } = SUYO, CAL = ['#fffaf0', '#f4ecdc', '#fffdf6', '#e9dfca'], LAJA = ['#ead9b8', '#dcc79f', '#f3e6cb', '#cfb88e'], MADR = ['#b98246', '#a56b41', '#c78f52', '#94603a'];
const DURAS = ['#f3e4c6', '#ead5ae', '#f8eed9', '#efdcb8'], BLANDAS = ['#d98868', '#c66e57', '#e0a26c', '#cf7c62'], PASTO = ['#3f9145', '#74b84c', '#56a548'];
const enCapa = (x, y) => { const [i] = capa(x, y); return i % 2 ? BLANDAS[(i >> 1) % 4] : DURAS[(i >> 1) % 4]; };
/** La pared, el arco y la aguja: una sola malla. `dato`: roca (0) o prado (1); cuánto falta para el filo de arriba; la altura dentro de las capas; en qué capa va y por dónde (3.5: a media capa 3). */
function acantilado() {
  const P = [], C = [], D = [], I = [], co = new T.Color(), k2 = new T.Color();
  const v = (x, y, z, c, tipo, falta) => { P.push(x, y, z); (c.isColor ? co.copy(c) : co.set(c)).toArray(C, C.length); const q = tipo ? null : capa(x, y); D.push(tipo, falta, q ? mezcla(CAPAS[q[0]], CAPAS[q[0] + 1], q[2]) : 0, q ? q[0] + q[2] : 0); return P.length / 3 - 1; };
  const red = (filas, cols, f, vuelta = false) => { const b = P.length / 3, w = vuelta ? cols : cols + 1; for (let j = 0; j < filas; j++) for (let i = 0; i < w; i++) f(i, j); for (let j = 0; j < filas - 1; j++) for (let i = 0; i < cols; i++) { const q = b + j * w + i, n = b + j * w + ((i + 1) % w); I.push(q, n, q + w, q + w, n, n + w); } };
  // Las filas siguen las capas: cada una con su filo, su panza y su filo.
  const H = []; for (let i = 0; i < CAPAS.length - 1; i++) for (const t of i > 8 && i < 13 ? [0.03, 0.12, 0.24, 0.36, 0.5, 0.64, 0.76, 0.88, 0.97] : i % 2 ? [0.04, 0.5, 0.96] : CAPAS[i + 1] - CAPAS[i] > 4 ? [0.02, 0.09, 0.2, 0.5, 0.8, 0.91, 0.98] : [0.03, 0.17, 0.5, 0.83, 0.97]) H.push([i, t]);
  const nivel = (j, x) => mezcla(filo(H[j][0], x), filo(H[j][0] + 1, x), H[j][1]), tono = (j) => (H[j][0] % 2 ? BLANDAS : DURAS)[(H[j][0] >> 1) % 4];
  const alto = (x) => techo(x, labio(x)) + 0.05;
  for (const [xa, xb, n] of [[2, null, 84], [null, 57, 22]]) red(H.length, n, (i, j) => {
    const s = i / n, orilla = (l) => { const va = (d) => d - abre(Math.max(0, nivel(j, X0 + l * d) + 0.6)); if (va(0) >= 0) return X0; let p = 0, q = 13; for (let k = 0; k < 16; k++) { const c = (p + q) / 2; if (va(c) < 0) p = c; else q = c; } return X0 + l * q; }, a = xa ?? orilla(1), b = xb ?? orilla(-1), x = mezcla(a, b, s), y0 = nivel(j, x), t = alto(x), y = Math.min(y0, t); v(x, y, cara(x, y) - (y0 > t ? 0.3 : 0), tono(j), 0, t - y);
  });
  // Por dentro del arco.
  red(9, 72, (i, j) => { const u = i / 72, lado = u < 0.5 ? -1 : 1, t = u < 0.5 ? u * 2 : (1 - u) * 2, y = -4 + (CLAVE + 4) * Math.sin((t * Math.PI) / 2), x = X0 + lado * abre(y), s = j / 8, q = capa(x, y)[1] * tope((CLAVE - y) / 5) * 0.8 * paso(0, 0.3, s); k2.set(enCapa(x, y)).multiplyScalar(mezcla(0.94, 0.66, s)); v(x - lado * q, y, mezcla(cara(x, y), -7, s), k2, 0, 20); });
  // El lomo del arco: prado, con el filo redondo por delante y por detrás.
  red(9, 34, (i, j) => { const x = mezcla(21.6, 57, i / 34), zf = cara(x, alto(x)) + 0.35, s = j / 8, z = mezcla(zf, -7.2, s), o = Math.abs(2 * s - 1); v(x, techo(x, z) + mezcla(-0.5, 0.35, paso(21.6, 25.4, x)) - 1.1 * o ** 7 + (ruido(x * 0.4, z * 0.4) - 0.5) * 0.3, z, PASTO[1], 1, 0); });
  // El filo del prado, que cuelga un poco sobre la pared.
  red(6, 44, (i, j) => { const x = mezcla(3, 34, i / 44), t = alto(x), zl = cara(x, t), [dz, dy] = [[0.42, -0.75 - ruido(x * 1.3, 3) * 0.9], [0.62, -0.2], [0.3, 0.16], [-0.8, 0.24], [-4, 0.16], [-7.4, -0.5]][j]; v(x, (j > 2 ? prado(x, zl + dz) : t) + dy, zl + dz, PASTO[j > 0 ? 1 : 0], 1, 0); });
  // La aguja.
  const TOPE = 57.35; red(H.length, 96, (i, j) => { const a = (i / 96) * ARO, u = Math.cos(a), w = Math.sign(Math.sin(a) || 1) * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.3)), L = Math.hypot(u, w), y = Math.min(TOPE, nivel(j, AX + u * 7)), r = ancho(y), x0 = AX + u * r, s = capa(x0, y)[1] + surco(x0 + w * 3, y) * 0.55 + (Math.sin(a) > -0.1 ? talla(x0, y) : 0) - 0.9 * paso(3.4, 1.8, y); v(x0 + (u / L) * s, y, AZ + w * r * 1.02 + (w / L) * s, tono(j), 0, TOPE - y); }, true);
  red(5, 96, (i, j) => { const a = (i / 96) * ARO, u = Math.cos(a), w = Math.sign(Math.sin(a) || 1) * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.3)), [q, y] = [[1.1, 56.5 - ruido(i * 0.7, 2) * 0.8], [1.13, 57.15], [1.02, 57.42], [0.6, 57.45], [0, 57.45]][j], r = ancho(57.4) * q; v(AX + u * r, y, AZ + w * r * 1.02, PASTO[j ? 1 : 0], 1, 0); }, true);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('dato', new T.Float32BufferAttribute(D, 4)); g.setIndex(I); g.computeVertexNormals();
  // Los caracoles y las conchas, en la misma malla: de noche se encienden de abajo arriba.
  { const N = [...g.attributes.normal.array], echa = (y, f) => { const m = new Modelo(); f(m); const q = m.geometria(), b = P.length / 3, A = q.attributes, n = A.position.count; for (let i = 0; i < n; i++) { P.push(A.position.getX(i), A.position.getY(i), A.position.getZ(i)); C.push(A.color.getX(i), A.color.getY(i), A.color.getZ(i)); N.push(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); D.push(2, 9, y / 60, 0); } if (q.index) for (const i of q.index.array) I.push(b + i); else for (let i = 0; i < n; i++) I.push(b + i); };
    for (const [x, y, R, a] of CARACOLES) echa(y, (m) => caracol(m, ...pega(x, y, -0.02 * R, R), R, vuelto(x, y), a));
    for (const [x, y, s, a] of ABANICOS) echa(y, (m) => abanico(m, ...pega(x, y, 0.02, s * 0.6), s, vuelto(x, y), a));
    for (const [k, w, z] of [['position', P, 3], ['color', C, 3], ['normal', N, 3], ['dato', D, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(w, z)); g.setIndex(I); }
  const o = new T.Mesh(g, mate({ side: T.DoubleSide }, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj; ${RUIDO}`,
    color: `{
    vec3 P = vMundo, b = diffuseColor.rgb; float l = P.x + P.z*.8, h = vDato.z, r1 = ruido(vec2(l*.5, h*.9)), r2 = ruido(vec2(l*2.3, h*3.7)), r3 = ruido(P.xz*1.1), r4 = ruido(P.zx*3.3);
    vec3 pasto = mix(vec3(.085,.250,.050), vec3(.270,.470,.090), r3*.55 + r4*.45);
    if (vDato.x < .5) {
      b *= .84 + .30*r1; b *= .92 + .14*r2;
      // Hojitas dentro de cada capa, y grietas de arriba abajo.
      b *= 1. - .16*smoothstep(.10, .0, abs(fract(h*.92 + r1*.35) - .5)); float g1 = ruido(vec2(l*.27 + r2*.10, h*.05 + 7.)); b *= 1. - .34*smoothstep(.022, .004, abs(g1 - .5));
      // Cada capa dura se parte en bloques, los suyos; el canto de arriba, gastado y más claro; la blanda, en sombra bajo la dura.
      { float n = floor(vDato.w), t = fract(vDato.w), dura = 1. - mod(n, 2.), k = l*(.13 + .10*ruido(vec2(n*3.7, 1.))) + n*.39 + .25*r2*ruido(vec2(h*.8, n)); float j = abs(fract(k) - .5);
        b *= 1. - dura*.42*smoothstep(.030, .006, j)*smoothstep(.35, .55, ruido(vec2(floor(k)*5.1, n*2.3)) + .15); b *= 1. + dura*.16*(ruido(vec2(floor(k + .5)*3.3, n*7.1)) - .5);
        b *= 1. + dura*(.13*smoothstep(.72, .96, t) - .16*smoothstep(.22, .02, t)); b *= 1. - (1. - dura)*.26*smoothstep(.35, 1., t); }
      // El pasto chorrea desde el filo; abajo, la marca de la marea.
      b = mix(b, pasto, smoothstep(.0, .5, .5 + 1.5*ruido(vec2(l*1.3, 2.)) + .8*(r2 - .5) - vDato.y)); b = mix(b, mix(vec3(.10,.16,.07), vec3(.20,.27,.10), r2), smoothstep(3.4, 1.9, P.y + (r1 - .5)*1.6)*.85);
    } else if (vDato.x < 1.5) b = pasto; else b *= .88 + .2*r2;
    diffuseColor.rgb = b; }`,
    brillo: `outgoingLight += diffuseColor.rgb*vec3(.16,.24,.42)*uNoche*max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(vec3(.8,.5,.3))), 0.);
    // De noche la ola que pega alumbra la piedra desde abajo.
    { float q = fract(uReloj/12.), da = smoothstep(.42, .56, q)*smoothstep(1., .60, q); outgoingLight += diffuseColor.rgb*vec3(.04,.50,.80)*uNoche*smoothstep(13., 0., vMundo.y)*(.22 + 1.1*da)*step(vDato.x, .5); }
    // De día, la cara de sombra recibe el rebote del mar.
    outgoingLight += diffuseColor.rgb*vec3(.20,.17,.12)*(1. - uNoche)*step(vDato.x, .5);
    if (vDato.x > 1.5) { float q = fract(uReloj/24. - vDato.z*.7), on = smoothstep(.0, .12, q)*smoothstep(1., .45, q); outgoingLight += diffuseColor.rgb*vec3(1.7,1.05,.42)*uNoche*(.30 + 1.25*on); }`,
  }));
  o.castShadow = o.receiveShadow = true; return o;
}
// ---- El mar ----
/** El velero: casco blanco con su raya, dos velas. Mira hacia +x; la línea de agua, en y = 0. */
function velero() {
  const m = new Modelo(); m.pon(new T.SphereGeometry(1, 26, 10, 0, ARO, Math.PI / 2, Math.PI / 2), ['#f6efe0', '#ffffff'], { y: 1.15, sx: 4.4, sy: 1.9, sz: 1.5 }).pon(new T.TorusGeometry(1, 0.055, 6, 40), '#e2673f', { y: 1.12, rx: Math.PI / 2, sx: 4.42, sy: 1.54, sz: 2.4 }).pon(new T.CylinderGeometry(1, 1, 0.1, 30), '#c78f52', { y: 1.16, sx: 4.3, sz: 1.42 }).bloque(1.7, 0.7, 1.3, '#fffaf0', { x: 0.3, y: 1.5, r: 0.12 });
  m.cil(0.1, 0.14, 11.4, '#8a5f3a', { x: 0.7, y: 6.8, n: 8 }).cil(0.08, 0.08, 4.6, '#8a5f3a', { x: -1.5, y: 2.5, rz: Math.PI / 2, n: 7 });
  // Las velas van abiertas hacia un lado, para que se vean también cuando el velero viene de frente.
  const vela = (a, b, c, panza, tonos) => m.pon(...manta(9, 8, (i, j) => { const u = i / 8, w = j / 8, q = [0, 1, 2].map((k) => mezcla(mezcla(a[k], b[k], u), c[k], w)); const dx = q[0] - 0.7, dz = q[2] + panza * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.05)) * (1 - w) * 1.3; return [0.7 + dx * 0.55 - dz * 0.835, q[1], dx * 0.835 + dz * 0.55, tonos[j === 3 || j === 4 ? 1 : 0]]; }));
  vela([0.6, 2.9, 0], [-3.7, 2.9, 0.2], [0.62, 12, 0], 0.8, ['#fff8e8', '#ff9d5c']); vela([4, 1.7, 0], [1, 2.3, 0.2], [0.8, 10.2, 0], 0.7, ['#ffffff', '#ffffff']);
  return m.geometria();
}
function gaviota() {
  const m = new Modelo(); m.esfera(1, ['#e8edf0', '#ffffff'], { sx: 0.95, sy: 0.3, sz: 0.3, n: 12 }).esfera(0.26, '#ffffff', { x: 0.92, y: 0.12, n: 9 }).cil(0.01, 0.08, 0.34, '#ffb43c', { x: 1.24, y: 0.08, rz: -Math.PI / 2, n: 6 });
  for (const l of [1, -1]) m.pon(...manta(3, 6, (i, j) => { const u = i / 6; return [mezcla(0.42, -0.35, j / 2) * (1 - 0.72 * u ** 2) - 0.5 * u ** 2, 0.1, l * u * 2.5, u > 0.82 ? '#3a4652' : '#f4f8fa']; }));
  m.pon(...manta(3, 2, (i, j) => [mezcla(-0.8, -1.5, j / 2), 0.04, (i - 1) * mezcla(0.16, 0.42, j / 2), '#f4f8fa'])); return m.geometria();
}
const RUMBO = [[43.4, 44], [43.4, 22], [43.4, 2], [43.6, -18], [50, -40], [66, -52], [86, -46], [98, -26], [99, 0], [92, 24], [78, 42], [60, 53], [48, 54]], NG = 7, VUELTA = 120;
/** Olas, velero y gaviotas, en una malla. `cual`: ola (0), velero (1), gaviota (2). */
function marVivo() {
  const P = [], N = [], S = [], Q = [], C = [], F = [], I = [];
  const orla = (pts) => { const b = P.length / 3; pts.forEach(([x, z, nx, nz], i) => { for (let j = 0; j <= 4; j++) { const d = -0.6 + (j / 4) * 7; P.push(x + nx * d, AGUA + 0.1, z + nz * d); N.push(0, 1, 0); S.push(i * 0.5, j / 4); Q.push(0); C.push(1, 1, 1); F.push(0, 0, 0, 0); if (i && j < 4) { const q = b + i * 5 + j; I.push(q - 5, q - 4, q, q, q - 4, q + 1); } } }); };
  orla(Array.from({ length: 73 }, (_, i) => { const a = (-i / 72) * ARO, r = ancho(0.5) - 0.7; return [AX + Math.cos(a) * r, AZ + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }));
  { const pts = []; for (let i = 0; i <= 26; i++) { const x = mezcla(X0 - abre(1) + 0.4, 24, i / 26); pts.push([x, cara(x, 1), 0.25 * (1 - i / 26), 1]); } orla(pts); }
  const suma = (g, cual, f) => { const b = P.length / 3, A = g.attributes; for (let i = 0; i < A.position.count; i++) { P.push(A.position.getX(i), A.position.getY(i), A.position.getZ(i)); N.push(A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)); S.push(0, 0); Q.push(cual); C.push(A.color.getX(i), A.color.getY(i), A.color.getZ(i)); F.push(...f); } if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < A.position.count; i++) I.push(b + i); };
  suma(velero(), 1, [0, 0, 0, 0]);
  // Cada gaviota: centro (x, y), radio y su desfase; la profundidad sale del radio, para que nunca cruce la piedra, y ninguna pasa por delante de los tres ni de «Tú». La mitad da la vuelta al revés.
  for (let i = 0; i < NG; i++) suma(gaviota(), 2, [[78, 44, 68, 30, 42, 80, 58][i], [50, 14, 38, 60, 65, 60, 22][i], [9, 6, 10, 8, 11, 8, 12][i], i]);
  const g = new T.BufferGeometry(); for (const [k, q, z] of [['position', P, 3], ['normal', N, 3], ['uv', S, 2], ['cual', Q, 1], ['color', C, 3], ['fase', F, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(q, z)); g.setIndex(I);
  const n = RUMBO.length, o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, ...UA, uR: { value: RUMBO.map(([x, z]) => new T.Vector2(x, z)) } }, side: T.DoubleSide, transparent: true, vertexColors: true,
    vertexShader: `attribute float cual; attribute vec4 fase; uniform vec2 uR[${n}]; uniform float uReloj; varying vec2 vS; varying vec3 vMundo, vN, vCol; varying float vC;
      vec2 en(float u){ float q = fract(u)*${n}., f = fract(q); int i = int(floor(q)); vec2 a = uR[int(mod(float(i + ${n - 1}), ${n}.))], b = uR[i], c = uR[int(mod(float(i + 1), ${n}.))], d = uR[int(mod(float(i + 2), ${n}.))]; return .5*(2.*b + (c - a)*f + (2.*a - 5.*b + 4.*c - d)*f*f + (3.*b - a - 3.*c + d)*f*f*f); }
      vec3 gira(vec3 p, vec2 t){ return vec3(t.x*p.x - t.y*p.z, p.y, t.y*p.x + t.x*p.z); }
      void main(){
        vS = uv; vC = cual; vCol = color; vec3 p = position, n = normal;
        if (cual > .5 && cual < 1.5) {
          float u = uReloj/${VUELTA}. + .06; vec2 c = en(u), t = normalize(en(u + .004) - en(u - .004)); float la = .07*sin(uReloj*1.0472), ca = .035*sin(uReloj*1.5708);
          p.y += p.x*ca; p.z += p.y*la; p = gira(p*1.35, t) + vec3(c.x, 0., c.y); p.y += AGUAY - .55 + .16*sin(uReloj*1.5708); n = gira(n, t);
        } else if (cual > 1.5) {
          float i = fase.w, s = mod(i, 2.) < .5 ? 1. : -1., g = s*uReloj*6.28318/(mod(i, 3.) < .5 ? 40. : mod(i, 3.) < 1.5 ? 30. : 36.) + i*2.1; vec2 t = vec2(-sin(g), cos(g))*s;
          // Planea y, de vez en cuando, aletea.
          float al = smoothstep(.55, .75, sin(uReloj*.5236 + i*1.7)), w = abs(p.z), ba = sin(uReloj*9.42478 + i); p.y += w*w*.10*(1. - al) + w*ba*.42*al - .1; p.y += s*p.z*-.28;
          p = gira(p*1.4, t) + vec3(fase.x + cos(g)*fase.z, fase.y + 2.*sin(g*2. + i) , sin(g)*fase.z*.75 + 13. + fase.z*.8); n = gira(n, t);
        }
        vMundo = p; vN = n; gl_Position = projectionMatrix*modelViewMatrix*vec4(p, 1.); }`.replace('AGUAY', AGUA.toFixed(3)),
    fragmentShader: `varying vec2 vS; varying vec3 vMundo, vN, vCol; varying float vC; uniform vec3 uEspuma; uniform float uReloj; ${NIEBLA} ${RUIDO}
      void main(){
        vec3 c; float a = 1.;
        if (vC < .5) {
          // La ola llega, pega y se deshace en encaje. Una cada 12 segundos; de noche se enciende azul.
          float d = vS.y, q = fract(uReloj/12.), n1 = ruido(vMundo.xz*.55 + uTiempo*.12), n2 = ruido(vMundo.xz*2.1 - uTiempo*.2), pos = mix(.95, .08, smoothstep(.0, .5, q)), viene = smoothstep(.10, .0, abs(d + (n1 - .5)*.16 - pos))*smoothstep(.0, .08, q)*smoothstep(.62, .50, q), queda = smoothstep(.46, .54, q)*smoothstep(1.05, .60, q);
          float encaje = smoothstep(.10, .02, abs(n2 - .5)) + smoothstep(.62, .72, n1), cerca = smoothstep(.34, .06, d + (n1 - .5)*.2);
          a = max(viene*(.55 + .45*n2), max(cerca*(.30 + .30*encaje), queda*smoothstep(mix(.25, .85, smoothstep(.5, 1., q)), .05, d)*(.35 + .65*encaje)*.9))*smoothstep(1., .82, d);
          c = mix(uEspuma, vec3(.10,.72,1.)*(.55 + 1.1*max(viene, queda)), uNoche*.92); a = mix(a, min(1., a*1.15), uNoche);
        } else { vec3 n = normalize(vN), L = normalize(vec3(-.45, .75, .5)); float lu = .70 + .38*abs(dot(n, L)); c = vCol*lu; c = mix(c, c*vec3(.34,.44,.78), uNoche*.85); if (vC < 1.5) c += vCol*vec3(1.,.62,.26)*uNoche*smoothstep(9., 1., vMundo.y)*.35; }
        if (a < .02) discard;
        gl_FragColor = vec4(conNiebla(c, vMundo), a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.frustumCulled = false; o.renderOrder = 2; return o;
}
// ---- El camino ----
/** Lajas con el borde encalado; sobre el arco, postes y cuerda. */
function losasA(m, tr) {
  const az = semilla(29), [a, b] = tr, L = largoDe(tr), n = Math.round(L / 0.72), s = (t) => mezcla(largos[a], largos[b], t), ej = (t) => camino[Math.min(b, Math.round(mezcla(a, b, t)))];
  for (let i = 0; i <= n; i++) {
    const t = i / n, q = ej(t), ry = Math.atan2(q.t.x, q.t.z), cu = sube(q, Math.round(mezcla(a, b, t))), [x, y, z] = enTramo(tr, t, 0, 0.12);
    m.hueso = LOSA(s(t)); m.bloque(2, 0.34, 0.64, LAJA[Math.floor(az() * 4)], { x, y: y - 0.06, z, ry: ry + (az() - 0.5) * 0.06, rx: -Math.atan(cu), r: 0.06 });
    for (const l of [-1, 1]) { const [u, v, w] = enTramo(tr, t, 1.16 * l, 0.18); m.bloque(0.34, 0.6, 0.68, CAL[(i + l + 4) % 4], { x: u, y: v, z: w, ry, rx: -Math.atan(cu), r: 0.09 }); }
    m.hueso = 0;
  }
  const k = Math.round(L / 2.8);
  for (const l of [-1.18, 1.18]) { let P = []; const echa = () => { if (P.length > 2) m.tubo(P, 0.06, '#ecd9a8', { n: 5, tramos: P.length * 4 }); P = []; }; for (let i = 0; i <= k; i++) { const p = enTramo(tr, i / k, l, 0); if (p[0] > 50.4 || p[0] < 30) { echa(); continue; } m.cil(0.13, 0.16, 1.3, CAL[0], { x: p[0], y: p[1] + 0.7, z: p[2], n: 8 }); P.push([p[0], p[1] + 1.2, p[2]]); if (i < k) { const h = enTramo(tr, (i + 0.5) / k, l, 0.92); P.push(h); } } echa(); }
}
/** Un caracol de piedra, de los que quedaron en las capas. */
function caracol(m, x, y, z, R, ry, giro, tono = ['#b97348', '#f0cd9c']) {
  m.en({ x, y, z, ry, rz: giro }, () => {
    const P = [], V = 2.7, n = 60; for (let i = 0; i <= n; i++) { const t = i / n, g = t * V * ARO, r = R * 0.74 * Math.exp(-g * 0.116); P.push([Math.cos(g) * r, Math.sin(g) * r, 0.06 * R * t]); }
    m.esfera(R * 0.262, tono, { x: R * 0.74, y: -0.02 * R, z: 0, sy: 0.7, n: 9 });
    m.tubo(P, (t) => R * 0.27 * Math.exp(-t * V * ARO * 0.116) * (1 + 0.09 * Math.sin(t * 118 * (1 - t * 0.35))), tono, { n: 9, tramos: 120 });
  });
}
/** Una concha de abanico. */
function abanico(m, x, y, z, s, ry, giro) { m.en({ x, y, z, ry, rz: giro }, () => { for (let i = -4; i <= 4; i++) { const g = i * 0.27; m.tubo([[0, 0, 0], [Math.sin(g) * s * 0.55, Math.cos(g) * s * 0.55, 0.16 * s], [Math.sin(g) * s, Math.cos(g) * s, 0]], (t) => s * mezcla(0.05, 0.15, t), i % 2 ? '#e7b08a' : '#fbe6c8', { n: 7, tramos: 6 }); } }); }
/** Dónde se pega algo en la pared o en la aguja: su punto y hacia dónde mira, por encima de lo que sobresale alrededor. */
const caraDe = (x, y) => (x > 50 ? deAguja(x, y) + capa(x, y)[1] + surco(x, y) * 0.55 : cara(x, y));
const vuelto = (x, y = 20) => { const f = x > 50 ? deAguja : labio; return -Math.atan((f(x + 1.4, y) - f(x - 1.4, y)) / 2.8); };
const pega = (x, y, q = 0.1, R = 0) => { const p = Math.tan(vuelto(x, y)); let z = caraDe(x, y); if (R) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]]) z = Math.max(z, caraDe(x + a * R * 0.7, y + b * R * 0.7) + p * a * R * 0.7); return [x, y, z + q]; };
const CARACOLES = [[27.2, 17.6, 3.3, 0.4], [14.6, 21.4, 2.4, 2.2], [31.4, 36, 2, 3.6], [19.4, 14.2, 1.8, 1.2], [59.4, 34.6, 2.9, 5], [58.4, 23.2, 1.9, 0.6], [61.2, 10.6, 2.2, 2.8], [28.6, 7, 1.6, 4]], ABANICOS = [[23.4, 12.4, 1.6, 0.4], [32, 28.4, 1.4, -0.5], [12.4, 17.4, 1.3, 0.2], [62, 27.4, 1.5, -0.3], [55.4, 40.6, 1.3, 0.5], [46.2, 38.4, 1.5, 0.1]];
function mataF(m, x, y, z, s, az, flor) { for (let i = 0; i < 3; i++) { const a = az() * ARO, r = s * 0.5 * az(); m.esfera(s * (0.42 + az() * 0.25), ['#2f7a3c', '#6fb54a'], { x: x + Math.cos(a) * r, y: y + s * 0.18, z: z + Math.sin(a) * r, sy: 0.7, n: 8 }); } if (flor) for (let i = 0; i < 7; i++) { const a = az() * ARO, r = s * 0.75 * az(); m.esfera(s * 0.17, flor[i % 2], { x: x + Math.cos(a) * r, y: y + s * (0.5 + az() * 0.2), z: z + Math.sin(a) * r, n: 6 }); } }
const BUGAN = ['#f0568f', '#ff8fb8'], AMARI = ['#ffd35a', '#fff1b0'];
/** La llegada: la casita blanca, de cúpula azul, con su buganvilia. */
function llegada(m, v, ha, b, o) {
  const x = o.x + 0.3, y = o.y, z = o.z - 1, az = semilla(5);
  m.pon(new T.CylinderGeometry(4.5, 4.7, 0.34, 30), ['#d8c7a6', '#f3e9d6'], { x: o.x, y: y + 0.04, z: o.z, sz: 0.86 });
  m.en({ x, y, z, ry: -0.12 }, () => {
    m.bloque(3.5, 2.6, 2.9, CAL[0], { y: 1.5, r: 0.22 }).bloque(3.8, 0.3, 3.2, CAL[1], { y: 2.86, r: 0.12 }).cil(1.36, 1.4, 0.5, CAL[0], { y: 3.2, n: 24 }).pon(new T.SphereGeometry(1.38, 26, 12, 0, ARO, 0, Math.PI / 2), ['#2f7fb8', '#5fb2dc'], { y: 3.42 }).esfera(0.17, '#ffce5a', { y: 4.9, n: 10 });
    m.pon(new T.CylinderGeometry(0.52, 0.52, 0.2, 20), '#2f7fb8', { x: -0.6, y: 1.72, z: 1.44, rx: Math.PI / 2 }).bloque(1.04, 1.56, 0.2, '#2f7fb8', { x: -0.6, y: 0.94, z: 1.44, r: 0.03 }).esfera(0.07, '#ffce5a', { x: -0.28, y: 1.05, z: 1.58, n: 8 }).bloque(1.02, 1.02, 0.16, '#2f7fb8', { x: 0.92, y: 1.62, z: 1.44, r: 0.05 });
    for (let i = 0; i < 26; i++) { const t = az(), g = 0.24 + az() * 0.2; m.esfera(g, i % 3 ? BUGAN[i % 2] : '#3f8a45', { x: 1.74 + (az() - 0.5) * 0.5 - (t > 0.75 ? (t - 0.75) * 5 : 0), y: 0.5 + t * 2.9, z: 1.3 + (az() - 0.4) * 0.5, n: 8 }); }
  });
  v.en({ x, y, z, ry: -0.12 }, () => { v.caja(0.72, 0.72, 0.08, '#ffd98a', { x: 0.92, y: 1.62, z: 1.52 }); });
  ha.push([x + 0.8, y + 1.7, z + 2.2, 3]);
  b.push([o.x - 3.6, y - 0.1, o.z + 1, 7.4, 1.35, '#ffb43c']);
}
function propio(m, v, ha) {
  const az = semilla(43); for (const t of tramosDe('rama')) losasA(m, t);
  // Donde el camino da la vuelta en el aire, una ménsula de capas lo sostiene, como al balcón.
  for (const [x, y, z, r] of [[65.7, 50.75, 2.7, 2.7], [53.2, 55.3, 1.2, 2.3]]) for (const [k, [a, b, h, c]] of [[1, 0.9, 0.8, DURAS[0]], [0.84, 0.72, 0.5, BLANDAS[1]], [0.72, 0.46, 0.9, DURAS[3]], [0.42, 0.16, 0.9, BLANDAS[2]]].entries()) m.pon(tallada(new T.CylinderGeometry(r * a, r * b, h, 13, 1)), c, { x, y: y - [0.4, 1.05, 1.75, 2.65][k], z, ry: k });
  // Los caracoles y las conchas de la pared.
  // El balcón de los tres: una laja grande que sale de la pared, con la escala que baja del prado.
  const o = rellanos.osos; for (const [y, r0, r1, h, c] of [[-0.75, 5.9, 5.6, 1.3, DURAS[0]], [-2, 4.9, 4.2, 1.2, BLANDAS[0]], [-3.4, 4.2, 2.6, 1.7, DURAS[3]], [-5, 2.5, 1.1, 1.7, BLANDAS[2]]]) m.pon(tallada(new T.CylinderGeometry(r0, r1, h, 17, 1)), c, { x: o.x, y: o.y + y, z: o.z - 0.6, sz: 0.84, ry: y });
  m.pon(new T.CylinderGeometry(5.5, 5.8, 0.34, 30), [PASTO[0], '#7fc053'], { x: o.x, y: o.y - 0.06, z: o.z - 0.6, sz: 0.84 });
  { const x = 28.2, y1 = prado(x, labio(x)) + 0.6, z1 = cara(x, y1) + 0.9, A = [x - 0.6, o.y + 0.1, o.z - 3.4], B = [x, y1, z1]; for (const d of [-0.5, 0.5]) m.tubo([[A[0] + d - 1, A[1], A[2]], [mezcla(A[0], B[0], 0.5) + d - 0.4, mezcla(A[1], B[1], 0.5), mezcla(A[2], B[2], 0.5) + 0.3], [B[0] + d, B[1], B[2]]], 0.08, '#ecd9a8', { n: 6, tramos: 10 }); const n = 17; for (let i = 1; i < n; i++) { const t = i / n; m.cil(0.08, 0.08, 1.1, MADR[i % 4], { x: mezcla(A[0] - 1, B[0], t) + 0.1 * Math.sin(t * Math.PI), y: mezcla(A[1], B[1], t), z: mezcla(A[2], B[2], t) + 0.3 * Math.sin(t * Math.PI), rz: Math.PI / 2, n: 6 }); } }
  // Matas y flores en los filos.
  for (const [i, x] of [6, 9.4, 13, 16.6, 19, 27.4, 32.4, 35, 39.4, 47.4].entries()) { const y = techo(x, labio(x) - 0.8) + 0.2; mataF(m, x, y, cara(x, y) - 0.3, 1.1 + az() * 0.5, az, i % 2 ? BUGAN : AMARI); }
  for (const [x, z, f] of [[62.6, 2.6, BUGAN], [56, 3.4, AMARI], [63, -1.4, AMARI]]) mataF(m, x, 57.4, z, 1, az, f);
  // Matas de flor por el prado, a los lados del camino.
  for (const [i, [x, z]] of [[4.4, 31], [-4, 17.6], [-9.6, 6.4], [-17.6, 3.6], [-8, -4.6], [0.6, 1.2], [7.4, 12.4], [12.6, 13.4], [20.6, 8.6], [15.4, 3], [25, 5.4], [-12.4, 9.6], [2.4, 14.6], [-21, -3]].entries()) mataF(m, x, prado(x, z) - 0.1, z, 0.8 + az() * 0.5, az, [BUGAN, AMARI, ['#ffffff', '#cfe6ff']][i % 3]);
  // Peñas al pie, a medio tapar por el agua, y el farallón de afuera.
  for (const [i, [x, z, s]] of [[27.2, 26, 2.6], [31, 20.6, 2.6], [27.8, 32.4, 2.2], [35.6, 16, 1.6], [49.6, 12.4, 1.5], [68.4, 7.4, 2], [66.6, 12, 1.2], [38.6, 24, 1.1], [71, -3, 1.6]].entries()) m.pon(roca(i), [BLANDAS[3], DURAS[i % 4]], { x, y: AGUA + s * 0.12, z, sx: s * 1.2, sy: s * 0.9, sz: s, ry: i * 1.3 });
  // Gaviotas paradas en las repisas.
  for (const [x, y, g] of [[28, 32.2, 1.5], [36.4, 33.6, -1.2], [61.4, 44.1, 1.4], [56.4, 28.4, -1.3], [13.4, 27.4, 1.6]]) { const [u, w, z] = pega(x, y, 0.35); m.en({ x: u, y: w, z, ry: g }, () => m.esfera(0.55, ['#e4eaee', '#ffffff'], { y: 0.42, sx: 0.8, sy: 0.72, sz: 1.1, n: 10 }).esfera(0.27, '#ffffff', { y: 0.98, z: 0.42, n: 9 }).cil(0.01, 0.09, 0.3, '#ffb43c', { y: 0.94, z: 0.76, rx: Math.PI / 2, n: 6 }).esfera(0.42, '#8a97a3', { y: 0.55, z: -0.28, sx: 1.1, sy: 0.5, sz: 1.2, n: 8 })); }
  void v; void ha; void AZ;
}
function agüita(G) { G.add(acantilado()); G.add(marVivo()); }
const nubesPropias = () => algodon([[92, 27, -40, 5], [99, 25.6, -42, 6], [-34, 25, -40, 4.4]]);
