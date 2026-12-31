// Lo que cambia con los meses fuera de la plaza: la milpa al pie de la montaña, que se siembra en mayo, jilotea en julio, se dobla en agosto,
// se tapisca en noviembre y queda en rastrojo; los azacuanes que cruzan en octubre y en abril; y el pez que salta en la laguna. Cuándo toca
// cada cosa lo dice la app (`cielo.js: milpa, faenaDelDia, azacuanes`); aquí, cómo se ve.
import * as T from 'three';
import { hoja } from './animales.js';
import { CAMISA, enPie, gala, luzDelEspantajo, MANGAS } from './espantajo.js';
import { TOMA as POSE } from './gestos.js';
import { BORDE } from './maqueta-corte.js';
import { U, mate } from './materiales.js';
import { aqui, FAENA, MILPA } from './milpa-plano.js';
import { apero, CABE_LA_CARPA, cosecha, deOtraCosa, maiz, MATAS, SURCOS, tierra } from './milpa.js';
import { oso } from './osos.js';
import { AGUA, altura } from './terreno.js';
import { Modelo, paso, semilla } from './util.js';
import { sombras } from './vida.js';

export { enMilpa, MILPA } from './milpa-plano.js';

/** El espantapájaros: camisa vieja, sombrero de palma y un zanate que no le tiene miedo. */
function espanta() {
  const m = new Modelo(), paja = (o, n = 7) => m.en(o, () => { for (let i = 0; i < n; i++) m.tubo([[0, 0, 0], [Math.cos(i * 0.9) * 0.05, 0.12, Math.sin(i * 0.9) * 0.05], [Math.cos(i * 0.9) * 0.12, 0.26, Math.sin(i * 0.9) * 0.12]], 0.022, i % 2 ? '#e8c56a' : '#d3a848', { n: 5, tramos: 4 }); });
  m.cil(0.09, 0.075, 2.5, '#8a5a34', { y: 1.1, n: 9 }).cil(0.06, 0.06, 2.5, '#9b6840', { y: 1.82, rz: Math.PI / 2, n: 9 });
  // La camisa: cuerpo que se ensancha y dos mangas sobre el palo.
  m.torno([[0, 0.78], [0.16, 0.76], [0.3, 0.68], [0.33, 0.4], [0.4, -0.08], [0.43, -0.12], [0.38, -0.1], [0, 0]], CAMISA, { y: 1.28, sz: 0.72, n: 22 });
  for (const l of [-1, 1]) {
    m.torno([[0, 0], [0.16, 0], [0.17, 0.2], [0.21, 0.74], [0.18, 0.75], [0, 0.6]], MANGAS[+(l > 0)], { x: l * 0.22, y: 1.83, rz: -l * 1.57, n: 14 });
    paja({ x: l * 0.93, y: 1.82, rz: -l * 1.57 });
  }
  paja({ y: 1.24, rx: Math.PI, s: 1.3 }, 11);
  m.bloque(0.22, 0.24, 0.03, '#f2c14e', { x: 0.13, y: 1.62, z: 0.265, rz: 0.12, r: 0.02 });
  for (const y of [1.88, 1.7, 1.52]) m.esfera(0.028, '#fff3d6', { x: -0.05, y, z: 0.245 + (1.88 - y) * 0.09, n: 8 });
  gala(m);
  // La cabeza de costal, con botones por ojos y la sonrisa cosida.
  m.esfera(0.31, ['#d9bb84', '#edd6a6'], { y: 2.34, sy: 1.06, sz: 0.94, n: 20 }).torno([[0.17, -0.05], [0.2, 0], [0.17, 0.05]], '#8a5a2c', { y: 2.06, n: 14 });
  for (const l of [-1, 1]) m.esfera(0.05, '#3a2a28', { x: l * 0.115, y: 2.38, z: 0.262, sz: 0.5, n: 10 });
  m.tubo([[-0.13, 2.25, 0.265], [0, 2.2, 0.292], [0.13, 2.25, 0.265]], 0.014, '#7a4030', { n: 5, tramos: 8 });
  m.torno([[0, 0.34], [0.12, 0.33], [0.2, 0.22], [0.235, 0.02], [0.5, -0.05], [0.53, -0.03], [0.5, -0.02], [0.24, 0.05], [0, 0.36]], ['#d3a548', '#f0cf7c'], { y: 2.56, rz: 0.08, n: 26 }).torno([[0.232, 0.03], [0.25, 0.06], [0.225, 0.13]], '#2f7f86', { y: 2.56, rz: 0.08, n: 22 });
  return m.geometria();
}

