// (631) Muchas piezas pequeñas, un solo dibujo. Los vagones del tren, las uvas del 31 o la vajilla de la cena comparten material, pero cada una era un
// dibujo en la luz, otro en la sombra y a veces otro en el espejo del agua: el 31 por la noche eran más de sesenta. Aquí se juntan en una sola forma en
// la que cada pieza es un hueso. Quien las mueve no se entera: siguen en su sitio de la escena, en la mano de quien las lleve, y de ahí se lee dónde
// están en cada cuadro. Se ve igual que por separado.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { sombraLigera } from './util.js';

/** Lo que tiene más triángulos que esto va aparte: suele estar quieto, y lo quieto tiene su sombra guardada (sombras.js). */
const GRANDE = 12000;
/** De lo que ya lleva huesos solo se juntan las prendas sueltas (el gorro de Navidad, un moño), con su contorno: los osos, cada uno por su cuenta, con su detalle. */
const PRENDA = 5000;
/** Cada cuántos cuadros se mira si hay piezas nuevas, y con cuántas sueltas merece la pena volver a juntar. */
const CADA = 30, SUELTAS = 3;
/** Una o dos que siguen sueltas después de tantas vueltas (unos tres segundos) ya no se van a ir: entran con las demás. */
const PACIENCIA = 5;
/** Las capas de verdad: por encima van las que usa sombras.js para lo suyo. */
const CAPAS = 0xfffff;

const caras = (g) => (g.index?.count ?? g.attributes.position?.count ?? 0) / 3;
const forma = (o) => o.geometry.userData.entera ?? o.geometry; // la de lejos (detalle.js) no: la suya
const firma = (g) => Object.keys(g.attributes).filter((k) => !/^skin/.test(k)).sort().map((k) => { const a = g.attributes[k]; return `${k}${a.itemSize}${a.normalized}${a.array?.constructor.name}`; }).join();
const seVe = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p.isScene) return true; } return false; };

/**
 * @param {T.Scene} e @param {() => T.Object3D[]} raices de dónde cuelgan las piezas
 * @param {{ alCambiar?: (o: T.Object3D) => void, bichos?: () => T.Object3D[], compila?: (l: T.Object3D[]) => Promise<any>, deUna?: boolean }} [op] `alCambiar`: esta pieza ya no se dibuja como antes; `bichos`, donde andan los pájaros, que sí se juntan enteros, aunque lleven huesos;
 * `compila` deja listo lo nuevo antes de usarlo, para que nada se trabe; `deUna`, en una foto: siempre al día y sin esperar
 */
