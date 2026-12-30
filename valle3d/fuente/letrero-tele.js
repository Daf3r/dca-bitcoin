// (680) El letrero del prado, en la tele: lo que antes decían las tarjetas. Bajito, de la altura de un oso: arriba, dos tablas con la hora y el precio; abajo, una larga que
// se da la vuelta para decir lo demás. Lo que dice cada una lo manda la app (tv-letrero.js); cómo se ve en cada mapa, piel-letrero.js.
// Para que no se queden marcadas en una pantalla que pasa el día encendida, la hora y el precio cambian de lado cada hora y las letras se corren un poco cada diez minutos.
import * as T from 'three';
import { guarda } from './bancales.js';
import { brillo, halos } from './camino.js';
import { LAMPARAS, mate } from './materiales.js';
import { brazo, fija, gira, HONDO, poste, remate, TONO } from './piel-letrero.js';
import { hojasMate } from './pueblo.js';
import { altura } from './terreno.js';
import { Modelo, paso, semilla, tope } from './util.js';

const { cos, max, min, PI, round, sin } = Math, BRICOLAGE = 'Bricolage, "Bricolage reserva", sans-serif';
/** En metros: a cuánto queda cada poste del centro, y de cada tabla su centro, su ancho, su altura y lo que mide de alto. Las dos de arriba son iguales: se cambian el lado. */
const POSTE = 7.9, IZQUIERDA = [-3.88, 7.5, 3.2, 1.8], DERECHA = [3.88, 7.5, 3.2, 1.8], VUELTA = [0, 15.1, 1.27, 1.8];
/** Los claros del prado donde cabe: el de siempre, a la derecha de la plaza; el de la laguna, para cuando el primero está ocupado (la fogata, las Gemínidas); y el de
 * la semana del circo, un paso más allá del público. Cuál toca lo dice `montar.js: tele.claro`. */
export const CLAROS = { a: [-0.9, 128], b: [17, 130.5], c: [-2.4, 128] };
/** Sobre qué suelo va: el más bajo de sus postes; y si delante hay una lomita, más alto, que no le corte la letra de abajo. (816) */
const sueloDe = ([x, z]) => max(min(...[-1, 0, 1].map((s) => altura(x + s * POSTE, z))), ...[0.4, 1.2, 2].flatMap((d) => [-7, -4.6, -2.3, 0, 2.3, 4.6, 7].map((s) => altura(x + s, z + d) - 0.42)));
/** El perno del que cuelga la carta, al frente de su brazo, y el farolito que lo alumbra: a la izquierda. */
export const PERNO = [-POSTE - 1.12, 2.8, 0.36];
const FAROL = [-POSTE - 1.12, 4.1, 0.12];
/** El tamaño de la letra, en metros, y lo que se corre en cada décima parte de la hora. */
const TAM = 1.63, CORRE = [[-0.17, -0.05], [0.06, 0.07], [0.17, -0.07], [-0.11, 0.05], [0.12, 0.02], [-0.04, -0.08]];
/** Lo que tarda la tabla en darse la vuelta, una letra en irse y en llegar, y el letrero en brotar del prado. */
const GIRA = 1.6, SE_VA = 0.3, LLEGA = 0.45, BROTA = 1.1, HUNDIDO = -6.4;
/** (816) Al agrandarse se acerca a la cámara: así crece hacia abajo y no les tapa las patas a los de atrás. */
const VIENE = 9;
/** Y el de la laguna, hacia ella: que no se meta en el prado de los hermanos. */
const CORRIDO = { a: 0, b: 9, c: 0 };

