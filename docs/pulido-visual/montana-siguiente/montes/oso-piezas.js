// Las piezas del oso guardián (borrador): el oso de roca, sus pinos de pelaje, la nieve, los ojos cerrados y el camino.
const { cuerpo, oso, oido, CX } = SUYO;
function frenteDeCuerpo(x, y) { let z = 46; for (let i = 0; i < 220; i++) { const d = cuerpo(x, y, z); if (d < 0.03) return z; z -= Math.max(0.06, d * 0.6); if (z < -40) return null; } return z; }
function montana() {
  const quieta = [[rellanos.torre, 3.6, 8], [rellanos.cumbre, 4.1, 7], [rellanos.osos, 5, 8]], q = cuaja(conRepisa(cuerpo, { quieta, alto: 2.8 }), [-38, 7, -46, 94, 58, 44], 0.8);
  return mallaCon(q, (x, y, z) => [oso(x, y, z) < 1.6 ? 1 : 0, y > 44 ? tope(0.9 - Math.max(0, oido(x, y, z)) * 1.4) : 0, 0, 0], mate({}, {
    cabezaV: 'attribute vec4 dato; varying vec4 vDato;', vertice: 'vDato = dato;', cabeza: `varying vec4 vDato; uniform float uReloj, uTu, uNevada; ${RUIDO}\n${PENASCO}\n${BULTO}\nfloat dentro(vec2 p, vec2 r){ float k = length(p/r); return (k - 1.)*min(r.x, r.y); }`,
    color: `${CARA_VIVA} float ni = 0., raya = 0.;
      vec3 b = penasco(P, fn, vec3(.13,.17,.24), vec3(.33,.40,.47), vec3(.62,.66,.69));
      float sube = P.y + (hn - .5)*7.; vec3 selva = mix(pasto, vec3(.06,.20,.08), .3*hf);
      b = mix(b, selva, smoothstep(.36, .42, fn.y + (hn - .5)*.42 + (hf - .5)*.12)*smoothstep(33., 30., sube));
      // La panza, un prado; las plantas de los pies, piedra clara.
      float pz = dentro(P.xy - vec2(${CX}., 21.5), vec2(12.4, 10.6)); b = mix(b, mix(vec3(.38,.55,.16), vec3(.56,.72,.26), hf), smoothstep(.5, -.5, pz + (hn - .5)*2.)*step(2., P.z)*vDato.x); float pan = smoothstep(1., -1., pz)*step(2., P.z);
      if (P.z > 23.) for (int i = 0; i < 2; i++) { vec2 c = vec2(i == 0 ? 5.6 : 48.4, 15.4), q = P.xy - c; float d = dentro(q, vec2(3.7, 2.9)); for (int j = 0; j < 4; j++) d = min(d, dentro(q - vec2((float(j) - 1.5)*2.5, 4.5 - pow(abs(float(j) - 1.5), 2.)*.5), vec2(.95, 1.15))); b = mix(b, vec3(.80,.68,.62)*(.85 + .3*hf), smoothstep(.25, -.1, d)); }
      // La nieve: la cabeza entera y lo alto de los hombros.
      ni = max(smoothstep(.10, .16, fn.y + (hn - .5)*.34 + (hf - .5)*.1)*smoothstep(33., 36., sube), smoothstep(35.2, 36.2, P.y + (hn - .5)*2.4 + (hf - .5))*max(smoothstep(-.34, -.26, fn.y + (hn - .5)*.5 + (hf - .5)*.12), max(smoothstep(12.4, 11.2, length((P.xy - vec2(${CX}., 41.6))*vec2(1., 1.25)) + (hn - .5)*3.)*step(5., P.z), smoothstep(45., 46., P.y))));
      float ho = dentro(P.xy - vec2(${CX}., 38.2), vec2(5.9, 4.3)); b = mix(b, mix(vec3(.80,.87,.95), vec3(.99,.995,1.), hf*.5 + .5*fn.y), ni);
      if (P.z > 4. && vDato.x > .5) {
        // La cara: la nariz, la boca y los ojos cerrados.
        b = mix(b, vec3(.97,.94,.90), smoothstep(.4, -.6, ho)*step(11., P.z)*ni);
        raya = smoothstep(.12, -.12, dentro(P.xy - vec2(${CX}., 40.3), vec2(2.25, 1.45)))*step(13., P.z);
        for (int i = 0; i < 2; i++) { vec2 q = P.xy - vec2(${CX}. + (i == 0 ? -7.1 : 7.1), 45.2), w = P.xy - vec2(${CX}. + (i == 0 ? -1.3 : 1.3), 38.1); raya = max(raya, smoothstep(.12, -.12, abs(length(q*vec2(1., 1.12)) - 2.5) - .42*smoothstep(-.1, -1.2, q.y))*step(q.y, -.35)); raya = max(raya, smoothstep(.1, -.1, abs(length(w) - 1.3) - .2)*step(w.y, 0.)*step(13., P.z)); }
        b = mix(b, vec3(.085,.10,.16), raya); vec2 ch = vec2(abs(P.x - ${CX}.) - 9.6, P.y - 40.6); b = mix(b, vec3(.98,.70,.68), smoothstep(2.3, .9, length(ch*vec2(1., 1.25)))*.65);
      }
      b = mix(b, vec3(.93,.66,.66), vDato.y);
      diffuseColor.rgb = b*mix(1., mix(.60, .92, ni), uNoche);`,
    normal: 'nm = normalize(nm + bulto(vMundo, fn)*(ni > .5 || raya > .3 ? .18 : mix(.85, .25, pan)));',
    brillo: `${LUNA}`,
  }));
}
function propio(m, v, ha) {
  const az = semilla(17); for (const t of tramosDe('rama')) andador(m, t, { losa: ['#cfd3d6', '#b9bfc5', '#e0e3e4'], borde: ['#e6e9ea', '#cdd3d7', '#f4f5f5'] });
  asiento(m, rellanos.osos, { arriba: '#eef5fb', tapa: ['#f7fbff', '#e6eff7'], ancho: [5.3, 4.7] });
  // Los pinos, su pelaje: en brazos, piernas y costados; ni en la panza ni en la cara.
  for (let i = 0; i < 1500; i++) { const x = mezcla(-28, 84, az()), y = mezcla(12.6, 36, az() ** 1.2), z = frenteDeCuerpo(x, y); if (z == null || Math.hypot((x - CX) / 15, (y - 20) / 12.6) < 1 || (z > 21 && y < 21.6) || camino.some((c) => Math.hypot(c.p.x - x, c.p.z - z) < 2.6 && c.p.y - y < 5 && y - c.p.y < 3) || Object.values(rellanos).some((o) => Math.hypot(o.x - x, o.z - z) < 6 && Math.abs(o.y - y) < 9) || cuerpo(x, y + 1.2, z - 0.7) < -0.2) continue; pinito(m, x, y - 0.4, z - 0.2, 0.75 + az() * 0.45, az, y > 31 ? 1 : 0); }
  void v; void ha;
}
function agüita(G) { G.add(montana()); }
const nubesPropias = () => new T.Group();