export function enUna(e, raices, { alCambiar, bichos = () => [], compila, deUna = false } = {}) {
  const M = new T.Matrix4(), C = new T.Vector3(), caja = new T.Box3(), NADA = new T.Matrix4().makeScale(0, 0, 0), pieles = new Map(), cambia = new WeakMap(), juntas = new Map(), esperan = new Map();
  let turno = 0, parada = false;

  const sirve = (o, bicho) => {
    const { material: m, geometry: g } = o;
    return o.isMesh && !o.isInstancedMesh && (!o.isSkinnedMesh || o.bindMode === T.AttachedBindMode) && m?.isMaterial && !m.isShaderMaterial && !m.transparent && g?.attributes?.position && o.layers.mask & CAPAS && !o.renderOrder && !o.customDepthMaterial
      && o.onBeforeRender === T.Object3D.prototype.onBeforeRender && (cambia.get(o) ?? 0) < 4 && !g.groups.length && !g.drawRange.start && caras(forma(o)) <= (o.isSkinnedMesh && !bicho ? PRENDA : GRANDE) && (!bicho || o.isSkinnedMesh);
  };
  const clave = (o, bicho) => `${bicho ? 'bicho ' : ''}${o.material.id} ${Boolean(o.isSkinnedMesh)} ${o.layers.mask & CAPAS} ${o.castShadow} ${o.receiveShadow} ${o.userData.tanda ?? ''} ${firma(forma(o))}`; // (876) `tanda`: lo de cerca y lo de lejos de una misma cosa no se juntan
  /** Las que podrían ir juntas, por montones. */
  const montones = () => {
    const l = new Map();
    for (const [de, bicho] of /** @type {[T.Object3D[], boolean][]} */ ([[raices(), false], [bichos(), true]])) for (const r of de) r.traverseVisible((o) => { if (!sirve(o, bicho)) return; const k = clave(o, bicho); if (!l.has(k)) l.set(k, []); l.get(k).push(o); });
    return l;
  };
  /** El mismo material para una forma con huesos. Es otro objeto porque la gráfica guarda un programa para cada caso; las luces y la hora las comparten. */
  const piel = ({ material: m, isSkinnedMesh: ya }) => {
    let p = pieles.get(m);
    const linea = m.side === T.BackSide; // el contorno (osos.js): su grueso va con el tamaño de cada quien, y en la junta lo dice el largo de la normal
    if (!p && ya && !linea) pieles.set(m, p = { mat: m, lista: true });
    else if (!p) {
      const mat = m.clone();
      mat.onBeforeCompile = m.onBeforeCompile;
      mat.customProgramCacheKey = m.customProgramCacheKey;
      if (linea) mat.defines = { ...m.defines, JUNTA: '' };
      pieles.set(m, p = { mat, lista: deUna || !compila });
    }
    return p;
  };

  /** Una sola malla con todas esas. Las medidas van en metros, para que detalle.js sepa cuánto se ve cada cosa. */
  function funde(l) {
    const quien = l.map((o) => {
      const g = forma(o), k = o.matrixWorld.getMaxScaleOnAxis();
      if (!g.boundingSphere) g.computeBoundingSphere();
      return { o, g, v: g.attributes.position.version, mat: o.material, capas: o.layers.mask & CAPAS, sombra: o.castShadow, entera: o.userData.entera, k: k > 1e-4 ? k : 1, ini: 0, fin: 0, grandes: 0, v0: 0, I: /** @type {any} */ (null), van: Infinity };
    });
    let v0 = 0;
    const van = []; // cada hueso: de quién es, qué pieza de la escena lo mueve y cómo se llega a él desde las medidas de la forma
    const partes = quien.map(({ o, g: de, k }, i) => {
      const a = new T.BufferGeometry(), n = de.attributes.position.count, si = new Uint16Array(n * 4), sw = new Uint8Array(n * 4), I = de.index ? Uint32Array.from(de.index.array) : Uint32Array.from({ length: n }, (_x, j) => j);
      if (o.isSkinnedMesh) {
        const suyos = new Map(), { bones, boneInverses } = o.skeleton, { skinIndex, skinWeight } = de.attributes, enBytes = skinWeight.array instanceof Uint8Array;
        for (let j = 0; j < n * 4; j++) {
          const w = enBytes ? skinWeight.array[j] : Math.round(skinWeight.getComponent(j >> 2, j & 3) * 255), h = skinIndex.array[j];
          if (!w) continue;
          if (!suyos.has(h)) { suyos.set(h, van.length); van.push({ o, h: bones[h], inv: new T.Matrix4().makeScale(1 / k, 1 / k, 1 / k).premultiply(o.bindMatrix).premultiply(boneInverses[h]) }); }
          si[j] = suyos.get(h);
          sw[j] = w;
        }
      } else {
        for (let j = 0; j < n; j++) { si[j * 4] = van.length; sw[j * 4] = 255; }
        van.push({ o, h: o, inv: new T.Matrix4().makeScale(1 / k, 1 / k, 1 / k) });
      }
      for (const [q, x] of Object.entries(de.attributes)) if (!/^skin/.test(q)) a.setAttribute(q, q === 'position' ? x.clone().applyMatrix4(M.makeScale(k, k, k)) : q === 'normal' && o.material.side === T.BackSide ? new T.BufferAttribute(Float32Array.from({ length: n * 3 }, (_x, j) => k * x.getComponent((j / 3) | 0, j % 3)), 3) : x);
      a.setAttribute('talla', new T.BufferAttribute(new Float32Array(n).fill(1 / k), 1)); // (879) por cuánto se multiplica para volver a las medidas de la pieza: en esas va su textura. Suelta, no la lleva y se lee cero
      a.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
      a.setAttribute('skinWeight', new T.BufferAttribute(sw, 4, true)); // en bytes, como los de los osos
      // Una pieza del revés, como el guante de la otra mano, se recorre al revés.
      if (o.matrixWorld.determinant() < 0) for (let j = 0; j < I.length; j += 3) [I[j + 1], I[j + 2]] = [I[j + 2], I[j + 1]];
      a.setIndex(new T.BufferAttribute(I, 1));
      a.userData = { grandes: de.userData.grandes };
      Object.assign(quien[i], { I, v0, grandes: de.userData.grandes ?? I.length });
      v0 += n;
      return a;
    }), g = sombraLigera(mergeGeometries(partes), partes);
    // (690) Dónde quedó cada una: lo grande de todas va primero, y lo chico, al final.
    let ini = 0, fin = quien.reduce((s, q) => s + q.grandes, 0);
    for (const q of quien) { q.ini = ini; q.fin = fin; ini += q.grandes; fin += q.I.length - q.grandes; }
    const p = new T.SkinnedMesh(g, piel(l[0]).mat), esq = new T.Skeleton(/** @type {any} */ (van.map((q) => q.h)), van.map((q) => q.inv));
    p.bind(esq, new T.Matrix4());
    esq.update = () => {
      let de = null, si = false;
      van.forEach(({ o, h, inv }, i) => { if (o !== de) [de, si] = [o, seVe(o)]; (si ? M.multiplyMatrices(h.matrixWorld, inv) : NADA).toArray(esq.boneMatrices, i * 16); });
      if (esq.boneTexture) esq.boneTexture.needsUpdate = true;
    };
    // Se pregunta justo antes de dibujar, cuando cada pieza ya está en su sitio de este cuadro.
    const esfera = new T.Sphere();
    Object.defineProperty(p, 'boundingSphere', { set() {}, get() {
      caja.makeEmpty();
      for (const { o, g: { boundingSphere: s } } of quien) {
        if (!seVe(o)) continue;
        const r = (s.radius + (o.isSkinnedMesh ? 60 : 0)) * o.matrixWorld.getMaxScaleOnAxis(); // la prenda va con el cuerpo, que se agacha y se inclina
        C.copy(s.center).applyMatrix4(o.matrixWorld);
        caja.expandByPoint(C.addScalar(r)).expandByPoint(C.addScalar(-2 * r));
      }
      if (caja.isEmpty()) return esfera.set(C.set(0, -1e6, 0), 0);
      caja.getBoundingSphere(esfera).center.sub(p.position);
      return esfera;
    } });
    // El tazón de las uvas se vacía dibujando cada vez menos: lo suyo que sobra se queda sin caras.
    // Las piezas que ya pedían todas sus caras (como los ejes de los
    // talleres) conservan esa condición también al reunirse y al soltarse.
    if (quien.some((q) => q.entera || Number.isFinite(q.g.drawRange.count))) p.userData.entera = true;
    p.castShadow = quien[0].sombra;
    p.receiveShadow = l[0].receiveShadow;
    p.userData.juntas = l.length;
    p.layers.mask = quien[0].capas;
    return { p, quien };
  }
  /** Pone al día cuánto se dibuja de cada una. */
  function raciona({ p, quien }) {
    for (const q of quien) {
      const n = Math.min(q.I.length, q.g.drawRange.count);
      if (n === Math.min(q.I.length, q.van)) continue;
      q.van = n;
      const a = p.geometry.index;
      for (let j = 0; j < q.I.length; j++) a.array[j < q.grandes ? q.ini + j : q.fin + j - q.grandes] = j < n ? q.I[j] + q.v0 : 0;
      a.needsUpdate = true;
    }
  }
  /** Las piezas de un montón vuelven a dibujarse solas. */
  function suelta(k) {
    const j = juntas.get(k);
    if (!j) return;
    juntas.delete(k);
    alCambiar?.(j.p);
    j.p.removeFromParent();
    j.p.geometry.dispose();
    j.p.skeleton.dispose();
    for (const { o, capas, sombra, entera } of j.quien) {
      if (!(o.layers.mask & CAPAS)) o.layers.mask = capas;
      o.castShadow ||= sombra;
      if (entera === undefined) delete o.userData.entera; else o.userData.entera = entera;
    }
  }
  function arma(k) {
    suelta(k);
    esperan.delete(k);
    for (const r of [...raices(), ...bichos()]) r.updateWorldMatrix(true, true);
    const l = montones().get(k), m = l?.length > 1 ? piel(l[0]) : null;
    if (!m) return;
    for (const o of l) alCambiar?.(o); // que recupere su forma entera
    const j = funde(l);
    if (!m.lista) { // la primera vez con este material: mientras se prepara, siguen por separado
      m.espera = compila([j.p]).then(() => { m.lista = true; turno = 0; j.p.geometry.dispose(); j.p.skeleton.dispose(); });
      return;
    }
    for (const { o } of j.quien) { o.layers.mask = 0; o.castShadow = false; o.userData.entera = true; }
    e.add(j.p);
    juntas.set(k, j);
  }
  /** ¿Alguien cambió una pieza por su cuenta? La que se deforma a cada rato no vuelve a entrar. */
  const mal = ({ quien }) => quien.filter(({ o, g, v, mat }) => {
    if (o.geometry !== g || g.attributes.position.version !== v) { cambia.set(o, (cambia.get(o) ?? 0) + 1); return true; }
    return o.material !== mat || o.layers.mask & CAPAS || o.castShadow;
  }).length;
  /** Los montones que hay que volver a hacer: los que tienen bastantes piezas sueltas. */
  function faltan() {
    const l = [];
    for (const [k, { length: n, 0: o }] of montones()) {
      const p = piel(o);
      if (p.espera && !p.lista) continue;
      const van = juntas.has(k) ? (esperan.get(k) ?? 0) + 1 : 0;
      if (van) esperan.set(k, van);
      if (van ? n >= (deUna || van > PACIENCIA ? 1 : SUELTAS) : n > 1) l.push(k);
    }
    return l;
  }

  return {
    /** Antes de cada cuadro, con todo ya en su sitio. @param {T.Vector3} ojo desde dónde se mira */
    mueve(ojo) {
      if (parada) return;
      for (const [k, j] of juntas) if (mal(j)) { suelta(k); turno = 0; }
      // En vivo, un montón por cuadro: así no se nota ni cuando a todos les cambia la ropa.
      if (deUna) for (const k of faltan()) arma(k);
      else if (turno-- <= 0) {
        const [k, otro] = faltan();
        if (k) arma(k);
        turno = otro ? 0 : CADA;
      }
      // Se coloca donde la más cercana, que es la que dice con cuánto detalle se dibujan.
      for (const j of juntas.values()) {
        const { p, quien } = j;
        raciona(j);
        let cerca = null, d0 = Infinity;
        for (const { o } of quien) if (seVe(o)) { const d = C.setFromMatrixPosition(o.matrixWorld).distanceToSquared(ojo); if (d < d0) [cerca, d0] = [o, d]; }
        p.visible = Boolean(cerca);
        if (cerca) p.position.setFromMatrixPosition(cerca.matrixWorld);
      }
    },
    /** `true`: por ahora, cada una por su lado (quien las mira va a quitarle la sombra o la capa a algunas). */
    para(si) { if (si === parada) return; parada = si; if (si) for (const k of [...juntas.keys()]) suelta(k); else turno = 0; },
    cierra() { this.para(true); for (const [m, { mat }] of pieles) if (mat !== m) mat.dispose(); },
    /** Cuántas hay juntas y en cuántos dibujos. Lo usan las pruebas. */
    get cuenta() { return { piezas: [...juntas.values()].reduce((n, j) => n + j.quien.length, 0), dibujos: juntas.size }; },
  };
}
