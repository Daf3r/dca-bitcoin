// (602) Un video MP4 hecho en este aparato, cuadro a cuadro: el navegador comprime cada imagen (WebCodecs) y aquí se arma el archivo. No va
// contra el reloj: en un aparato lento tarda más, pero sale igual de fluido. No se manda a ningún lado.

/** Lo que se intenta, en orden: H.264, que lo abre cualquier teléfono, y VP9 donde no lo haya. */
const CODIGOS = ['avc1.640028', 'avc1.4d0028', 'avc1.42e028', 'vp09.00.40.08'];

/** La configuración que este navegador sabe comprimir, o nulo si no puede grabar. @returns {Promise<VideoEncoderConfig | null>} */
export async function comoGrabar(width, height, framerate = 30, bitrate = 9e6) {
  if (typeof VideoEncoder !== 'function') return null;
  for (const codec of CODIGOS) {
    /** @type {VideoEncoderConfig} */
    const c = { codec, width, height, framerate, bitrate, latencyMode: 'quality', ...(codec.startsWith('avc1') && { avc: { format: 'avc' } }) };
    try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch { /* el siguiente */ }
  }
  return null;
}

/** Comprime los cuadros que se le van dando y, al acabar, entrega el archivo. @param {VideoEncoderConfig} como */
export function grabadora(como) {
  const { framerate = 30, width, height } = como, /** @type {{ datos: Uint8Array, clave: boolean, t: number }[]} */ trozos = [];
  let n = 0, /** @type {any} */ fallo = null, /** @type {any} */ deco = null;
  const e = new VideoEncoder({
    output(t, m) {
      const datos = new Uint8Array(t.byteLength);
      t.copyTo(datos);
      deco ??= m?.decoderConfig;
      trozos.push({ datos, clave: t.type === 'key', t: t.timestamp });
    },
    error(x) { fallo = x; },
  });
  e.configure(como);
  return {
    /** Toma lo que hay en el lienzo: hay que llamarla en el mismo turno en que se pintó. Espera si el compresor va atrasado. */
    async cuadro(lienzo) {
      if (fallo) throw fallo;
      const f = new VideoFrame(lienzo, { timestamp: Math.round((n * 1e6) / framerate), duration: Math.round(1e6 / framerate) });
      e.encode(f, { keyFrame: n % (framerate * 2) === 0 });
      f.close();
      n++;
      do await new Promise((r) => setTimeout(r)); while (e.encodeQueueSize > 4 && !fallo);
    },
    async acaba() {
      await e.flush();
      e.close();
      if (fallo) throw fallo;
      return new Blob([armaMp4({ width, height, framerate, codec: como.codec, deco, trozos })], { type: 'video/mp4' });
    },
    deja() { if (e.state !== 'closed') e.close(); },
  };
}

// ── El archivo ── Un MP4 son cajas dentro de cajas: cuatro bytes con lo que mide, cuatro letras y lo suyo. El índice va delante de los datos.
const u32 = (...l) => l.flatMap((v) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]), u16 = (...l) => l.flatMap((v) => [(v >> 8) & 255, v & 255]), letras = (s) => [...s].map((c) => c.charCodeAt(0));
const caja = (tipo, ...partes) => { const p = partes.flat(); return [...u32(p.length + 8), ...letras(tipo), ...p]; };
const llena = (tipo, version, marcas, ...partes) => caja(tipo, [version, ...u32(marcas).slice(1)], ...partes);
const MATRIZ = u32(65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000);

/** @param {{ width: number, height: number, framerate: number, codec: string, deco: any, trozos: { datos: Uint8Array, clave: boolean, t: number }[] }} q */
export function armaMp4({ width, height, framerate, codec, deco, trozos }) {
  const R = framerate * 512, cada = 512, N = trozos.length, dura = N * cada, avc = codec.startsWith('avc1');
  // Los trozos llegan en el orden en que se leen; si alguno se enseña más tarde que el que le sigue, se dice cuánto (ctts).
  const tarde = trozos.map(({ t }, i) => Math.round((t * R) / 1e6) - i * cada), falta = -Math.min(0, ...tarde), cruza = tarde.some((x) => x !== 0);
  const c = deco?.colorSpace ?? {}, PRIM = { bt709: 1, bt470bg: 5, smpte170m: 6 }, TRANS = { bt709: 1, smpte170m: 6, 'iec61966-2-1': 13 }, MAT = { rgb: 0, bt709: 1, bt470bg: 5, smpte170m: 6 };
  const color = caja('colr', letras('nclx'), u16(PRIM[c.primaries] ?? 1, TRANS[c.transfer] ?? 1, MAT[c.matrix] ?? 1), [c.fullRange ? 128 : 0]);
  const desc = deco?.description ? [...(ArrayBuffer.isView(deco.description) ? new Uint8Array(deco.description.buffer, deco.description.byteOffset, deco.description.byteLength) : new Uint8Array(deco.description))] : [];
  const suyo = avc ? caja('avcC', desc) : llena('vpcC', 1, 0, [0, 40, 0x82, 1, 1, 1], u16(0));
  const imagen = caja(avc ? 'avc1' : 'vp09', [0, 0, 0, 0, 0, 0], u16(1), new Array(16).fill(0), u16(width, height), u32(0x480000, 0x480000, 0), u16(1), new Array(32).fill(0), u16(24, 0xffff), suyo, color);
  const claves = trozos.flatMap((q, i) => (q.clave ? [i + 1] : []));
  const indice = (donde) => caja('moov',
    llena('mvhd', 0, 0, u32(0, 0, R, dura, 65536), u16(256, 0), u32(0, 0), MATRIZ, new Array(24).fill(0), u32(2)),
    caja('trak',
      llena('tkhd', 0, 3, u32(0, 0, 1, 0, dura, 0, 0), u16(0, 0, 0, 0), MATRIZ, u32(width << 16, height << 16)),
      ...(falta ? [caja('edts', llena('elst', 0, 0, u32(1, dura, falta), u16(1, 0)))] : []),
      caja('mdia',
        llena('mdhd', 0, 0, u32(0, 0, R, dura), u16(0x55c4, 0)),
        llena('hdlr', 0, 0, u32(0), letras('vide'), u32(0, 0, 0), letras('Valle'), [0]),
        caja('minf', llena('vmhd', 0, 1, u16(0, 0, 0, 0)), caja('dinf', llena('dref', 0, 0, u32(1), llena('url ', 0, 1))),
          caja('stbl',
            llena('stsd', 0, 0, u32(1), imagen),
            llena('stts', 0, 0, u32(1, N, cada)),
            ...(cruza ? [llena('ctts', 0, 0, u32(N, ...tarde.flatMap((x) => [1, x + falta])))] : []),
            llena('stss', 0, 0, u32(claves.length, ...claves)),
            llena('stsc', 0, 0, u32(1, 1, N, 1)),
            llena('stsz', 0, 0, u32(0, N, ...trozos.map((q) => q.datos.length))),
            llena('stco', 0, 0, u32(1, donde)))))));
  const cabeza = caja('ftyp', letras('isom'), u32(512), letras('isomiso2mp41'), avc ? letras('avc1') : []), pesan = trozos.reduce((s, q) => s + q.datos.length, 0);
  const antes = [...cabeza, ...indice(cabeza.length + indice(0).length + 8), ...u32(pesan + 8), ...letras('mdat')], todo = new Uint8Array(antes.length + pesan);
  todo.set(antes);
  let i = antes.length;
  for (const q of trozos) { todo.set(q.datos, i); i += q.datos.length; }
  return todo;
}
