// El regateo del sábado (544): en el mercado compran de verdad. Uno se acerca y pregunta, la abuela lo piensa y dice que no, él ofrece otra vez, se dan la
// mano y se lleva su canasta. Son tres tratos seguidos, y el tercero es de la osezna, que solo trae una moneda. Todo sale del tiempo: no se guarda nada.
import * as T from 'three';
import { arma, enCapa } from './enseres.js';
import { trato } from './forasteros.js';
import { TOMA as V } from './gestos.js';
import { FRUTO } from './huerto.js';
import { PISO } from './pueblo.js';
import { mezcla, Modelo, paso } from './util.js';

const { sin, cos, PI, floor, max, atan2, hypot } = Math;
const ciclo = (t, c) => t - floor(t / c) * c, enTiempo = (u, a, b, c, d) => paso(a, b, u) * (1 - paso(c, d, u)), entre = enTiempo;

/** Lo que dura un trato y a qué segundo pasa cada cosa. */
const C = 21, LLEGA = 2.7, CAMBIA = 16.95, REGRESA = [17.7, 20.6];
/** La abuela, detrás de sus canastos. */
const ELLA = [-34.2, 101.45];
/** Quién compra, dónde espera, hasta dónde se acerca y de qué lado queda (-1, a la izquierda de quien mira). */
const TRATOS = [
  { q: 'maestra', de: [-38.3, 99], mira: 0.75, a: [-36.8, 101.45], lado: -1, que: 'tomates' },
  { q: 'cartero', de: [-27.3, 103.1], mira: -0.75, a: [-31.6, 101.45], lado: 1, que: 'naranjas' },
  { q: 'osezna', de: [-39.6, 106.1], mira: 1.05, a: [-36.65, 101.7], lado: -1, que: 'guineos' },
];
const VUELTA = C * TRATOS.length;

/** La canasta de asa: el origen, donde se toma. En las medidas de la patita de quien la lleva. */
const canasta = (que) => () => {
  const m = new Modelo();
  m.tubo([[-9.4, -14, 0], [-8, -3, 0], [0, 1, 0], [8, -3, 0], [9.4, -14, 0]], 0.9, '#a26c38', { n: 7, tramos: 18 });
  m.torno([[0, -25], [7.4, -25], [9.6, -19], [10.4, -13.6], [11.2, -13], [10.6, -12], [9.4, -13], [0, -15]], (_x, y) => (floor(y * 0.62) % 2 ? '#d8a25e' : '#bb8443'), { n: 26 });
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, r = i ? 5.5 : 0, donde = { x: cos(a) * r, y: -11.6 + (i ? 0 : 1.8), z: sin(a) * r };
    if (que === 'tomates') m.en({ ...donde, s: 18 }, () => FRUTO.tomate(m)); else m.esfera(4, ['#ff8a2a', '#ffb13d'], { ...donde, sy: 0.93, n: 14 }).esfera(0.7, '#5a9a45', { x: donde.x, y: donde.y + 3.7, z: donde.z, n: 6 });
  }
  return enGrande(enCapa(arma(m)), 0.0355);
};
/** La mano de guineos de la osezna, por el tallo. */
const guineos = () => {
  const m = new Modelo();
  m.cil(1.3, 1.7, 5, '#7a8a35', { y: 0.6, n: 9 });
  for (const [x, z, g] of [[-3.4, 0, 0.42], [-1.1, 1.3, 0.15], [1.3, 1.3, -0.12], [3.5, 0, -0.4]]) m.en({ x: x * 0.4, z, rz: -g * 0.6 }, () => m.tubo([[0, -1, 0], [x * 0.5, -5, 2.4], [x * 0.75, -10, 3.4], [x * 0.7, -14.6, 2.2]], (t) => 0.7 + 1.55 * sin(PI * (0.1 + 0.82 * t)) ** 0.7, (_x, y) => (y < -13.6 ? '#6b5524' : '#ffd23f'), { n: 10, tramos: 16 }));
  return enGrande(enCapa(arma(m)), 0.0355);
};
const enGrande = (o, k) => { const g = new T.Group(); o.scale.setScalar(k); g.add(o); return g; };
const moneda = () => { const m = new Modelo(); m.en({ y: 3, z: 3, rx: PI / 2 }, () => m.cil(3.6, 3.6, 0.9, '#ffc93d', { n: 22 }).cil(2.6, 2.6, 1.2, '#f0a92a', { n: 22 })); return enCapa(arma(m)); };