/** El ave: alas abiertas, un poco en alto. La bandada la mueve con instancias; el aleteo es su alto. */
function azacuan() {
  const m = new Modelo();
  m.esfera(1, ['#4a3a34', '#6e564a'], { sx: 0.16, sy: 0.13, sz: 0.52, n: 10 }).esfera(0.13, '#5b463c', { z: 0.52, n: 8 });
  hoja(m, 0.6, [[0, 0.09], [0.6, 0.18], [1, 0.2]], 0.02, '#54423a', { z: -0.42, rx: -1.57, lleno: 0.1, n: 5 });
  for (const l of [-1, 1]) hoja(m, 1.45, [[0, 0.2], [0.35, 0.27], [0.7, 0.2], [1, 0.05]], 0.02, ['#5b463c', '#3c2f2b'], { x: l * 0.08, y: 0.02, z: 0.06, rz: -l * 1.12, ry: l * 0.12, lleno: 0.1, n: 7 });
  return m.geometria();
}
/** El pez de la laguna: plateado, con su cola. */
function pez() {
  const m = new Modelo();
  m.torno([[0, -0.52], [0.1, -0.36], [0.19, 0], [0.15, 0.3], [0, 0.5]], ['#4fa3b8', '#c9eef0'], { sz: 0.6, n: 14 });
  for (const l of [-1, 1]) hoja(m, 0.34, [[0, 0.04], [0.6, 0.11], [1, 0.03]], 0.02, '#3c8ca6', { y: -0.46, rz: Math.PI + l * 0.5, lleno: 0.1, n: 5 });
  hoja(m, 0.24, [[0, 0.13], [1, 0.03]], 0.02, '#3c8ca6', { x: 0.13, y: 0.02, rz: -0.9, lleno: 0.1, n: 4 });
  for (const l of [-1, 1]) m.esfera(0.028, '#22323f', { x: 0.06, y: 0.32, z: l * 0.075, n: 6 });
  return m.geometria();
}

