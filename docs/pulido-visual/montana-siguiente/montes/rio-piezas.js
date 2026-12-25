// Las piezas del río que sube: las piedras apiladas, con el camino cavado en su cara; el agua que trepa y se sale al cielo; las gotas, cada una con su pez; los puentes, y la casita de la llegada.
const { PIEDRAS, borde, panza, cara, encima, xRio, FAJAS, altoDe, POZA, enPoza } = SUYO, MADR = ['#b98246', '#a56b41', '#c78f52', '#94603a'], CANTO = ['#f0e2c6', '#e2cfab', '#f8efdc', '#d3bd95'], GUIJA = ['#e9d8b8', '#d8c39c', '#cfc6b8', '#f4e8d0', '#c2b59c'];
/** Las cuñas que calzan las vueltas del camino, y las piedras sueltas del pie. */
const CUÑAS = [[50, 19.4, 4.4, 4.4, 2.5, 4], [47, 39.6, -2.2, 3.7, 2.3, 3.4], [12.4, 31.4, -1.4, 4.2, 2, 3.4],
  [52, 13.4, 13.4, 4.4, 2.8, 3.4], [9.6, 13, 17.4, 3.6, 2, 2.8], [66, 12.6, 9.6, 3.6, 2.4, 3], [-7.4, 12.6, 2.4, 3.2, 2.2, 2.8], [28.4, 12.2, 21.4, 2.6, 1.7, 2.2], [46.4, 12, 19.8, 2, 1.3, 1.7]]
  .map(([x, y, z, a, b, d], i) => ({ c: [x, y, z], r: [a, b, d], lad: ((i * 7) % 5 - 2) * 0.03, s: 31 + i * 3.7, chica: true }));
