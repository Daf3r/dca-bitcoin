// (Boceto 56) Lo que se enciende al llegar a cada campamento del mundo remendado, y lo que hace «Tú» ahí. `m-remiendo-l` es `m-remiendo-p` con montes/remiendo-llegadas.js: la ficha no cambia, esto se suma.
// En una foto, `llegaHace`: hace cuántos segundos llegó «Tú» (sin él, hace rato).
export const llegadasDelRemiendo = (V, { lee, cambia }) => {
  const pares = (l) => (t) => l.reduce((q, [de, a]) => cambia(q, de, a), t), P = V['m-remiendo-p'];
  V['m-remiendo-l'] = {
    ...P,
    'materiales.js': [...P['materiales.js'], pares([['  uTu: { value: 0 },', '  uLlega: { value: new T.Vector3() }, // cuánto va encendido cada campamento: el taller, la palma y la cumbre\n  uTu: { value: 0 },']])],
    'camino.js': [...P['camino.js'], pares([["import { UA } from './agua.js';", "import { UA } from './agua.js';\nimport { PARADAS as PARADAS_ } from './terreno.js';"], ['ha.push([CX, 26.4, 7.4, 4.2]);', ''], [' ha.push([ESFERA.x, ESFERA.y, ESFERA.z + 1.6, 3.4]);', ''],
      ["mate({}, { cabeza: RUIDO, brillo: 'outgoingLight += diffuseColor.rgb*mix(.10, .62, uNoche) + vec3(.10,.42,.26)*uNoche*.35;' })", 'mate({}, { cabeza: `uniform vec3 uLlega; ${RUIDO}`, brillo: LUZ_DE_ESFERA })'], ['o.rotation.y = U.uTiempo.value * 0.11;', 'o.rotation.y = giroDeEsfera();'], ['esferaArmilar(), bancoDelBorde());', 'esferaArmilar(), bancoDelBorde(), llegadas());']]), (t) => `${t}\n${lee('remiendo-llegadas')}`],
    'montar.js': [...P['montar.js'], pares([["import { caminoEncendido, halos, refugios, rio } from './camino.js';", "import { avanzaLlegadas, caminoEncendido, halos, refugios, rio } from './camino.js';"], ['    U.uTiempo.value = reloj;\n', '    U.uTiempo.value = reloj;\n    avanzaLlegadas(tu.s, dt, { foto: FOTO, deUna: reposo.matches || !dt });\n']])],
    // Los tres gestos: jalar el hilo del carrete, quedarse mirando el otro mundo y, en la cumbre, el de siempre.
    'vida.js': [...P['vida.js'], pares([["import { brillo, halos } from './camino.js';", "import { brillo, campoDe, halos, HILO_T } from './camino.js';"], ['(t) => (sube.anda > 0.01 ? sube : quieto(t)));', `(t, s) => { HILO_T.k = 0; if (sube.anda > 0.01) { sube.en = -1; return sube; } return enCampo(t, s ?? yo) ?? quieto(t); });
  const JALA0 = { en: [3, 41, 33], dedos: [-0.55, 0.1, 0.8], palma: [-0.5, 0.1, -0.85], polo: [36, 24, 8] }, JALA1 = { en: [27, 53, 15], dedos: [-0.4, 0.2, 0.75], palma: [-0.6, 0.1, -0.7], polo: [46, 34, -10] }, ASOMBRO = { en: [37, 33, 12], dedos: [0.55, 0.1, 0.75], palma: [0.1, 1, 0.2], polo: [46, 20, -8] };
  /** Lo que hace «Tú» parado en un campamento, desde que llega. Se repite cada tanto. */
  function enCampo(t, s) {
    const i = campoDe(sube.s ?? 0); if (i < 0 || i > 1) { sube.en = i; return null; }
    if (sube.en !== i) { sube.en = i; sube.t0 = t; }
    const w = globalThis.llegaHace ?? (t - sube.t0 > 0 ? t - sube.t0 : 0), u = w % 34, k = paso(0.7, 1.5, u) * (1 - paso(13.4, 14.4, u));
    if (i === 0) {
      const q = (u - 1.5) / 2.3, n = Math.max(0, Math.floor(q)), f = q > 0 ? q - n : 0, jala = f < 0.62 ? paso(0, 0.62, f) : 1 - paso(0.62, 1, f), suelta = f >= 0.62 ? Math.sin(Math.PI * paso(0.62, 1, f)) : 0;
      s.obj.rotation.y = 0.26 + 0.6 * k; sube.hilo = { k: k * (1 - 0.35 * suelta), dado: (n + (f < 0.62 ? jala : 1)) * k };
      return { manos: k > 0 ? [{ capas: [[JALA1, k * jala], [JALA0, k]] }, null] : undefined, gira: 0.12 * k * (1 - 2 * jala), baja: 0.22 * k * (1 - jala), saluda: 0 };
    }
    s.obj.rotation.y = 0.26 + 0.5 * k; const m = paso(1.6, 2.6, u) * (1 - paso(12.2, 13.2, u));
    return { cielo: 1.05 * k, gira: 0.16 * k + 0.1 * k * Math.sin(u * 0.7), ladea: 0.12 * k, manos: m > 0 ? [{ capas: [[ASOMBRO, m]] }, null] : undefined };
  }`], ['      sube.zanco = s / 4.2;', '      sube.zanco = s / 4.2; sube.s = s;']]),
      (t) => { const i = t.indexOf('    anima(t, mira, quieto, ojo) {'); if (i < 0) throw new Error('vida.js: anima'); const j = t.indexOf('\n    },', i); return `${t.slice(0, j)}\n      // El hilo que jala, cuando ya se sabe dónde quedó la mano.\n      { const q = sube.hilo; sube.hilo = null; if (q && q.k > 0.02 && yo.obj.visible) { yo.obj.updateMatrixWorld(true); HILO_T.pon(yo.huesos[11].getWorldPosition(new T.Vector3()), q.k, q.dado); } else HILO_T.pon(null, 0, HILO_T.dado); }${t.slice(j)}`; }],
  };
};
