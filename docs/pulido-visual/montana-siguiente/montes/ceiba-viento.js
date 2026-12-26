/** (Boceto 56) Cuando sopla, la ceiba suelta su algodón: unos veinte copos que salen de la copa y de la casa del algodón y cruzan el valle despacio. Pocos y sueltos, para que no parezca nieve. Este texto entra en clima.js. */
function copos() {
  const n = 22, az = semilla(29), g = new T.InstancedBufferGeometry(), b = new T.IcosahedronGeometry(1, 1), P = b.attributes.position, k = [], p = [], q = [];
  for (const [x, y, z, r] of [[-0.5, -0.12, 0, 0.66], [0.46, -0.2, 0.12, 0.6], [0.02, 0.34, -0.05, 0.7]]) for (let i = 0; i < P.count; i++) { p.push(x + P.getX(i) * r, y + P.getY(i) * r, z + P.getZ(i) * r); q.push(P.getX(i), P.getY(i), P.getZ(i)); }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(q, 3)); for (let i = 0; i < n; i++) k.push(az(), az(), az(), i / n); g.setAttribute('k', new T.InstancedBufferAttribute(new Float32Array(k), 4)); g.instanceCount = n;
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { ...U },
    vertexShader: `attribute vec4 k; uniform float uTiempo, uViento; varying float vS;
      void main(){
        float vel = mix(.016, .034, uViento), u = fract(uTiempo*vel*(.75 + k.x*.5) + k.y), t = uTiempo*(.5 + k.z*.5) + k.x*40.;
        vec3 a = vec3(mix(-16., 44., k.z), mix(41., 50., k.x), mix(-6., 6., fract(k.x*7.))), p = a + vec3(u*mix(52., 92., k.x), -u*u*mix(26., 40., k.z) + sin(u*11. + k.x*9.)*2.2, u*mix(46., 96., k.x) + cos(t)*1.2);
        // La mitad sale de los canastos de la casa del algodón: sube un poco, pasa por delante del árbol y baja al prado.
        if (fract(k.w*11.) < .5) p = vec3(-19. + k.z*7. + u*mix(74., 98., k.x), 24.5 + k.x*2.5 + 3.5*sin(u*2.4 + k.z*.5) - u*u*mix(8., 17., k.z) + sin(u*13. + k.x*9.)*.9, 12. + u*mix(30., 62., k.x) + cos(t)*1.1);
        float s = mix(.38, .68, k.z)*step(k.w, uViento*uViento)*smoothstep(0., .08, u)*smoothstep(1., .86, u); float g = t*.7, c = cos(g), n = sin(g); mat2 R = mat2(c, n, -n, c); vec3 e = position, m = normal; e.xy = R*e.xy; m.xy = R*m.xy; vS = .8 + .24*m.y;
        gl_Position = projectionMatrix*viewMatrix*vec4(p + e*s, 1.);
      }`,
    fragmentShader: `varying float vS; uniform vec3 uLuz; uniform float uNoche; void main(){ gl_FragColor = vec4(vec3(1., .985, .94)*vS*mix(vec3(1.), uLuz, .35)*mix(1.06, .62, uNoche), 1.); ${FIN} }`,
  }));
  m.frustumCulled = false; return m;
}