/** @param {{ pieza: any, lleva: any, de: any, canastos: any, recoge: any }} con lo que presta guiones.js */
export function regateo({ pieza, lleva, de, canastos, recoge }) {
  /** Lo que lleva cada comprador de su trato: `w`, de 0 a C; fuera de él, espera. */
  const suyo = (t, i) => { const u = ciclo(t, VUELTA), w = u - i * C; return w < 0 ? w + VUELTA : w; };
  /** Va, trata y vuelve a su sitio con lo que compró. */
  const compra = (i) => {
    const { de: D, a: A, mira, lado } = TRATOS[i], nina = i === 2, dx = A[0] - D[0], dz = A[1] - D[1], largo = hypot(dx, dz), ida = atan2(dx, dz), vuelta = atan2(-dx, -dz), alli = -lado * 1.12, pasos = Math.round(largo * (nina ? 0.98 : 0.72)); // pasos enteros: sale y llega con los pies juntos
    return (t, s) => {
      const w = suyo(t, i), va = paso(0.1, LLEGA, w), ve = paso(REGRESA[0], REGRESA[1], w), k = va - ve, brio = 4 * (va * (1 - va) + ve * (1 - ve)), anda = Math.min(1, brio * 2);
      s.obj.position.set(D[0] + dx * k, PISO, D[1] + dz * k);
      const quieto = w > 10 ? mezcla(alli, mira, paso(0.5, 1, ve)) : mezcla(mira, alli, paso(0.5, 1, va));
      s.obj.rotation.y = mezcla(quieto, w > 10 ? vuelta : ida, w > 10 ? entre(w, REGRESA[0] - 0.3, REGRESA[0] + 0.6, REGRESA[1] - 0.8, REGRESA[1] + 0.2) : entre(w, 0, 0.7, LLEGA - 0.8, LLEGA + 0.2));
      const pide = entre(w, 3, 3.7, 5, 5.7), ofrece = entre(w, 9.2, 9.9, 11, 11.6), mano = nina ? 0 : entre(w, 11.7, 12.5, 13.6, 14.4), toma = entre(w, 16, 16.8, 17.2, 18.2), tiene = paso(17.1, 18.1, w) * (1 - paso(VUELTA - 1.6, VUELTA - 0.8, w)), luce = entre(w, 21.6, 22.4, 24.4, 25.2);
      const habla = 0.6 + 0.4 * sin(t * 2.6);
      return {
        propio: true, trata: w < C ? 1 : 0, anda, zanco: pasos * k,
        manos: [{ capas: [[V.reposa, 0.8 * (1 - mano)], [V.abre, (nina ? 0.5 : 0.9) * pide * habla], [V.abre, 0.7 * ofrece * habla], ...trato(mano, t).capas.slice(1), [V.vaso, tiene], [V.brindis, 0.5 * luce], [V.aprieta, toma]] }, { capas: [[V.reposa, 0.8], [V.abre, 0.8 * ofrece * habla * (nina ? 0 : 1)], [V.vaso, nina ? max(pide, ofrece) : 0]] }],
        baja: 0.25 * mano + 0.2 * ofrece * max(0, sin(t * 3.4)) + 0.2 * toma, gira: 0.4 * lado * entre(w, 3.4, 4, 4.8, 5.6) * (1 - mano), cielo: (nina ? 0.25 : 0.05) * entre(w, 2.6, 3.4, 16, 17) + 0.2 * luce, mece: 0.3 * sin(t * 1.2 + i * 2), brinca: nina && w > 22 && w < 23.8 ? ((w - 22) % 0.6) / 0.6 : 0,
      };
    };
  };
  /** Cuánto está el que compra: 0, si anda de mandado (el cartero, en la tele). Entonces ella no le habla al aire ni la canasta sale a buscarlo. (683) */
  const viene = (i) => de[TRATOS[i].q]?.trae ?? 1;
  /** Ella: escucha, lo piensa con la patita en la barbilla, dice que no, dice que sí, y saca la canasta de entre las suyas. */
  const vende = (t, s) => {
    const u = ciclo(t, VUELTA), i = floor(u / C), w = u - i * C, { lado } = TRATOS[i], nina = i === 2, aqui = viene(i), entre = (...q) => aqui * enTiempo(...q);
    const k = entre(w, 0.6, 2.4, 18.4, 20.2), saca = entre(w, 14.3, 15, 15.4, 16.1), piensa = entre(w, 5.4, 6.2, 8, 8.7), no = entre(w, 8.2, 8.5, 9.1, 9.5), si = entre(w, 10.7, 11, 11.8, 12.3), mano = nina ? 0 : entre(w, 11.7, 12.5, 13.6, 14.4), rie = nina ? entre(w, 11.4, 11.9, 13.4, 14.2) : 0, da = entre(w, 16, 16.8, 17.2, 18), adios = entre(w, 18.2, 18.9, 19.8, 20.6);
    s.obj.rotation.y = lado * mezcla(1.12, 0.12, saca) * k;
    return {
      propio: true,
      manos: [{ capas: [[V.reposa, 0.8 * (1 - mano)], ...trato(mano, t).capas.slice(1), [V.agarra, saca], [V.aprieta, da]] }, { capas: [[V.reposa, 0.8], [V.boca, piensa], [V.junta, 0.8 * rie], [V.abre, 0.5 * da]] }],
      saluda: adios, brazo: 1, baja: 0.6 * saca + 0.25 * mano + 0.22 * si * max(0, sin(t * 5)) + 0.25 * rie * (0.6 + 0.4 * sin(t * 9)) + (nina ? 0.3 : 0.15) * da,
      gira: 0.34 * no * sin((w - 8.2) * 9) + 0.12 * piensa * sin(t * 1.3), cielo: 0.22 * piensa, mece: 0.3 * sin(t * 1.1) * (1 - rie) + 0.4 * sin(t * 9) * rie,
    };
  };
  const cosa = (i) => pieza(`pasa ${TRATOS[i].que}`, i === 2 ? guineos : canasta(TRATOS[i].que));
  let tres = [];
  const a = new T.Vector3(), b = new T.Vector3();
  return {
    estan: {
      abuela: [...ELLA, 0, vende],
      ...Object.fromEntries(TRATOS.map(({ q, de: D, mira }, i) => [q, [...D, mira, compra(i)]])),
      osezno: [-29.4, 106.6, -1.7, recoge(1.6)], globero: [-44.0, 100.7, 0.55, (t) => ({ mece: 0.4 * sin(t * 1.6) }), { suyo: true }],
      panadera: [-23.4, 102.4, -0.55, (t) => ({ mece: 0.3 * sin(t), gira: -0.15 }), { suyo: true }],
    },
    aparta: { panadera: [-17.6, 101.6] }, // (658) en diciembre, delante de ella va el portal
    saca() { tres = TRATOS.map((_, i) => cosa(i)); return [pieza('canastos', canastos, -34.2, PISO, 104.1), ...tres]; },
    lleva: () => [lleva('osezna', 'moneda', 1, moneda, V.vaso)],
    // De la patita de ella a la de quien compra, sin soltarla un momento.
    remata(t) {
      const patita = (s, v) => { s.obj.updateMatrixWorld(true); return s.huesos[11].getWorldPosition(v); };
      tres.forEach((g, i) => {
        const w = suyo(t, i), k = paso(14.75, 15.25, w) * (1 - paso(VUELTA - 1.6, VUELTA - 0.8, w)) * viene(i), pasa = paso(CAMBIA - 0.3, CAMBIA + 0.3, w);
        g.children[0].visible = k > 0;
        g.children[0].scale.setScalar(0.0355 * (i === 2 ? 0.95 : 0.92) * max(0.001, k));
        if (k <= 0) { g.position.set(ELLA[0], PISO + 0.6, ELLA[1] + 0.8); return; }
        const ella = de.abuela, el = de[TRATOS[i].q];
        g.position.copy(pasa < 1 ? patita(ella, a) : patita(el, b));
        if (pasa > 0 && pasa < 1) g.position.lerp(patita(el, b), pasa);
        g.rotation.y = mezcla(ella.obj.rotation.y, el.obj.rotation.y, pasa);
      });
    },
  };
}