/** Las letras de una cara. Cada parte, [texto, tamaño, peso, color] o 'moneda'; van en fila, centradas, y si no caben, más chicas. */
function letras(w, h, px = 120) {
  const c = Object.assign(document.createElement('canvas'), { width: round(w * px), height: round(h * px) }), k = c.getContext('2d'), mapa = new T.CanvasTexture(c);
  mapa.colorSpace = T.SRGBColorSpace;
  mapa.anisotropy = 8;
  const malla = new T.Mesh(new T.PlaneGeometry(w, h), mate({ map: mapa, vertexColors: false, transparent: true, depthWrite: false }, { brillo: 'outgoingLight = mix(outgoingLight, diffuseColor.rgb*vec3(1., .95, .85), .45 + .5*uNoche);' }));
  malla.renderOrder = 3;
  let puesto = null, pide = null, k1 = 1;
  function escribe(partes) {
    k.clearRect(0, 0, c.width, c.height);
    const aire = 0.3 * px, tam = (q) => (q === 'moneda' ? TAM * 0.81 : q[1]) * px, pon = (q, f) => { if (q === 'moneda') return tam(q) * f; k.font = `${q[2]} ${tam(q) * f}px ${BRICOLAGE}`; return k.measureText(q[0]).width; };
    const mide = (f) => partes.reduce((s, q, i) => s + pon(q, f) + (i ? aire * f : 0), 0), f = min(1, (c.width * 0.93) / mide(1)), pie = c.height / 2 + 0.355 * max(...partes.filter((q) => q !== 'moneda').map(tam)) * f;
    let x = (c.width - mide(f)) / 2;
    for (const q of partes) {
      const an = pon(q, f);
      if (q === 'moneda') {
        const r = an / 2, y = c.height / 2;
        for (const [R, tono] of [[r, '#a86c1c'], [r * 0.93, '#f5bb4b'], [r * 0.76, '#e09a2b']]) { k.fillStyle = tono; k.beginPath(); k.arc(x + r, y, R, 0, 7); k.fill(); }
        k.fillStyle = '#fff4d6';
        k.font = `760 ${r * 1.22}px ${BRICOLAGE}`;
        k.fillText('B', x + r - k.measureText('B').width / 2, y + r * 0.43);
        for (const s of [-0.14, 0.16]) for (const v of [-0.62, 0.42]) k.fillRect(x + r + s * r - r * 0.05, y + v * r, r * 0.11, r * 0.22);
      } else { k.fillStyle = q[3]; k.fillText(q[0], x, pie); }
      x += an + aire * f;
    }
    mapa.needsUpdate = true;
    puesto = partes;
    return f;
  }
  return {
    malla, escribe,
    /** Otra vez lo mismo: la letra de verdad acaba de bajar. */
    repite() { if (puesto) escribe(puesto); },
    get dice() { return puesto?.map((q) => q[0]).join(' ') ?? ''; },
    /** ¿Ya se lee, sin cambiar? */
    get quieta() { return !pide && k1 === 1; },
    /** Se va, cambia y vuelve. `corre`: dónde queda esta vez. */
    pasa(partes, corre) { pide = { partes, corre }; },
    mueve(dt, deUna) {
      if (!pide && k1 === 1) return;
      k1 = pide ? max(0, k1 - (deUna || !puesto ? 9 : dt / SE_VA)) : min(1, k1 + (deUna ? 9 : dt / LLEGA));
      if (pide && !k1) { escribe(pide.partes); if (pide.corre) malla.position.set(...pide.corre); pide = null; }
      malla.material.opacity = k1 * k1 * (3 - 2 * k1);
    },
  };
}
/** El farolito que cuelga sobre la carta: el vidrio aparte, que se enciende con los del pueblo. */
function farolito() {
  const m = new Modelo(), v = new Modelo(), [x, y, z] = FAROL, F = TONO.farol, c = y - 0.56;
  m.cil(0.05, 0.05, 1.3, F, { x: x + 0.52, y, z, rz: PI / 2, n: 8 }).cil(0.04, 0.04, 0.72, F, { x: x + 0.78, y: y - 0.3, z, rz: -0.85, n: 6 }).cil(0.025, 0.025, 0.16, F, { x, y: y - 0.08, z, n: 6 });
  m.cil(0.36, 0.05, 0.24, F, { x, y: c + 0.36, z, n: 6 }).cil(0.31, 0.26, 0.09, F, { x, y: c - 0.34, z, n: 6 });
  for (let i = 0; i < 6; i++) m.cil(0.022, 0.022, 0.6, F, { x: x + 0.265 * cos((i * PI) / 3), y: c, z: z + 0.265 * sin((i * PI) / 3), n: 4 });
  v.cil(0.245, 0.215, 0.58, '#ffe2a0', { x, y: c, z, n: 10 });
  const marco = new T.Mesh(m.geometria(), mate()), G = new T.Group();
  marco.castShadow = true;
  G.add(marco, new T.Mesh(v.geometria(), brillo({ vertexColors: true, fuerza: 1.25 })), halos([[x, c, z + 0.1, 4.4]], '#ffb04a', 0.7));
  return G;
}
/** Las matas de pasto y las florecitas que le crecieron al pie. */
function alPie(x0, z0, y0) {
  const m = new Modelo(), az = semilla(41);
  for (let i = 0; i < 34; i++) {
    const enPoste = i < 14, x = enPoste ? (i % 2 ? 1 : -1) * (POSTE + (az() - 0.5) * 1.5) : (az() - 0.5) * 2 * (POSTE - 0.6), z = enPoste ? 0.45 + az() * 0.55 : 1.05 + az() * 0.6, y = altura(x0 + x, z0 + z) - y0 - 0.03, alto = (enPoste ? 0.62 : 0.4) * (0.75 + az() * 0.5);
    // Cada brizna, tres caras: desde la tele son unos cuantos puntos.
    for (let j = 0; j < 5; j++) { const l = alto * (0.7 + az() * 0.5), g = (j - 2) * -0.22; m.cil(0.062, 0.004, l, TONO.pasto[(i + j) % 3], { x: x + (j - 2) * 0.07 - Math.sin(g) * l * 0.5, y: y + l * 0.48, z: z + (az() - 0.5) * 0.12, rz: g, rx: 0.12, sz: 0.45, n: 3, abierto: true }); }
    if (i % 6 === 1) { m.cil(0.02, 0.02, alto * 1.1, '#4f9447', { x: x + 0.1, y: y + alto * 0.5, z, n: 5 }); m.esfera(0.12, TONO.flor, { x: x + 0.1, y: y + alto * 1.1, z, sy: 0.55, n: 8 }).esfera(0.05, '#ffe9a8', { x: x + 0.1, y: y + alto * 1.1 + 0.06, z: z + 0.03, n: 6 }); }
  }
  const g = new T.Mesh(m.geometria(), hojasMate({ seco: 0.2 }));
  g.receiveShadow = true;
  return g;
}
/** Lo que lleva girado en el instante `k`: toma impulso, da media vuelta y se asienta. */
const vuelta = (k) => (k < 0.12 ? -0.06 * sin((k / 0.12) * PI) : paso(0.12, 0.8, k) - 0.045 * sin(tope((k - 0.8) / 0.2) * PI * 2) * (1 - tope((k - 0.8) / 0.2)));

