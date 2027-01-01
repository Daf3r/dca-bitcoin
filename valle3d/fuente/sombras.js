// (490) Las sombras de lo que está quieto se guardan. La montaña, el bosque y las casas son dos tercios de lo que se dibuja desde el sol, y mientras
// la luz no se mueva su sombra es la misma: se calcula una vez, se copia, y encima solo se dibuja a quien se mueve. El resultado es idéntico.
// Nadie tiene que decir qué está quieto: se mira. Lo que lleva unas cuantas veces sin cambiar pasa a lo guardado; si se mueve, sale.
import * as T from 'three';

const QUIETO = 20, MOVIDO = 21; // capas que solo mira la cámara del sol

/**
 * @param {T.WebGLRenderer} r @param {T.DirectionalLight} sol
 * @returns {{ vacia: () => void, get rehechas(): number }}
 */
export function guardaSombras(r, sol) {
  const nativa = r.shadowMap.render, camara = sol.shadow.camera, capas = camara.layers.mask, nada = () => {};
  /** Lo último que se supo de cada pieza: sus versiones, dónde estaba, cuántas veces seguidas lleva igual y cuántas se le piden. */
  const sabe = new WeakMap(), luz = new Float64Array(6), antes = new Float64Array(6), ahora = new Float64Array(9);
  let copia = null, vale = false, quietas = 0, rehechas = 0, usa = true, toda = false;

  /** Marca a cada quien y dice si lo guardado sigue valiendo. */
  function repasa(escena) {
    let n = 0, igual = true;
    escena.traverseVisible((o) => {
      if (!o.castShadow || !o.geometry) return;
      const m = o.matrixWorld.elements, g = o.geometry.userData.entera ?? o.geometry, d = g.drawRange;
      let s = sabe.get(o);
      if (!s) sabe.set(o, s = { m: new Float32Array(16), v: new Float64Array(9).fill(-2), van: 0, pide: 6, fija: false });
      // (920) Con números, uno por uno: antes se armaba un texto por pieza, unas cuarenta y cinco mil veces por segundo.
      const { v } = s;
      ahora[0] = g.id; ahora[1] = g.attributes.position.version; ahora[2] = g.index?.version ?? -1; ahora[3] = d.start; ahora[4] = d.count;
      ahora[5] = o.count ?? -1; ahora[6] = o.instanceMatrix?.version ?? -1; ahora[7] = o.material.id; ahora[8] = Number(o.material.visible);
      let cambia = Boolean(o.isSkinnedMesh);
      for (let i = 0; i < 9; i++) if (v[i] !== ahora[i]) { v[i] = ahora[i]; cambia = true; }
      for (let i = 0; i < 16 && !cambia; i++) cambia = s.m[i] !== Math.fround(m[i]);
      if (cambia) {
        s.m.set(m); s.van = 0;
        // Quien va y viene tiene que estarse quieto cada vez más rato: si no, se reharía todo a cada parada.
        if (s.fija) { s.fija = false; s.pide = Math.min(960, s.pide * 3); igual = false; }
      } else if (!s.fija && ++s.van >= s.pide) { s.fija = true; igual = false; }
      if (s.fija) n++;
      o.layers.enable(s.fija ? QUIETO : MOVIDO);
      o.layers.disable(s.fija ? MOVIDO : QUIETO);
    });
    if (n !== quietas) igual = false; // alguna se fue o se escondió
    quietas = n;
    return igual;
  }
  const dibuja = (capa, limpia, a) => {
    const { clear } = r;
    camara.layers.set(capa);
    if (!limpia) r.clear = nada;
    try { nativa.apply(r.shadowMap, a); } finally { r.clear = clear; camara.layers.mask = capas; }
  };

  r.shadowMap.render = (...a) => {
    const [luces, escena] = a, mapa = r.shadowMap;
    toda = false;
    if (mapa.enabled && !mapa.autoUpdate && !mapa.needsUpdate) return;
    if (!usa || luces.length !== 1 || luces[0] !== sol) { nativa.apply(mapa, a); return; }
    luz.set([...sol.matrixWorld.elements.slice(12, 15), ...sol.target.matrixWorld.elements.slice(12, 15)]);
    const lado = sol.shadow.mapSize.x, movida = luz.some((x, i) => x !== antes[i]);
    antes.set(luz);
    if (!repasa(escena) || movida || !copia || copia.width !== lado || !sol.shadow.map) vale = false;
    if (!vale) toda = true;
    if (!vale && (movida || !quietas)) { nativa.apply(mapa, a); return; } // con la luz en marcha no hay nada que guardar
    if (!vale) {
      if (copia?.width !== lado) {
        copia?.dispose();
        copia?.depthTexture?.dispose();
        copia = new T.WebGLRenderTarget(lado, lado, { depthTexture: new T.DepthTexture(lado, lado, T.UnsignedIntType), generateMipmaps: false });
        r.initRenderTarget(copia);
      }
      dibuja(QUIETO, true, a);
      r.copyTextureToTexture(sol.shadow.map.depthTexture, copia.depthTexture);
      vale = true;
      rehechas++;
    } else r.copyTextureToTexture(copia.depthTexture, sol.shadow.map.depthTexture);
    mapa.needsUpdate = true;
    dibuja(MOVIDO, false, a);
  };
  return {
    /** `false`: todo se dibuja cada vez, como antes. Lo usa la prueba de la gráfica. */
    usa(si) { usa = si; vale = false; },
    /** (517) Lo que cuelga de `o` se acaba de mover de una vez (o se va a tirar): se vuelve a mirar desde cero, sin hacerlo esperar. */
    olvida(o) { o.traverse((q) => { const s = sabe.get(q); if (s) { if (s.fija) vale = false; sabe.delete(q); } }); },
    vacia() { vale = false; copia?.dispose(); copia?.depthTexture?.dispose(); copia = null; },
    /** ¿En este cuadro se dibujaron todas, no solo las de quien se mueve? */
    get toda() { return toda; },
    /** Cuántas veces hubo que rehacer lo guardado, y cuántas piezas hay en ello. Lo usan las pruebas. */
    get cuenta() { return { rehechas, quietas }; },
  };
}
