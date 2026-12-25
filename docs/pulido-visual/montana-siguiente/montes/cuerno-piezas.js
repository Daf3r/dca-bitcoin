// Las piezas del gran cuerno (borrador): el peñasco inclinado, su glaciar, el hilo de agua, las nubes que lo ciñen y el camino.
const { cuerpo, hielo, lengua } = SUYO;
function frenteDeCuerpo(x, y) { let z = 46; for (let i = 0; i < 220; i++) { const d = cuerpo(x, y, z); if (d < 0.03) return z; z -= Math.max(0.06, d * 0.6); if (z < -40) return null; } return z; }
function montana() {
  const quieta = [[rellanos.torre, 3.6, 8], [rellanos.cumbre, 4.1, 9], [rellanos.osos, 5, 8]], q = cuaja(conRepisa(cuerpo, { quieta }), [-36, 7, -48, 88, 64, 48], 0.86);
  const senda = (x, y, z) => camino.some((c) => c.que === 'rama' && Math.hypot(c.p.x - x, c.p.z - z) < 2.4 && Math.abs(c.p.y - 1 - y) < 2.6);
  return mallaCon(q, (x, y, z) => [0, 0, z > -12 && !senda(x, y, z) ? tope(-hielo(x, y) * 3) : 0, y], mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${PENASCO}\n${BULTO}`,
    color: `${CARA_VIVA} float ni = 0.;
      vec3 b = penasco(P, fn, vec3(.13,.13,.22), vec3(.33,.35,.45), vec3(.66,.63,.62));
      // La selva de abajo, y la nieve de arriba donde se puede posar.
      float sube = P.y + (hn - .5)*11.; vec3 selva = mix(pasto, vec3(.05,.17,.09), .35*hf);
      b = mix(b, selva, smoothstep(.40, .45, fn.y + (hn - .5)*.34 + (hf - .5)*.12)*smoothstep(33., 29., sube)); b = mix(b, b*vec3(.74,1.04,.80), smoothstep(31., 13., P.y)*.7);
      ni = smoothstep(.40, .43, fn.y + (hn - .5)*.20 + (hf - .5)*.08)*smoothstep(35., 38., sube); ni = max(ni, smoothstep(51., 54., P.y + (hn - .5)*8.)*smoothstep(-.05, .05, fn.y + (hf - .5)*.2));
      b = mix(b, mix(vec3(.72,.82,.95), vec3(.98,.99,1.), hf*.5 + .5*fn.y), ni);
      // El glaciar: nieve encima, grietas atravesadas y hielo azul en el corte.
      if (vDato.z > .04) { float g = P.y*.62 + (ruido(vec2(P.x*.30, P.y*.10)) - .5)*3.4 + (ruido(vec2(P.x*1.1, P.y*.3)) - .5)*.7, k = abs(fract(g) - .5)*2., lar = ruido(vec2(P.x*.42 + floor(g)*5.3, floor(g)*3.7)), gr = smoothstep(.21*smoothstep(.46, .74, lar), .0, k)*smoothstep(52., 46., P.y);
        vec3 l3 = lascas(vec2(P.x*.8, P.y*.34)), az = mix(vec3(.10,.44,.66), vec3(.56,.86,.97), l3.y*.6 + .4*fn.y); float corte = smoothstep(.30, .12, fn.y + (hn - .5)*.2)*smoothstep(40.6, 39.4, P.y + (hf - .5)*2.);
        vec3 h = mix(mix(vec3(.80,.91,.98), vec3(.97,.99,1.), hf), vec3(.20,.54,.74), min(1., gr*1.3)); h = mix(h, az*(.7 + .3*smoothstep(.0,.12,l3.z)), corte); float e = smoothstep(.10, .30, vDato.z); b = mix(b, h, e); ni = max(ni, e*.8); }
      diffuseColor.rgb = b*mix(1., mix(.62, 1., ni), uNoche);`,
    normal: 'nm = normalize(nm + bulto(vMundo, fn)*(ni > .5 ? .35 : .95));',
    brillo: `${LUNA} // El primer sol y el último dan solo en la punta.
      outgoingLight += diffuseColor.rgb*vec3(.10,.30,.42)*vDato.z*uNoche;`,
  }));
}
function propio(m, v, ha) {
  const az = semilla(17); for (const t of tramosDe('rama')) andador(m, t, { losa: ['#d5d2d6', '#c0bdc6', '#e6e3e4'], borde: ['#eceaec', '#d2cfd6', '#f7f5f5'] }); for (const t of tramosDe('puente')) puenteColgante(m, t);
  asiento(m, rellanos.osos, { arriba: '#9ccb6a', tapa: ['#a9d177', '#86bd5c'], canto: ['#8b8796', '#a5a1ad', '#76727f'], pie: ['#6d6a7a', '#827e8d', '#5d5a69'], ancho: [5.3, 4.7] });
  for (let i = 0; i < 420; i++) { const x = mezcla(-26, 80, az()), y = mezcla(12.6, 32, az() ** 1.5), z = frenteDeCuerpo(x, y); if (z == null || Math.abs(x - 25.8) < 2.6 || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.6 && c.p.y - y < 5 && y - c.p.y < 3) || Object.values(rellanos).some((o) => Math.hypot(o.x - x, o.z - z) < 6 && Math.abs(o.y - y) < 9) || cuerpo(x, y + 1.2, z - 0.7) < -0.2) continue; pinito(m, x, y - 0.4, z - 0.2, 0.85 + az() * 0.6, az); }
  void v; void ha;
}
function agüita(G, m) {
  G.add(montana()); const x = lengua(36), z = frenteDeCuerpo(x, 36.6) ?? 14;
  G.add(new T.Mesh(juntas([cortina([x, 36, z - 0.4], [x + 0.2, 12.5, z + 6.6], 0.6, 1.5, 0.9, { hebras: false })]), m));
}
/** El anillo de nubes: por detrás alto y por delante bajo, donde no hay camino. */
const nubesPropias = () => algodon([[-13, 30, -14, 4], [0, 35, -20, 5], [10, 32, -22, 4.4], [70, 29, -12, 4.6], [64, 25, 14, 3], [55, 21, 26, 3.8], [44.6, 18.6, 32, 2.8], [-16, 20, 14, 3]]);
