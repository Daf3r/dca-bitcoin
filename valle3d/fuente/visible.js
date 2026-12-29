// La esfera de Three acepta a veces la ladera entera aunque solo asome una
// esquina. En la pasada de color quitamos los extremos que quedan fuera de
// la cámara. No se modifica la geometría, el índice, el rango ni el material.
import * as T from 'three';

const BLOQUE = 3 * 128, GRANDE = 3 * 4096, MARGEN = 0.025;
const LIMITE = 8 * 1024 * 1024, MAXIMAS = 8192;
const materiales = new WeakMap();
const zona = 'attribute vec4 zona; attribute float sendero; varying vec4 vZona; varying float vSendero;';
const asigna = 'vZona = zona; vSendero = sendero;';
const claves = new Set(['vertice', 'cabezaV', 'verticeFin', 'color', 'brillo', 'normal', 'cabeza', 'seco', 'lumbre', 'liso']);
function esTexto(t, k) {
  const d = Object.getOwnPropertyDescriptor(t, k);
  return d ? 'value' in d && (d.value === undefined || typeof d.value === 'string') : !(k in t);
}

/** Lo registra mate, después de instalar su programa. La hierba y demás
 * piezas que mueven vértices en la tarjeta conservan el envío completo. */
export function reconocerMaterial(m, t) {
  if (materiales.has(m)) return m;
  materiales.set(m, null);
  if (!t || Object.getPrototypeOf(t) !== Object.prototype || Object.keys(t).some(k => !claves.has(k)) ||
      !['vertice', 'cabezaV', 'verticeFin'].every(k => esTexto(t, k))) return m;
  if (!t.verticeFin && ((!t.vertice && !t.cabezaV) || (t.cabezaV === zona && t.vertice === asigna))) {
    materiales.set(m, { programa: m.onBeforeCompile, clave: m.customProgramCacheKey, t, inicio: t.cabezaV, cuerpo: t.vertice, fin: t.verticeFin });
  }
  return m;
}

function sinDeformacion(m) {
  const f = materiales.get(m);
  if (f === undefined) return m.onBeforeCompile === T.Material.prototype.onBeforeCompile &&
    m.customProgramCacheKey === T.Material.prototype.customProgramCacheKey;
  if (!f) return false;
  if (m.onBeforeCompile === f.programa && m.customProgramCacheKey === f.clave &&
      f.t.cabezaV === f.inicio && f.t.vertice === f.cuerpo && f.t.verticeFin === f.fin) return true;
  // El programa anterior podría seguir en uso incluso si se revierte el cambio.
  materiales.set(m, null);
  return false;
}

function simple(a, tam) {
  return a?.isBufferAttribute && !a.isGLBufferAttribute && !a.isInstancedBufferAttribute &&
    !a.isInterleavedBufferAttribute && !a.normalized && !a.isFloat16BufferAttribute &&
    a.itemSize === tam && a.usage === T.StaticDrawUsage && a.gpuType === T.FloatType &&
    a.onUploadCallback === T.BufferAttribute.prototype.onUploadCallback &&
    a.array?.buffer instanceof ArrayBuffer && Number.isSafeInteger(a.count) && a.count > 0 &&
    a.count * tam === a.array.length && Number.isSafeInteger(a.version) && a.updateRanges?.length === 0;
}

// Límites locales de grupos contiguos de 128 triángulos. La última caja
// contiene solo los triángulos que quedan. Un índice de reinicio invalida
// la suposición de que en cada bloque empiezan tres vértices nuevos.
function medir(pos, ind, n) {
  const cajas = new Float64Array(6 * Math.ceil(n / BLOQUE));
  const reinicio = ind instanceof Uint16Array ? 65535 : 4294967295;
  let k = 0, radio = 0;
  for (let i = 0; i < n; i += BLOQUE) {
    let ax = Infinity, ay = Infinity, az = Infinity, bx = -Infinity, by = -Infinity, bz = -Infinity;
    const fin = Math.min(n, i + BLOQUE);
    for (let j = i; j < fin; j++) {
      const p = ind ? ind[j] : j;
      if (ind && (p === reinicio || p * 3 >= pos.length)) return null;
      const x = pos[3*p], y = pos[3*p+1], z = pos[3*p+2];
      ax = Math.min(ax, x); ay = Math.min(ay, y); az = Math.min(az, z);
      bx = Math.max(bx, x); by = Math.max(by, y); bz = Math.max(bz, z);
    }
    radio = Math.max(radio, Math.abs(ax), Math.abs(ay), Math.abs(az), Math.abs(bx), Math.abs(by), Math.abs(bz));
    if (!(radio < 1e6)) return null;
    cajas[k++] = ax - MARGEN; cajas[k++] = ay - MARGEN; cajas[k++] = az - MARGEN;
    cajas[k++] = bx + MARGEN; cajas[k++] = by + MARGEN; cajas[k++] = bz + MARGEN;
  }
  return { cajas, radio: radio + MARGEN };
}