/** El chuzo para sembrar: un palo largo con punta; se cuelga de la mano. */
const CLAVA = { en: [30, 41, 22], dedos: [-0.2, 0.15, 1], palma: [-1, 0, 0.1], polo: [42, 24, -4] };
const chuzo = () => { const m = new Modelo(); m.cil(1.7, 1.5, 62, ['#8a5a34', '#b07c4a'], { y: 0, n: 9 }).cil(0.2, 1.7, 9, '#5d6a72', { y: -35, n: 9 }); const o = new T.Mesh(m.geometria(), mate()); o.castShadow = true; return o; };
const N = 27, SALTO = 1.5, CADA = 46, AGUAS = [[33.6, 96.9], [35.4, 98.6], [32.4, 98.9], [33.4, 94.4]];
export function temporada(alQuitar) {
  const G = new T.Group(), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), W = new T.Vector3(), campo = new T.Group(), sombra = sombras(2);
  let ultimoBrote = 0, etapa = '', faena = '', peon = null, cosas = null, pasan = false, bandada = null, toque = -99, brinco = NaN, salto = AGUAS[0], suelo = null, matas = null, mono = null;
  G.add(campo);
  const pinta = (g, capa = 0) => { const o = new T.Mesh(g, mate({ side: T.DoubleSide })); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (capa) o.layers.set(capa); return o; };
  // El pez y sus dos anillos en el agua.
  const p = pinta(pez(), 1), aro = () => { const o = new T.Mesh(new T.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#eafcff', transparent: true, depthWrite: false })); o.layers.set(1); o.visible = false; return o; }, aros = [aro(), aro()];
  p.visible = false;
  G.add(p, ...aros);

  function siembra(cual, brote) {
    if (cual === etapa && (cual !== 'siembra' || brote === ultimoBrote)) return;
    ultimoBrote = brote;
    for (const o of [suelo, matas]) if (o) { alQuitar?.(o); o.removeFromParent(); o.dispose?.(); o.geometry.dispose(); o.material.dispose(); }
    etapa = cual;
    suelo = matas = null;
    if (!cual) { if (mono) mono.visible = false; return; }
    campo.add(suelo = pinta(tierra(cual)));
    if (cual !== 'rastrojo') {
      const az = semilla(41), l = [], { al } = MILPA;
      for (let s = 0; s < SURCOS; s++) for (let i = 0; i < MATAS; i++) {
        const u = (i - (MATAS - 1) / 2) * 0.94 + (az() - 0.5) * 0.16, v = (s + 0.5 - SURCOS / 2) * (al / SURCOS) + (az() - 0.5) * 0.1, k = 0.88 + az() * 0.24, g = az() * 6.28, falta = az();
        if (Math.hypot(u - 0.4, v + 0.6) < 0.75 || (cual === 'tapisca' && falta < 0.3)) continue;
        const [x, z] = aqui(u, v);
        if (deOtraCosa) { const q = deOtraCosa(u, v, { falta, giro: g, k, brote, etapa: cual }); if (q) l.push([x, q[0], z, q[1], q[2]]); continue; }
        // Doblada, la caña cae siempre hacia el mismo lado, más o menos.
        l.push([x, altura(x, z) + 0.16, z, k * (cual === 'siembra' ? 0.45 + 0.75 * brote : 1), cual === 'doblada' || cual === 'tapisca' ? (g / 6.28 - 0.5) * 1.5 : g]);
      }
      matas = new T.InstancedMesh(maiz(cual), mate({ side: T.DoubleSide }), l.length);
      l.forEach(([x, y, z, k, g], i) => matas.setMatrixAt(i, M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, g, 0)), W.set(k, k, k))));
      matas.castShadow = matas.receiveShadow = true;
      matas.frustumCulled = false;
      campo.add(matas);
      mono ??= (() => { const o = pinta(espanta()), [x, z] = FAENA.espanta; o.position.set(x, altura(x, z), z); o.rotation.y = 0.05; o.scale.setScalar(1.24); const luz = luzDelEspantajo(); if (luz) o.add(luz); campo.add(o); return o; })();
    }
    if (mono) mono.visible = cual !== 'rastrojo';
  }
  return {
    grupo: G,
    /** @param {{ milpa?: string, brote?: number, faena?: string, azacuanes?: '' | 'sur' | 'norte' }} d @param {boolean} [circo] si está la carpa, que se para en una punta de la parcela */
    pon(d = {}, circo = false) {
      siembra(d.milpa ?? '', d.brote ?? 1);
      campo.visible = CABE_LA_CARPA || !circo;
      enPie(Boolean(mono?.visible) && campo.visible);
      faena = d.faena ?? '';
      if (faena && !peon) {
        peon = oso('pescador', { alto: 3.55, fase: 2.2 });
        peon.guarda(true);
        cosas = { siembra: apero?.() ?? chuzo(), otras: cosecha() };
        peon.da(1, cosas.siembra, CLAVA);
        const [x, z] = FAENA.canasto;
        cosas.otras.position.set(x, altura(x, z), z);
        G.add(peon.obj, sombra, cosas.otras);
      }
      if (peon) {
        const [x, z] = FAENA.peon;
        peon.obj.visible = sombra.visible = Boolean(faena);
        peon.obj.position.set(x, altura(x, z), z);
        peon.obj.rotation.y = 0.75;
        cosas.siembra.visible = faena === 'siembra';
        cosas.otras.visible = Boolean(faena) && faena !== 'siembra';
        sombra.setMatrixAt(0, M.makeScale(3, 1, 2.2).setPosition(x, altura(x, z) + 0.03, z));
        sombra.setMatrixAt(1, M.makeScale(0, 0, 0));
        sombra.instanceMatrix.needsUpdate = true;
      }
      pasan = d.azacuanes ?? '';
      if (pasan && !bandada) {
        bandada = new T.InstancedMesh(azacuan(), mate({ side: T.DoubleSide }), N);
        bandada.frustumCulled = false;
        bandada.layers.set(1);
        G.add(bandada);
      }
      if (bandada) bandada.visible = Boolean(pasan);
    },
    /** Lo que ocupa quien trabaja la milpa: el muelle queda solo mientras tanto. */
    get enFaena() { return Boolean(faena); },
    salta(t) { toque = t; },
    /** @param {(sitios: number[][]) => number} [lejos] en cuál de esos sitios del agua no hay patos (patos.js) @param {boolean} [mesa] con la maqueta puesta */
    mueve(t, lejos, mesa = false) {
      if (peon?.obj.visible) {
        // Sembrando, clava el chuzo y espera a que caiga el grano; en la dobla y la tapisca, mira lo que falta y se da un respiro.
        const c = t % 3.4, hinca = paso(0.2, 0.9, c) * (1 - paso(1.2, 1.9, c)), r = t % 9, frente = paso(5, 5.8, r) * (1 - paso(7.4, 8.2, r));
        if (faena === 'siembra') peon.anima(t, { manos: [null, { ...CLAVA, en: [CLAVA.en[0], CLAVA.en[1] - 9 * hinca, CLAVA.en[2]] }], baja: 0.16 * hinca, mece: 0.3 * Math.sin(t * 0.9) });
        else peon.anima(t, { manos: [POSE.abre, [POSE.abre, POSE.frente ?? POSE.abre, frente]], mece: 0.5 * Math.sin(t * 1.1), cielo: 0.25 * frente });
      }
      if (bandada?.visible) {
        // Van despacio, casi sin aletear, en una fila larga que se abre y se cierra. En octubre, hacia el sur; en abril, de vuelta.
        const de = pasan === 'norte' ? -1 : 1, u = (t / 95) % 1, cx = de * (-150 + u * 300), sube = mesa ? 30 : 0;
        for (let i = 0; i < N; i++) {
          const f = Math.ceil(i / 2), l = i % 2 ? 1 : -1, x = cx - de * (f * 3.9 + 1.3 * Math.sin(i * 7.3)), y = 43 + sube + Math.sin(t * 0.21 + i * 0.7) * 1.6 + Math.cos(i * 3.1) * 2.4 - f * 0.25, z = -34 + l * f * 2.7 + Math.sin(i * 5.7) * 2;
          const bate = Math.max(0, Math.sin(t * 0.33 + i * 0.9) - 0.72) * 3.5, ala = 1 + bate * 1.3 * Math.sin(t * 7 + i);
          // (649) En la maqueta pasan por encima de la cumbre y solo sobre el valle: cada una crece al entrar y se encoge al salir. Sobre la mesa parecían rayones.
          const k = 2.3 * (mesa ? paso(BORDE.x0, BORDE.x0 + 16, x) * (1 - paso(BORDE.x1 - 16, BORDE.x1, x)) : 1);
          M.compose(V.set(x, y, z), Q.setFromEuler(E.set(0, de * (Math.PI / 2 + 0.06 * Math.sin(t * 0.3 + i)), 0.1 * Math.sin(t * 0.4 + i * 1.7))), W.set(k, k * ala, k));
          bandada.setMatrixAt(i, M);
        }
        bandada.instanceMatrix.needsUpdate = true;
      }
      // El pez: solo de vez en cuando, o cuando tocan el agua.
      const n = Math.floor(t / CADA), solo = t - n * CADA - 21, s = t - toque < SALTO + 1.2 && t >= toque ? t - toque : solo, cual = toque > -9 && s === t - toque ? toque : n + 0.5, q = s / SALTO;
      // (613) Salta en el sitio que les quede más lejos a los patos, y ahí se queda hasta acabar.
      if (cual !== brinco && q > 0) { brinco = cual; salto = AGUAS[lejos ? lejos(AGUAS) : Math.floor(cual) % AGUAS.length]; }
      const [ax, az] = salto;
      p.visible = q > 0 && q < 1;
      if (p.visible) {
        const alto = 2.1 * (4 * q * (1 - q)) - 0.3;
        p.position.set(ax + (q - 0.5) * 2.1, AGUA + alto, az + (q - 0.5) * 0.5);
        p.rotation.set(0, 0.2, -Math.PI / 2 + Math.atan(1 - 2 * q) * 1.9 + 0.12 * Math.sin(t * 22));
      }
      aros.forEach((o, i) => {
        const e = (s - (i ? SALTO * 0.93 : 0.05)) / 1.15;
        o.visible = e > 0 && e < 1;
        if (!o.visible) return;
        o.position.set(ax + (i ? 0.95 : -0.95), AGUA + 0.05, az + (i ? 0.22 : -0.22));
        o.scale.setScalar(0.25 + 1.5 * paso(0, 1, e));
        o.material.opacity = 0.75 * (1 - e) * (1 - 0.45 * U.uNoche.value);
      });
    },
  };
}