export function letreroTele() {
  const G = new T.Group(), madera = mate({}, { brillo: 'outgoingLight += diffuseColor.rgb*vec3(1., .66, .36)*uFaroles*.4;' }), m = new Modelo(), tabla = new Modelo(), [gx, gy, gz] = PERNO;
  for (const s of [-1, 1]) { poste(m, s * POSTE); m.bloque(0.48, 1.6, 0.48, TONO.pata, { x: s * POSTE, y: -0.75, r: 0.06 }); } // (816) la pata que va enterrada: en cuesta, asoma un poco de un lado
  remate(m, POSTE);
  for (const q of [IZQUIERDA, DERECHA]) fija(m, q);
  // El eje de la que gira; y el brazo de la carta, con su perno: grueso, que desde el sillón se vea de qué cuelga.
  for (const s of [-1, 1]) m.cil(0.07, 0.07, 0.4, TONO.fierro, { x: s * (POSTE - 0.35), y: VUELTA[2], rz: PI / 2, n: 8 });
  brazo(m, gx - 0.42, -POSTE - 0.2, gy);
  m.cil(0.055, 0.055, 0.34, TONO.oro, { x: gx, y: gy - 0.055, z: gz - 0.05, rx: PI / 2, n: 8 }).esfera(0.115, TONO.oro, { x: gx, y: gy - 0.04, z: gz + 0.13, n: 10 });
  gira(tabla, VUELTA[1], VUELTA[3]);
  const marco = new T.Mesh(m.geometria(), madera), giro = new T.Group(), tm = new T.Mesh(tabla.geometria(), madera), caras = [0, 1].map(() => letras(VUELTA[1] - 0.8, VUELTA[3] - 0.1)), hora = letras(IZQUIERDA[1] - 0.3, IZQUIERDA[3] - 0.1), precio = letras(IZQUIERDA[1] - 0.3, IZQUIERDA[3] - 0.1);
  giro.position.set(VUELTA[0], VUELTA[2], 0);
  giro.add(tm, caras[0].malla, caras[1].malla);
  caras[0].malla.position.z = HONDO.gira;
  caras[1].malla.position.z = -HONDO.gira;
  caras[1].malla.rotation.x = PI; // da la vuelta sobre su eje largo: por detrás va de cabeza y al girar queda derecha
  for (const o of [marco, tm]) o.castShadow = o.receiveShadow = true;
  G.add(marco, giro, hora.malla, precio.malla, farolito());
  G.visible = false;
  // La letra se pide aparte: si llega después, se vuelve a escribir.
  document.fonts?.load?.('720 40px Bricolage').then(() => { for (const q of [hora, precio, ...caras]) q.repite(); }, () => { /* se queda la de reserva */ });

  const luz = LAMPARAS[14];
  let cara = 0, viro = -1, sigue = null, corrida = 0, corre = 0, brote = 0, quiere = 0, en = null, pie = null, claro = '', mudanza = '', muda = false, fijo = '', hondo = 0, guardado = false, lejos = false, talla = 1;
  /** Lo planta en un claro: el pasto le crece al pie, según el suelo que haya. */
  function planta(k) {
    const [x, z] = CLAROS[k], y = sueloDe(CLAROS[k]);
    claro = k;
    en = [x, y, z];
    if (pie) { G.remove(pie); pie.geometry.dispose(); pie.material.dispose(); }
    G.add((pie = alPie(x, z, y)));
  }
  const color = ([x, n]) => [x, TAM * (n ? 1 : 0.84), n ? 720 : 540, n ? TONO.cifra : TONO.palabra];
  /** Lo escribe en esa cara, un poco corrido. */
  function pon(i, partes, k = corrida) {
    const [x, y] = CORRE[(corre = k)], q = caras[i].malla.position;
    caras[i].escribe(partes.map(color));
    q.x = x * 1.4;
    q.y = y * (i ? -1 : 1) * 0.6;
  }
  function voltea(partes) {
    pon(1 - cara, partes);
    cara = 1 - cara;
    viro = 0;
  }
  return {
    grupo: G,
    /** Si se ve, dónde está plantado y cuánto le falta para salir del todo. */
    get en() { return quiere && brote > 0.99 ? { claro, x: en[0], y: en[1], z: en[2] } : null; },
    /** ¿Se lee en él? También mientras pasa de un claro a otro. */
    get puesto() { return Boolean(quiere && (brote > 0.99 || muda)); },
    /** ¿Asoma del prado? También mientras brota o se hunde. */
    get asoma() { return Boolean(quiere || brote); },
    /** (816) ¿Está de pie, aunque sea a medias? Mientras la cámara pasea se hunde, salvo si el cartero va a colgarle su carta: entonces es una pared más. */
    get dePie() { return Boolean(quiere && brote * (1 - hondo) > 0.05); },
    /** ¿Nada se mueve ni cambia en él? */
    get quieto() { return viro < 0 && !mudanza && brote === quiere && hora.quieta && precio.quieta; },
    /** Cuánto se corrió lo que dice la tabla: para que otro letrero lo escriba justo ahí (687). */
    get corre() { return corre; },
    /** Todo lo que se lee en él ahora, y cuánto se corrió: lo miran las pruebas. */
    get dicho() { return [fijo, caras[cara].dice, corre].join(' | '); },
    /** ¿La tabla se está dando la vuelta? */
    get gira() { return viro >= 0; },
    /** De qué a qué esquina, en el mundo: para saber qué hay debajo. */
    caja: (k = '') => { const [x0, z] = k ? CLAROS[k] : en ? [en[0], en[2]] : [], y = k ? sueloDe(CLAROS[k]) : en?.[1], x = x0 + CORRIDO[k || claro] * (talla - 1); return x0 === undefined ? null : [new T.Vector3(x - (POSTE + 1.7) * talla, y, z + VIENE * (talla - 1)), new T.Vector3(x + (POSTE + 0.5) * talla, y + 4.75 * talla, z + VIENE * (talla - 1))]; },
    /** (816) En una ventana angosta va más grande, para que se lea: 1 es su tamaño. */
    get talla() { return talla; }, set talla(k) { talla = k; G.scale.setScalar(k); },
    /** La hora con su sufijo y el precio. `minuto`, el del día: de él sale de qué lado va cada uno y cuánto se corren. */
    fijo(h, sufijo, usd, minuto) {
      corrida = Math.floor(minuto / 10) % CORRE.length;
      const alla = Math.floor(minuto / 60) % 2, [x, y] = CORRE[corrida], sitio = (q) => [q[0] + x, q[2] + y, HONDO.fija], firma = [h, sufijo, usd, corrida, alla].join();
      if (firma === fijo) return;
      fijo = firma;
      hora.pasa([[h, TAM, 720, TONO.cifra], [sufijo, TAM * 0.7, 560, TONO.cifra]], sitio(alla ? DERECHA : IZQUIERDA));
      precio.pasa(['moneda', [usd, TAM, 720, TONO.cifra]], sitio(alla ? IZQUIERDA : DERECHA));
    },
    /** Lo que se turna: cada parte, [texto, si es la cifra]. La tabla da la vuelta; con `deUna`, o si aún no se ve, se cambia en el sitio. `k`: cuánto se corre, si no es lo de ahora. */
    dice(partes, deUna = false, k = corrida) {
      if (deUna || !brote) { sigue = null; pon(cara, partes, k); } else if (viro >= 0) sigue = partes; else voltea(partes);
    },
    /** Lo saca del prado en ese claro, o lo guarda (sin nada). Si estaba en otro, se guarda y brota donde toca. */
    ve(k, deUna = false) {
      quiere = k ? 1 : 0;
      if (k && k !== claro && (deUna || !brote)) planta(k);
      mudanza = k && k !== claro ? k : '';
      muda = Boolean(k) && (muda || Boolean(mudanza && brote > 0.99));
      if (deUna) brote = quiere;
      if (deUna && !k) guarda.value.set(0, 0);
    },
    /** (802) Se hunde en el prado mientras el valle está en otro día, y después vuelve a salir. Para lo demás sigue plantado: lo que se lee en él no se va a otro lado. */
    guarda(si) { guardado = si; },
    /** (816) Y mientras la cámara pasea: pasaría pegada a él. Al volver ya está puesto; ahí es donde se muda de claro, sin que se vea. */
    pasea(si) { lejos = si; },
    mueve(dt, deUna) {
      hondo = deUna ? Number(guardado || lejos) : tope(hondo + ((guardado || lejos ? 1 : -1) * dt) / BROTA, 0, 1);
      const meta = mudanza ? 0 : quiere;
      if (brote !== meta) brote = deUna ? meta : tope(brote + (Math.sign(meta - brote) * dt) / BROTA, 0, 1);
      if (!brote && mudanza) { planta(mudanza); mudanza = ''; }
      if (brote === 1 && !mudanza) muda = false;
      const antes = G.visible;
      G.visible = brote > 0.001 && hondo < 0.999;
      if (!G.visible) { guarda.value.set(0, 0); if (antes) luz.set(0, -99, 0, 1); return antes; }
      // Brota con un poco de más y se asienta; al irse, se hunde.
      const k = brote * brote * (3 - 2 * brote) * (1 - hondo * hondo * (3 - 2 * hondo)), baja = paso(0, 0.5, brote) * (1 - paso(0.6, 1, hondo));
      guarda.value.set(baja, claro === 'b' ? baja : 0); // (792) las flores de su tramo le hacen sitio antes de que asome
      const x = en[0] + CORRIDO[claro] * (talla - 1);
      G.position.set(x, en[1] + HUNDIDO * (1 - k) + (meta ? 0.35 * sin(PI * tope((brote - 0.6) / 0.4)) * (1 - brote) * 2.2 : 0), en[2] + VIENE * (talla - 1));
      luz.set(x + (FAROL[0] + 0.5) * talla, en[1] + 3.3 * talla, en[2] + 3.2, max(0.01, 16 * k)); // un poco adelante y hacia el centro: que alumbre la cara del cartero, las tablas y el pasto
      hora.mueve(dt, deUna);
      precio.mueve(dt, deUna);
      caras[cara].mueve(dt, deUna);
      if (viro >= 0) {
        viro = deUna ? 1 : min(1, viro + dt / GIRA);
        giro.rotation.x = (cara ? 0 : PI) + vuelta(viro) * PI;
        if (viro === 1) { viro = -1; giro.rotation.x = cara ? PI : 0; if (sigue) { voltea(sigue); sigue = null; } }
      }
      return !antes;
    },
  };
}