/** Three r188, WebGL2. El resto de motores y versiones siguen su camino habitual.
 * El límite es por lienzo. Las cajas se retiran al soltar una malla o su contexto. */
export function optimizarEnvios(r) {
  const original = r.renderBufferDirect;
  if (T.REVISION !== '188' || typeof original !== 'function' || r.capabilities?.precision !== 'highp' ||
      typeof WeakRef !== 'function' || typeof FinalizationRegistry !== 'function') return null;
  const recorte = new T.Matrix4(), planos = new Float64Array(16);
  let cache = new WeakMap(), enlaces = new WeakMap();
  const activas = new Set(), registro = new FinalizationRegistry(retira);
  let bytes = 0, perdido = false, ocupado = false, cerrado = false, ahorrados = 0;

  function vincular(buffer, ficha) {
    let grupo = enlaces.get(buffer);
    if (!grupo) { grupo = new Set(); enlaces.set(buffer, grupo); }
    grupo.add(ficha);
    return grupo;
  }
  function retira(ficha) {
    if (!activas.delete(ficha)) return;
    ficha.pos.delete(ficha);
    ficha.ind?.delete(ficha);
    registro.unregister(ficha);
    bytes -= ficha.bytes;
    const g = ficha.ref.deref();
    if (g) {
      g.removeEventListener('dispose', soltar);
      cache.set(g, null);
    }
  }
  // Dos niveles pueden compartir el mismo soporte. Si cambia o se dispone
  // cualquiera, dejan de usarse las cajas de los dos.
  function invalidar(ficha) {
    for (const x of ficha.pos) retira(x);
    if (ficha.ind) for (const x of ficha.ind) retira(x);
  }
  function soltar(ev) {
    const d = cache.get(ev.target);
    if (d) invalidar(d.ficha);
  }
  function vaciar() {
    for (const f of activas) retira(f);
    cache = new WeakMap();
    enlaces = new WeakMap();
  }
  function perder() { perdido = true; vaciar(); }
  function restaurar() { vaciar(); perdido = false; }
  function datos(g, p, i, n) {
    const d = cache.get(g);
    if (d === null) return null;
    if (!simple(p, 3) || !(p.array instanceof Float32Array) ||
        (i && (!simple(i, 1) || !(i.array instanceof Uint16Array || i.array instanceof Uint32Array))) ||
        (d && (d.p !== p || d.i !== i || d.n !== n || d.pv !== p.version || d.iv !== i?.version || d.pa !== p.array || d.ia !== i?.array))) {
      if (d) invalidar(d.ficha);
      return null;
    }
    if (d) return d;
    if (n < GRANDE || n % 3 || Math.ceil(n / BLOQUE) * 48 > LIMITE - bytes || activas.size >= MAXIMAS) return null;
    const volumen = medir(p.array, i?.array, n);
    if (!volumen) { cache.set(g, null); return null; }
    const ficha = { ref: new WeakRef(g), bytes: volumen.cajas.byteLength };
    ficha.pos = vincular(p.array.buffer, ficha);
    if (i) ficha.ind = vincular(i.array.buffer, ficha);
    activas.add(ficha);
    registro.register(g, ficha, ficha);
    g.addEventListener('dispose', soltar);
    bytes += ficha.bytes;
    const nuevo = { ...volumen, p, i, n, pv: p.version, iv: i?.version, pa: p.array, ia: i?.array, ficha };
    cache.set(g, nuevo);
    return nuevo;
  }
  // Cuatro planos laterales en espacio local. No descartamos por profundidad.
  // Añadir 64 unidades de redondeo de los productos absolutos da margen
  // a la proyección de alta precisión de la tarjeta, aun con cancelación.
  function preparar(c, o, radio) {
    const a = c.projectionMatrix, b = o.modelViewMatrix, p = a.elements, v = b.elements;
    for (let i = 0; i < 16; i++) if (!(Math.abs(v[i]) <= 1e6 && Math.abs(p[i]) <= 1e6)) return false;
    const maximo = i => (Math.abs(v[i]) + Math.abs(v[4+i]) + Math.abs(v[8+i])) * radio + Math.abs(v[12+i]);
    const x = maximo(0), y = maximo(1), z = maximo(2), w = maximo(3);
    const cota = j => Math.abs(p[j]) * x + Math.abs(p[4+j]) * y + Math.abs(p[8+j]) * z + Math.abs(p[12+j]) * w;
    const margen = (cota(3) + Math.max(cota(0), cota(1)) + 1) * 64 * 2 ** -24;
    const m = recorte.multiplyMatrices(a, b).elements;
    for (let s = 0; s < 4; s++) {
      const k = s * 4, eje = s < 2 ? 0 : 1, signo = s % 2 ? 1 : -1;
      for (let i = 0; i < 4; i++) planos[k+i] = m[i*4+3] + signo * m[i*4+eje];
      planos[k+3] += margen;
    }
    return true;
  }
  function dentro(a, j) {
    for (let s = 0; s < 16; s += 4) {
      const x = planos[s], y = planos[s+1], z = planos[s+2];
      if (planos[s+3] + x*a[j+(x>=0?3:0)] + y*a[j+(y>=0?4:1)] + z*a[j+(z>=0?5:2)] < 0) return false;
    }
    return true;
  }
  function enviar(c, s, g, m, o, grupo) {
    const p = g?.attributes?.position, i = g?.index, n = i?.count ?? p?.count;
    if ((!n || n < GRANDE) && !cache.has(g)) return original.apply(this, arguments);
    if (cerrado || perdido || ocupado || grupo != null || !s?.isScene || !c?.isPerspectiveCamera || c.isArrayCamera ||
        c.coordinateSystem !== T.WebGLCoordinateSystem || r.xr?.isPresenting || r.getRenderTarget?.() ||
        !o?.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh || o.morphTargetInfluences || !o.frustumCulled ||
        !g?.isBufferGeometry || g !== o.geometry || m !== o.material || g.isInstancedBufferGeometry ||
        g.drawRange.start !== 0 || g.groups.length || g.morphAttributes.position ||
        (g.drawRange.count !== Infinity && (!Number.isSafeInteger(g.drawRange.count) || g.drawRange.count < n)) ||
        o.onBeforeRender !== T.Object3D.prototype.onBeforeRender || o.onAfterRender !== T.Object3D.prototype.onAfterRender ||
        !m?.isMeshLambertMaterial || m.transparent || m.wireframe || m.displacementMap || m.alphaHash || !m.depthWrite ||
        m.side === T.DoubleSide || !m.toneMapped || (m.defines && Object.keys(m.defines).length) ||
        (m.precision ?? 'highp') !== 'highp' || m.onBeforeRender !== T.Material.prototype.onBeforeRender || !sinDeformacion(m))
      return original.apply(this, arguments);
    const d = datos(g, p, i, n);
    if (!d || !preparar(c, o, d.radio)) return original.apply(this, arguments);
    const a = d.cajas;
    let primero = 0, ultimo = a.length / 6 - 1;
    while (primero <= ultimo && !dentro(a, primero*6)) primero++;
    while (ultimo > primero && !dentro(a, ultimo*6)) ultimo--;
    const start = primero * BLOQUE, count = Math.max(0, Math.min(n, (ultimo + 1) * BLOQUE) - start);
    if (count === n) return original.apply(this, arguments);
    ahorrados += (n - count) / 3;
    if (count) {
      ocupado = true;
      try { return original.call(this, c, s, g, m, o, { start, count, materialIndex: 0 }); }
      finally { ocupado = false; }
    }
  }
  r.domElement?.addEventListener('webglcontextlost', perder);
  r.domElement?.addEventListener('webglcontextrestored', restaurar);
  r.renderBufferDirect = enviar;
  return {
    estado: () => ({ bytes, mallas: activas.size, ahorrados }),
    quitar() {
      if (cerrado) return;
      cerrado = true;
      if (r.renderBufferDirect === enviar) r.renderBufferDirect = original;
      r.domElement?.removeEventListener('webglcontextlost', perder);
      r.domElement?.removeEventListener('webglcontextrestored', restaurar);
      vaciar();
    },
  };
}