/** El color de cada una: base, y los de la veta. */
const TONOS_R = ['#5f6b7c', '#d59c86', '#e8d6b4', '#7f9c93', '#f1e9da', '#cf9a80', '#7d8896', '#ead9ba', '#8a97a0', '#dcb08f'], TONOS_C = ['#e3cfa9', '#e8d6b4', '#c98d78', '#dccdb0', '#7f9c93', '#cfa78c', '#e8dcc4', '#6f7c8b', '#d5b797', '#93a5a3', '#b9c0c4', '#d59c86', '#e8d6b4'];
/** El suelo donde se para alguien: [x, z, radio, alto]. */
const PLANOS = [['torre', 3.2], ['cumbre', 4], ['osos', 4.4]].map(([n, r]) => [rellanos[n].x, rellanos[n].z, r, rellanos[n].y]);
/** Cuánto entra o sale la piedra por el camino que lleva en la cara: nicho por arriba, repisa por abajo. Y el cauce del agua. */
function talla(k, x, y) {
  let q = 0, moja = 0; const dr = k < 4 && y > 10 && y < 49.6 ? Math.abs(x - xRio(y)) : 99, agua = paso(3.4, 1.6, dr); moja = paso(4.2, 2.2, dr);
  for (const [j, x0, x1, y0, y1] of FAJAS) if (j === k) { const a = Math.min(x0, x1), b = Math.max(x0, x1), t = (x - x0) / (x1 - x0), d = y - mezcla(y0, y1, t), en = paso(a - 3.4, a - 1.4, x) * paso(b + 3.4, b + 1.4, x) * paso(3, 5.4, dr); q += en * (-1.5 * paso(-0.25, 0.1, d) * paso(6, 1.8, d) + 1.25 * paso(-2.8, -0.45, d) * paso(0.05, -0.25, d)); }
  return [q - 0.55 * agua, moja];
}
function piedras() {
  const P = [], C = [], D = [], I = [], co = new T.Color(), claro = new T.Color();
  [...PIEDRAS, ...CUÑAS].forEach((p, k) => {
    const { c, r, lad, s, chica } = p, N = chica ? 32 : k < 5 ? 150 : 72, M = chica ? 16 : k < 5 ? 64 : 34, b0 = P.length / 3, tono = chica ? TONOS_C[k - PIEDRAS.length] : TONOS_R[k];
    const bo = chica ? (a) => 1 + 0.07 * Math.sin(2 * a + s) + 0.04 * Math.sin(3 * a + s) : (a) => borde(k, a), g = s * 1.7, nv = [Math.sin(g) * 0.5, 1, Math.cos(g) * 0.35];
    for (let j = 0; j <= M; j++) for (let i = 0; i < N; i++) {
      const a = (i / N) * ARO, h = Math.cos((j / M) * Math.PI), R = panza(h) * bo(a); let x = c[0] + Math.cos(a) * R * r[0], z = c[2] + Math.sin(a) * R * r[2], y = c[1] + h * r[1] + lad * (x - c[0]), moja = 0;
      const o = (ruido(x * 0.16 + s, y * 0.2 + z * 0.13) - 0.5) * (chica ? 0.3 : 0.7);
      let sale = o; if (!chica && k < 5 && Math.sin(a) > -0.1) { const [q, m] = talla(k, x, y); sale += q; moja = m * paso(-0.1, 0.2, Math.sin(a)); }
      const f = 1 - Math.abs(h) ** 6; x += Math.cos(a) * sale * f * (r[2] / r[0]); z += Math.sin(a) * sale * f;
      if (h > 0) for (const [u, v, q, yy] of PLANOS) if (Math.abs(yy - y) < 4) y = mezcla(yy - 0.05, y, paso(q, q + 2.6, Math.hypot(x - u, z - v)));
      P.push(x, y, z); const ve = ((x - c[0]) / r[0]) * nv[0] + ((y - c[1]) / r[1]) * nv[1] + ((z - c[2]) / r[2]) * nv[2];
      co.set(tono).lerp(claro.set('#ffffff'), 0.1 * (h + 1) * 0.5).toArray(C, C.length); D.push(chica ? 20 + k : k, moja, ve, h);
      if (j < M && !(Math.sin(a) < -0.5 && h < 0.7) && h > -0.985) { const q = b0 + j * N, n = (i + 1) % N; I.push(q + i, q + n, q + N + i, q + N + i, q + n, q + N + n); }
    }
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('dato', new T.Float32BufferAttribute(D, 4)); g.setIndex(I); g.computeVertexNormals();
  const o = new T.Mesh(g, mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; ${RUIDO}`,
    color: `{
    vec3 P = vMundo; float k = vDato.x, s1 = ruido(P.xy*.55 + P.z*.4 + k*3.), s4 = ruido(P.xz*1.3 + k), s2 = nm.y > .72 ? ruido(P.xz*2.3 + k)*.62 + ruido(P.zx*4.9)*.38 : ruido(vec2(P.x*2.2 + P.z*1.7 + P.y*1.3, P.y*2.4 - P.x*1.5 + P.z*.6) + k)*.62 + ruido(vec2(P.x*4.6 - P.y*3.1, P.y*4.1 + P.x*2.7 + P.z*3.3))*.38, s3 = ruido(vec2(P.x*5.1 - P.z*4.3 + P.y*3.7, P.y*5.7 - P.x*3.1))*.6 + ruido(vec2(P.x*9.7 + P.y*6.3, P.y*8.9 - P.z*7.1))*.4;
    vec3 b = diffuseColor.rgb*(.86 + .28*s1);
    // El grano: motas claras y oscuras, como el granito mojado y vuelto a secar.
    b *= 1. - .26*smoothstep(.52, .74, s3); b = mix(b, mix(b, vec3(1.), .40), smoothstep(.56, .74, s2)*.42);
    // Bandas suaves y una veta de cuarzo que le da la vuelta.
    float w = vDato.z + (s1 - .5)*.22; b *= 1. + .10*sin(w*13. + k*2.); float gr = .020 + .022*s1;
    b = mix(b, vec3(.93,.91,.86), smoothstep(gr + .012, gr, abs(w - .30 + mod(k, 3.)*.22))*.9); b = mix(b, vec3(.93,.91,.86), smoothstep(.016, .006, abs(w + .42))*.7);
    // Musgo en lo plano, a manchas; y más oscura donde la moja el agua.
    float mo = smoothstep(.70, .90, nm.y + (s4 - .5)*.55 + (s2 - .5)*.3)*step(.0, vDato.w); b = mix(b, mix(vec3(.105,.235,.055), vec3(.260,.440,.100), s2*.7 + s4*.3), mo*.92*(1. - vDato.y));
    b *= mix(vec3(1.), vec3(.42,.50,.58), vDato.y*.85);
    // Donde una se apoya en otra, sombra.
    b *= mix(.50, 1., smoothstep(-1., -.62, vDato.w));
    diffuseColor.rgb = b; }`,
    brillo: 'outgoingLight += diffuseColor.rgb*vec3(.10,.17,.32)*uNoche*max(dot(normalize((vec4(normal, 0.)*viewMatrix).xyz), normalize(vec3(.8,.5,.3))), 0.);',
  }));
  o.castShadow = o.receiveShadow = true; return o;
}
// ---- El agua ----
const PASO_RIO = 80, PECES = 10, EN_RIO = 0.58; // una vuelta de 80 segundos; una gota nueva cada 8; en el aire van cuatro, y caben enteras en el teléfono
/** La línea del agua: del remanso a la cuarta piedra, pegada a la cara, y de ahí al cielo, cayendo hacia arriba. */
function lineaDelAgua(y0) {
  const zs = [], paso1 = 0.4; for (let y = y0; y <= 48.6; y += paso1) { let z = -99; for (let k = 0; k < 4; k++) { const q = cara(k, xRio(y), y); if (q !== null) z = Math.max(z, q); } zs.push([y, z]); }
  // En la junta de dos piedras no se mete: la salta.
  const salta = zs.map(([y, z]) => [y, zs.reduce((m, [u, v]) => Math.max(m, v - Math.abs(u - y) * 1.25), z)]), n = 4;
  const p = salta.map(([y], i) => { let q = 0, c = 0; for (let j = Math.max(0, i - n); j <= Math.min(salta.length - 1, i + n); j++) { q += salta[j][1]; c++; } return new T.Vector3(xRio(y), y, q / c - 0.25); }).filter((_, i) => i % 3 === 0);
  p.splice(0, 2, new T.Vector3(38.6, enPoza(26) - 0.75, 26), new T.Vector3(38.4, enPoza(23.4) + 0.2, 23.4));
  for (const q of [[37.4, 50.2, 2.6], [41.4, 51.2, 2.8], [44.8, 53.4, 2.8], [47, 56.4, 2.6], [48.4, 59.8, 2.4]]) p.push(new T.Vector3(...q));
  return p;
}
const AIRE = [[50, 62, 2.4], [53.4, 63, 2.4], [57.4, 62.8, 2.2], [61.4, 62.2, 2], [65, 62.4, 1.6]].map((q) => new T.Vector3(...q));
/** Un pez: gordito, de cola abierta. Mira hacia +x y mide dos y medio. */
function pez(i) {
  const [a, b, c] = [['#ff8a2b', '#ffd9a0', '#ff6a1c'], ['#fff2dc', '#ff7a30', '#ff8f3d'], ['#ffc23d', '#fff0b8', '#ff9d1f'], ['#ff6b3a', '#ffe9d2', '#e24a26']][i % 4], m = new Modelo();
  m.esfera(1, [b, a], { sx: 1.12, sy: 0.66, sz: 0.5, n: 18 }).esfera(0.62, i % 2 ? c : a, { x: 0.1, y: 0.26, sx: 1.05, sy: 0.66, sz: 0.62, n: 14 });
  const aleta = (l, tono, z = 0) => { const s = new T.Shape(); l.forEach(([x, y], k) => (k ? s.lineTo(x, y) : s.moveTo(x, y))); m.pon(new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: false }), tono, { z: z - 0.05 }); };
  aleta([[-0.9, 0], [-1.35, 0.42], [-2, 0.86], [-1.82, 0.3], [-1.62, 0], [-1.82, -0.3], [-2, -0.86], [-1.35, -0.42]], c); aleta([[-0.55, 0.5], [0.05, 1.08], [0.5, 0.98], [0.55, 0.56]], c); aleta([[-0.2, -0.55], [-0.3, -0.98], [0.2, -0.6]], c);
  for (const z of [0.44, -0.44]) m.esfera(0.17, '#ffffff', { x: 0.68, y: 0.16, z, sz: 0.5, n: 10 }).esfera(0.1, '#1b1420', { x: 0.73, y: 0.16, z: z * 1.17, sz: 0.5, n: 8 }).esfera(0.3, c, { x: 0.12, y: -0.16, z: z * 1.15, sx: 1, sy: 0.55, sz: 0.3, n: 8 });
  return m.geometria();
}
/** El río, los peces y las gotas: una sola malla. `cual`: agua (0), pez (1) o gota (2). `fase`: a qué hora pasa y de qué tamaño es. */
function aguaQueSube(y0) {
  const rio = new T.CatmullRomCurve3(lineaDelAgua(y0), false, 'centripetal'), LR = rio.getLength(), todo = new T.CatmullRomCurve3([...rio.getSpacedPoints(60), ...AIRE], false, 'centripetal'), LT = todo.getLength(), U0 = LR / LT, NC = 64;
  const P = [], N = [], S = [], Q = [], C = [], F = [], I = [], pone = (p, n, u, cual, c, f) => { P.push(...p); N.push(...n); S.push(...u); Q.push(cual); C.push(...c); F.push(...f); };
  // La cinta: ancha y gorda, como si el agua se sostuviera sola. En el cielo se va afinando.
  const n = 190, K = 12, t = new T.Vector3(), l = new T.Vector3(), a = new T.Vector3(), nor = new T.Vector3(), v = new T.Vector3();
  for (let i = 0; i <= n; i++) {
    const f = i / n, p = rio.getPointAt(f); rio.getTangentAt(f, t); l.crossVectors(t, v.set(0, 0.28, 1).normalize()).normalize(); a.crossVectors(l, t).normalize(); const cielo = paso(49.6, 53, p.y), w = mezcla(2.45, 1.75, f) * mezcla(1, 0.26, paso(0.80, 1, f)) * paso(-0.02, 0.03, f) + 0.12, g = mezcla(0.62, Math.min(w * 0.95, 0.8), cielo);
    for (let j = 0; j < K; j++) { const an = (j / (K - 1)) * ARO, x = Math.cos(an), y = Math.sin(an), e = y > 0 ? g : mezcla(0.5, Math.min(w * 0.95, 0.8), cielo); v.copy(p).addScaledVector(l, x * w).addScaledVector(a, y * e); nor.copy(l).multiplyScalar(x / w).addScaledVector(a, y / e).normalize(); pone(v.toArray(), nor.toArray(), [x, f * LR], 0, [1, 1, 1], [0, 0, y > 0 ? 1 : 0, cielo]); if (i < n && j < K - 1) { const q = i * K + j; I.push(q, q + 1, q + K, q + K, q + 1, q + K + 1); } }
  }
  const TAM = [1, 0.62, 0.86, 0.52, 0.94, 0.7, 1.06, 0.58, 0.8, 0.66], suma = (g, cual, f, blanco) => { const b = P.length / 3, A = g.attributes; for (let i = 0; i < A.position.count; i++) pone([A.position.getX(i), A.position.getY(i), A.position.getZ(i)], [A.normal.getX(i), A.normal.getY(i), A.normal.getZ(i)], [0, 0], cual, blanco ? [1, 1, 1] : [A.color.getX(i), A.color.getY(i), A.color.getZ(i)], f); if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < A.position.count; i++) I.push(b + i); };
  for (let i = 0; i < PECES; i++) suma(pez(i), 1, [i / PECES, TAM[i], i, 0]);
  for (let i = 0; i < PECES; i++) suma(new T.SphereGeometry(1, 30, 22), 2, [i / PECES, TAM[i], i, 0], true);
  // Las gotitas sin pez, entre una grande y otra.
  for (let i = 0; i < 20; i++) suma(new T.SphereGeometry(1, 12, 9), 2, [(i + 0.5) / 20 + 0.012 * Math.sin(i * 7), 0.10 + 0.08 * ((i * 5) % 4) / 2, i + 0.5, 1], true);
  // La poza, ladeada como su suelo. `uv`: metros hasta el pie del agua; `fase.x`: qué tan cerca del borde.
  { const b = P.length / 3, A = 44, R = 9; for (let j = 0; j <= R; j++) for (let i = 0; i <= A; i++) { const a = (i / A) * ARO, q = j / R, x = POZA[0] + Math.cos(a) * POZA[2] * q, z = POZA[1] + Math.sin(a) * POZA[3] * q; pone([x, enPoza(z), z], [0, 0.98, 0.196], [x - 38.4, z - 22.6], 3, [1, 1, 1], [q, 0, 0, 0]); if (j < R && i < A) { const k = b + j * (A + 1) + i; I.push(k, k + 1, k + A + 1, k + A + 1, k + 1, k + A + 2); } } }
  const g = new T.BufferGeometry(); for (const [k, q, z] of [['position', P, 3], ['normal', N, 3], ['uv', S, 2], ['cual', Q, 1], ['color', C, 3], ['fase', F, 4]]) g.setAttribute(k, new T.Float32BufferAttribute(q, z)); g.setIndex(I);
  const o = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U, ...UA, uC: { value: todo.getSpacedPoints(NC - 1) } }, side: T.DoubleSide, transparent: true, vertexColors: true,
    vertexShader: `attribute float cual; attribute vec4 fase; uniform vec3 uC[${NC}]; uniform float uReloj, uTiempo; varying vec2 vS; varying vec3 vMundo, vN, vV, vCol; varying float vC, vCielo, vQ;
      vec3 en(float u){ float q = clamp(u, 0., 1.)*${NC - 1}., f = fract(q); int i = int(min(floor(q), ${NC - 2}.)); vec3 a = uC[max(i - 1, 0)], b = uC[i], c = uC[i + 1], d = uC[min(i + 2, ${NC - 1})]; return .5*(2.*b + (c - a)*f + (2.*a - 5.*b + 4.*c - d)*f*f + (3.*b - a - 3.*c + d)*f*f*f); }
      // Dónde va quien pasó por la fase f: primero el río, luego el cielo.
      float por(float f){ return f < ${EN_RIO} ? f/${EN_RIO}*${U0.toFixed(5)} : mix(${U0.toFixed(5)}, 1., (f - ${EN_RIO})/${(1 - EN_RIO).toFixed(3)}); }
      void main(){
        vS = uv; vC = cual; vCol = color; vCielo = fase.w; vQ = fase.x; vec3 p = position, n = normal;
        if (cual < .5) { float an = 1. + .10*sin(uv.y*.9 - uTiempo*2.1)*(1. - fase.w*.4); p += normal*(an - 1.)*fase.z; }
        else if (cual < 2.5) {
          float f = fract(uReloj/${PASO_RIO}. + fase.x), u = por(f), ai = max(0., (f - ${EN_RIO})/${(1 - EN_RIO).toFixed(3)}), nace = smoothstep(.0, .10, ai), se = smoothstep(1., .86, ai), R = 3.1*fase.y;
          // Cada gota toma su rumbo y se bambolea.
          vec3 c = en(u) + vec3(sin(fase.z*2.4)*1.4, (fract(fase.z*.5) < .4 ? 1.3 : -2.7) + sin(fase.z*4.1)*.8 + .45*sin(uReloj*.7854 + fase.z*2.), sin(fase.z*1.7)*2.)*smoothstep(0., .45, ai);
          if (cual > 1.5) {
            float s = R*mix(.12, 1., nace)*se*step(.001, ai); vec3 b = vec3(1. + .05*sin(uReloj*2.0944 + fase.z), 1. - .06*sin(uReloj*2.0944 + fase.z), 1.); b.y *= mix(1.35, 1., nace);
            p = c + p*s*b + n*s*.03*sin(p.y*4. + uReloj*2.618 + fase.z);
          } else {
            vec3 t = normalize(en(u + .006) - en(u - .006)), S = normalize(vec3(0., 0., 1.) - t*t.z), A = cross(S, t); A *= clamp(A.y*5., -1., 1.);
            float g = uReloj*.5236 + fase.z*1.9, me = smoothstep(.0, .06, ai); vec3 t2 = vec3(cos(g), 0., sin(g)), S2 = vec3(-sin(g), 0., cos(g));
            vec3 q = p; q.z += sin(q.x*2.3 - uReloj*7.854 + fase.z)*.16*smoothstep(.6, -1.6, q.x);
            float s = mix(.92, .46*R, me)*mix(1., se, me);
            vec3 enRio = c + S*(.92 + .8*max(0., sin(uReloj*.7854 + fase.z*2.3)))*(1. - me) + (t*q.x + A*q.y + S*q.z)*s, enGota = c + S2*-.12*R + (t2*q.x + vec3(0., 1., 0.)*q.y + S2*q.z)*s;
            p = mix(enRio, enGota, me); n = normalize(mix(t*n.x + A*n.y + S*n.z, t2*n.x + vec3(0., 1., 0.)*n.y + S2*n.z, me));
          }
        }
        vMundo = p; vec4 mv = modelViewMatrix*vec4(p, 1.); vN = normalize(normalMatrix*n); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `varying vec2 vS; varying vec3 vMundo, vN, vV, vCol; varying float vC, vCielo, vQ; uniform vec3 uRio, uRioBajo, uEspuma; uniform float uReloj; ${NIEBLA} ${RUIDO}
      void main(){
        vec3 n = normalize(vN); if (dot(n, vV) < 0.) n = -n; float r = 1. - max(dot(n, vV), 0.), a = 1.; vec3 c, L = normalize(vec3(-.42, .62, .66));
        if (vC < .5) {
          float x = vS.x, s = vS.y, y = s - uTiempo*2.4; c = mix(uRio, uRioBajo, .25 + .5*ruido(vec2(x*2.2, y*.35)));
          // Cada tanto sube un frente de espuma, en punta hacia arriba, y deja su estela.
          float fr = (s + 2.4*(1. - x*x) - uTiempo*2.4 + (ruido(vec2(x*2.6, s*.5 - uTiempo*1.2)) - .5)*2.6)/8.4, q = fract(-fr), es = smoothstep(.34, .0, q)*smoothstep(.0, .02, q);
          float tu = (ruido(vec2(x*1.6, y*.30)) - .5)*2.4, h = ruido(vec2(x*4.4 + tu, y*.24))*.5 + ruido(vec2(x*10. + tu*2., y*.36))*.32 + ruido(vec2(x*22. + tu*3., y*.8))*.18;
          c = mix(c, mix(uRio, uEspuma, .62), smoothstep(.46, .66, h)*.75); c = mix(c, uEspuma, smoothstep(.60, .70, h)*.6); c = mix(c, uEspuma, es*smoothstep(.20, .62, h + .34*es)*.95); c = mix(c, uEspuma, smoothstep(.74, .97, abs(x) + (ruido(vec2(s*1.4 - uTiempo*2.6, x*3.)) - .5)*.42)*.9);
          c *= .84 + .24*max(dot(n, L), 0.); c += pow(max(dot(reflect(-L, n), vV), 0.), 26.)*.35*(1. - uNoche);
          c = mix(c, uEspuma, smoothstep(5.2, 1.6, s + (h - .5)*5.)*.85); // donde empieza a trepar, espuma
          // De noche, cada pez sube con su luz.
          float g = abs(fract((s/${LR.toFixed(2)}*${EN_RIO} - uReloj/${PASO_RIO}.)*${PECES}. + .5) - .5)/${PECES}./${EN_RIO}*${LR.toFixed(2)}; c = mix(c, c*vec3(.16,.34,.66), uNoche*.92); c += (vec3(1.,.50,.12)*exp(-g*g*.20)*.8 + vec3(.02,.10,.16)*exp(-g*g*.02))*uNoche;
        } else if (vC < 1.5) { c = vCol*(.62 + .52*max(dot(n, L), 0.) + .22*r); c = mix(c, vCol*vec3(1.25,.92,.62)*1.35, uNoche*.85); }
        else if (vC > 2.5) {
          // La poza: las ondas van hacia el agua que sube, y ahí se juntan en espuma.
          float d = length(vS*vec2(1., 1.25)), n1 = ruido(vMundo.xz*.55 + uTiempo*.10), n2 = ruido(vMundo.xz*1.9 - uTiempo*.16), n3 = ruido(vMundo.xz*4.3 + uTiempo*.22);
          c = mix(uRio, uRioBajo, .15 + .6*n1); c = mix(c, uEspuma, smoothstep(.80, .97, sin(d*2.3 + uTiempo*2.4 + (n1 - .5)*3.2))*smoothstep(8.5, 3.5, d)*.62);
          c = mix(c, uEspuma, smoothstep(4.6, 2.5, d + (n2 - .5)*2.6 + (n3 - .5)*1.3)*.95); c = mix(c, uEspuma, smoothstep(.86, .97, vQ + (n2 - .5)*.20)*.8);
          c = mix(c, c*vec3(.16,.34,.66), uNoche*.92); c += (vec3(1.,.50,.12)*.34 + vec3(.02,.10,.16))*uNoche*smoothstep(7., 1., d);
        }
        else {
          if (!gl_FrontFacing) discard;
          vec3 h = n; float br = smoothstep(.945, .972, dot(h, normalize(vec3(-.46, .60, .66)))), b2 = smoothstep(.975, .99, dot(h, normalize(vec3(-.20, .74, .64)))), media = smoothstep(.55, .95, dot(h, normalize(vec3(.55, -.62, .35))))*smoothstep(.10, .55, r);
          c = mix(mix(uRio, vec3(.62,.93,1.), .55), mix(uRio, vec3(.10,.55,.85), .4), smoothstep(.15, .75, r)); c = mix(c, vec3(.92,1.,1.), smoothstep(.72, .98, r)*.75 + media*.55); a = .24 + .62*smoothstep(.18, .85, r) + media*.2;
          c = mix(c, c*vec3(.38,.66,1.05) + vec3(.02,.08,.16), uNoche*.8); c += vec3(1.,.56,.18)*uNoche*(1. - vCielo)*pow(1. - r, 2.)*.95; a += uNoche*(1. - vCielo)*pow(1. - r, 2.)*.34;
          float bl = max(br, b2)*mix(1., .75, uNoche); c = mix(c, vec3(1.), bl); a = max(a, bl*.95); a = mix(a, .8, vCielo*.6);
        }
        gl_FragColor = vec4(conNiebla(c, vMundo), min(a, 1.));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  o.frustumCulled = false; o.renderOrder = 2; return o;
}
// ---- El camino ----
/** Guijarros planos sobre la repisa, con su bordillo de cantos claros; donde cruza el agua, un puentecito de tablas. */
function pasos(m, tr) {
  const az = semilla(29), moja = (i) => { const { p } = camino[i]; return p.y > 13 && p.y < 48.4 && Math.abs(p.x - xRio(p.y)) < 3.9 && p.z > 0; }, T1 = [];
  for (let i = tr[0]; i <= tr[1]; i++) { const e = moja(i), u = T1.at(-1); if (u && u.e === e) u.b = i; else T1.push({ e, a: u ? u.b : i, b: i }); }
  for (const { e, a, b } of T1.filter((q) => q.b > q.a)) {
    const t2 = [a, b], L = largoDe(t2), s = (t) => mezcla(largos[a], largos[b], t), ej = (t) => camino[Math.min(b, Math.round(mezcla(a, b, t)))];
    if (e) {
      const n = Math.round(L / 0.46), arco = (t) => 0.55 * Math.sin(t * Math.PI);
      for (let i = 0; i <= n; i++) { const t = i / n, q = ej(t), [x, y, z] = enTramo(t2, t, 0, arco(t)); m.hueso = TABLA(s(t)); m.bloque(2.5 + az() * 0.2, 0.17, 0.4, MADR[i % 4], { x, y: y - 0.02, z, ry: Math.atan2(q.t.x, q.t.z) + (az() - 0.5) * 0.05, r: 0.04 }); for (const l of [-1.2, 1.2]) { const [u, v, w] = enTramo(t2, t, l, arco(t) - 0.2); m.bloque(0.22, 0.4, 0.5, '#e6bd7f', { x: u, y: v, z: w, ry: Math.atan2(q.t.x, q.t.z), r: 0.05 }); } m.hueso = 0; }
      const k = Math.max(3, Math.round(L / 1.9)); for (const l of [-1.24, 1.24]) { const P = []; for (let i = 0; i <= k; i++) { const t = i / k; m.tubo([enTramo(t2, t, l, arco(t) - 0.4), enTramo(t2, t, l, arco(t) + 1.05)], 0.1, '#7a4f2e', { n: 6, tramos: 1 }); P.push(enTramo(t2, t, l, arco(t) + 0.98)); } m.tubo(P, 0.085, '#a56b41', { n: 6, tramos: k * 4 }); }
      continue;
    }
    const n = Math.round(L / 0.6);
    for (let i = 0; i <= n; i++) {
      const t = i / n, q = ej(t), ry = Math.atan2(q.t.x, q.t.z), cu = sube(q, Math.round(mezcla(a, b, t))), lado = i % 2 ? 1 : -1;
      m.hueso = LOSA(s(t));
      for (const [l, g] of [[0.36 * lado, 0.72], [-0.62 * lado, 0.44]]) { const [x, y, z] = enTramo(t2, t, l + (az() - 0.5) * 0.12, 0.02), h = 0.9 + az() * 0.25; m.cil(g * h * 0.9, g * h, 0.3, GUIJA[Math.floor(az() * 5)], { x, y: y - 0.05, z, ry: ry + (az() - 0.5) * 0.7, rx: -Math.atan(cu), sz: 0.62, n: 10 }); }
      for (const l of [-1, 1]) { const [u, v, w] = enTramo(t2, t, 1.16 * l, 0.03), g = 0.33 + az() * 0.07; m.esfera(g, CANTO[(i + (l > 0 ? 1 : 0)) % 4], { x: u, y: v, z: w, ry, sx: 0.8, sy: 0.92, sz: 1.06, n: 6 }); }
      m.hueso = 0;
    }
  }
}
/** Un arbolito de copa redonda, y una mata de helecho. */
function arbolR(m, x, y, z, s, i = 0) { m.cil(0.14 * s, 0.2 * s, 1.5 * s, '#7a4f2e', { x, y: y + 0.6 * s, z, n: 7 }); const V = [['#2f7a48', '#7fbf58'], ['#3a8a4c', '#93c766'], ['#d9772b', '#ffb443']][i % 5 === 4 ? 2 : i % 2]; for (const [a, b, c, r] of [[0, 2, 0, 1.05], [0.62, 1.66, 0.2, 0.74], [-0.6, 1.72, 0.1, 0.72], [0.1, 1.6, 0.6, 0.66]]) m.esfera(r * s, V, { x: x + a * s, y: y + b * s, z: z + c * s, sy: 0.88, n: 12 }); }
function helecho(m, x, y, z, s, az) { for (let i = 0; i < 8; i++) m.en({ x, y, z, ry: (i / 8) * ARO + az() }, () => { const L = s * (0.9 + az() * 0.5); m.tubo([[0, 0, 0], [L * 0.45, L * 0.55, 0], [L, L * 0.3, 0]], (t) => 0.13 * s * (1 - t * 0.85), i % 2 ? '#6fae45' : '#4f8f3c', { n: 5, tramos: 5 }); }); }
/** La llegada: una casita redonda de guijarros con techo de teja, y un pez dorado por veleta. */
function llegada(m, v, ha, b, o) {
  const x = o.x - 0.3, y = o.y, z = o.z - 0.6, az = semilla(5);
  m.en({ x, y, z, ry: 0.35 }, () => {
    m.cil(2, 2.15, 2.2, ['#ead8b6', '#fbf0d8'], { y: 1.1, n: 24 });
    for (let j = 0; j < 3; j++) for (let i = 0; i < 16; i++) { const a = ((i + j * 0.5) / 16) * ARO, d = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (d < 0.36) continue; m.esfera(0.42, GUIJA[Math.floor(az() * 5)], { x: Math.sin(a) * 2.02, y: 0.22 + j * 0.42, z: Math.cos(a) * 2.02, ry: a, sy: 0.58, sz: 0.5, n: 8 }); }
    m.pon(new T.CylinderGeometry(0.62, 0.62, 0.24, 18), '#8a5f3a', { y: 1.34, z: 1.98, rx: Math.PI / 2 }).bloque(1.24, 1.34, 0.24, '#8a5f3a', { y: 0.67, z: 1.98, r: 0.04 }).pon(new T.CylinderGeometry(0.46, 0.46, 0.2, 18), '#2f7fa8', { y: 1.3, z: 2.06, rx: Math.PI / 2 }).bloque(0.92, 1.26, 0.2, '#2f7fa8', { y: 0.66, z: 2.06, r: 0.03 }).esfera(0.07, '#ffce5a', { x: 0.28, y: 0.8, z: 2.2, n: 8 });
    // Las tejas: cuatro vueltas, cada una más corta.
    for (let j = 0; j < 5; j++) { const r = mezcla(2.75, 0.5, j / 4.4), n = Math.round(r * 9); for (let i = 0; i < n; i++) { const a = ((i + (j % 2) * 0.5) / n) * ARO; m.en({ ry: a }, () => m.caja((ARO * r) / n - 0.03, 0.12, 0.86, ['#c8643c', '#b5552f', '#d9774a', '#a84c2a'][(i * 7 + j * 3) % 4], { y: 2.2 + j * 0.47, z: r * 0.86, rx: 0.72 })); } }
    m.pon(new T.ConeGeometry(2.6, 2.3, 24), '#8f4126', { y: 3.2 });
    m.cil(0.05, 0.06, 1.2, '#7a4f2e', { y: 4.8, n: 6 }).esfera(0.5, ['#e8a52c', '#ffd766'], { y: 5.5, sx: 1.1, sy: 0.62, sz: 0.3, n: 14 }).pon(new T.ConeGeometry(0.36, 0.55, 4), '#e8a52c', { x: -0.72, y: 5.5, rz: -Math.PI / 2, sz: 0.3 });
  });
  v.en({ x, y, z, ry: 0.35 }, () => { for (const a of [1.05, -1.05]) v.en({ ry: a }, () => v.pon(new T.CylinderGeometry(0.36, 0.36, 0.08, 18), '#ffd98a', { y: 1.5, z: 2.12, rx: Math.PI / 2 })); });
  ha.push([x + 1.2, y + 1.5, z + 2.1, 3]);
  b.push([o.x - 3.2, y - 0.2, o.z + 0.4, 7.4, 1.35, '#ffb43c']);
}
function propio(m, v, ha) {
  const az = semilla(43);
  for (const t of tramosDe('rama')) pasos(m, t);
  // A donde están los tres: un puente corto de tablas, de piedra a piedra.
  { const A = [49.2, 41.4, -1.2], B = [58.6, 41, -0.6]; for (let i = 0; i <= 15; i++) { const t = i / 15, y = mezcla(A[1], B[1], t) - 0.7 * Math.sin(t * Math.PI); m.bloque(0.42, 0.15, 1.7, MADR[i % 4], { x: mezcla(A[0], B[0], t), y, z: mezcla(A[2], B[2], t), r: 0.04 }); } for (const d of [-0.86, 0.86]) { const P = []; for (let i = 0; i <= 8; i++) { const t = i / 8; P.push([mezcla(A[0], B[0], t), mezcla(A[1], B[1], t) + 0.95 - 0.95 * Math.sin(t * Math.PI), mezcla(A[2], B[2], t) + d]); } m.tubo(P, 0.06, '#ecd9a8', { n: 5, tramos: 20 }); for (const q of [A, B]) m.tubo([[q[0], q[1] - 0.6, q[2] + d], [q[0], q[1] + 1.15, q[2] + d]], 0.11, '#7a4f2e', { n: 6, tramos: 1 }); } }
  for (const [i, [k, x, z, s]] of [[0, 50.4, -1, 1.4], [1, 44.8, -2, 1.1], [2, 44.6, -4.6, 1.1], [3, 19.4, -8.4, 1], [5, 70.6, 2.6, 1.3], [6, 56.2, 0.6, 1], [7, 68.2, -3.6, 1.1], [8, -4.6, -2, 1.5], [9, 7.6, -5.6, 1]].entries()) arbolR(m, x, encima(k, x, z) - 0.15, z, s, i);
  for (const [k, x, z, s] of [[0, 21, 14, 1.1], [0, 43, 12, 1], [1, 14, 5, 0.9], [1, 33.6, 9.4, 1], [2, 25, 4.4, 0.9], [2, 41.4, 4.6, 0.9], [3, 25, 1, 0.8], [5, 58.6, 4.6, 1], [6, 65.6, 3, 0.8], [8, 5.4, 0.4, 0.9]]) helecho(m, x, encima(k, x, z) - 0.1, z, s, az);
  // La poza de la que arranca: piedras alrededor, grandes a los lados y bajas adelante, y abierta por donde entra el río.
  for (let i = 0; i < 26; i++) { const a = (i / 26) * ARO + az() * 0.12, fr = Math.sin(a), d = Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))); if (d < 0.26 || fr < -0.75) continue; const g = mezcla(1.35, 0.62, paso(0.1, 0.8, fr)) * (0.75 + az() * 0.5), x = POZA[0] + Math.cos(a) * (POZA[2] + 0.25), z = POZA[1] + fr * (POZA[3] + 0.2); m.esfera(g, ['#8f9aa3', '#cfa78c', '#e3d3b4', '#6f7c8b'][Math.floor(az() * 4)], { x, y: enPoza(z) + 0.05, z, sx: 1.3, sy: 0.72, sz: 1, ry: az() * 3, n: 10 }); }
  void v; void ha; void altoDe;
}
function agüita(G, m) {
  void m; G.add(piedras()); G.add(aguaQueSube(16.3));
}
const nubesPropias = () => algodon([[92, 24, -40, 5], [99, 22.6, -42, 6], [-34, 25, -40, 4.4]]);
