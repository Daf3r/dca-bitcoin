// El transporte no necesita la interfaz ni los cálculos del saldo.
// ------------------------------------------------------------------ API
// Las lecturas grandes (compras, traslados, histórico) guardan en memoria su ETag y su cuerpo: al volver a pedirlas se manda
// `If-None-Match` y, si no cambiaron, el servidor contesta 304 sin cuerpo. La API sigue en `no-store`: esto es solo de esta página.
const CON_ETAG = /^\/api\/(compras|traslados|historico)(\?|$)/;
// Una colección vacía llega como []. Una respuesta a medias no debe
// sustituir lo ya leído ni quedarse en memoria para una futura respuesta 304.
const LISTAS = /^\/api\/(compras|traslados|wallets|mensajes|capsulas|piedritas|cumples|ositos|firmas)(\?|$)/;
const guardadas = new Map();
let saliendo = false;
// La primera lectura de /api/yo puede adelantarse a la carga de la interfaz.
// El plazo de un equipo compartido ya corre durante la espera y la descarga.
const consultas = new WeakMap();
export const inicioDeCuenta = datos => consultas.get(datos);
export const pidiendoEntrada = () => saliendo;
// Pueden vencer varias lecturas a la vez. Se cubre el libro antes de
// navegar y la entrada sustituye la página que ya no se puede consultar.
export function pedirEntrada() {
  if (saliendo) return;
  saliendo = true;
  document.title = 'Libro DCA';
  document.documentElement.inert = true;
  document.documentElement.style.display = 'none';
  location.replace('/login');
}
// Si el servidor se reinicia (o Caddy no lo alcanza) una lectura se reintenta sola unos segundos antes de rendirse; las escrituras no
// se repiten nunca (podrían duplicarse). Una página de error de Caddy o de Cloudflare no es JSON: un 503 de la app sí lo es y no se reintenta.
const ESPERAS_MS = [800, 1600, 3200, 6400];
const avisarRed = (estado) => window.dispatchEvent(new CustomEvent('libro:red', { detail: { estado } }));
const caido = (r) => [502, 503, 504].includes(r.status) && !(r.headers.get('content-type') ?? '').includes('json');

/**
 * Único punto de salida hacia el servidor. Si algún día la app tiene login propio,
 * aquí se trata el 401 (redirigir o pedir la contraseña) para toda la app.
 */
export async function api(ruta, { metodo = 'GET', cuerpo, tipo = 'application/json', descarga = false, envio = null, recibo = null, lecturaLocal = false, actividad = false, signal = undefined } = {}) {
  // X-Libro obliga a un preflight CORS: otra web no puede escribir aquí aunque tengas sesión.
  const opt = { method: metodo, headers: { Accept: descarga ? 'application/zip' : 'application/json', 'X-Libro': '1' }, cache: 'no-store' };
  if (envio && metodo === 'POST') opt.headers['Idempotency-Key'] = envio;
  if (ruta === '/api/yo' && metodo === 'GET') {
    if (lecturaLocal) opt.headers['X-Libro-Lectura'] = '1';
    opt.headers['X-Libro-Actividad'] = actividad ? '1' : '0';
  }
  if (recibo) {
    if (ruta !== '/api/envios/estado' && ruta !== '/api/compras' && ruta !== '/api/traslados') throw new Error('Ruta de recibo inválida.');
    opt.headers['X-Recibo'] = recibo;
    opt.redirect = 'error';
    opt.signal = signal;
  }
  if (cuerpo !== undefined) {
    opt.headers['Content-Type'] = tipo;
    opt.body = tipo === 'application/json' ? JSON.stringify(cuerpo) : cuerpo;
  }
  const leyendo = metodo === 'GET';
  const previa = leyendo && CON_ETAG.test(ruta) ? guardadas.get(ruta) : null;
  if (previa) opt.headers['If-None-Match'] = previa.etag;
  let r, inicio;
  for (let i = 0; ; i++) {
    let cayo = false;
    try {
      if (ruta === '/api/yo') inicio = { hora: Date.now(), marca: performance.now() };
      r = await fetch(ruta, opt);
      cayo = caido(r);
    } catch {
      cayo = true;
    }
    if (!cayo) { if (i > 0) avisarRed('ok'); break; }
    if (!leyendo || actividad || recibo || i >= ESPERAS_MS.length) {
      if (i > 0) avisarRed('fallo');
      throw Object.assign(new Error('No hay conexión con el servidor. Revisa el internet y vuelve a intentarlo.'), { status: 0 });
    }
    if (i === 0) avisarRed('reintentando');
    await new Promise((ok) => setTimeout(ok, ESPERAS_MS[i]));
  }
  if (r.status === 304 && previa) return previa.json;
  if (r.status === 204 && !leyendo) return null;
  if (descarga && r.ok) return r;
  const j = await r.json().catch(() => undefined);
  if (r.status === 401) {
    pedirEntrada();
    throw Object.assign(new Error('Tu sesión venció.'), { status: 401 });
  }
  if (!r.ok) throw Object.assign(new Error(j?.error || `Error ${r.status}.`), { status: r.status, datos: j ?? null });
  if (j === undefined || (leyendo && LISTAS.test(ruta) && !Array.isArray(j))
      || (leyendo && /^\/api\/historico(\?|$)/.test(ruta) && !Array.isArray(j?.precios))) {
    throw Object.assign(new Error('La respuesta del servidor llegó incompleta.'), { status: 0 });
  }
  if (inicio && j?.compartida) consultas.set(j, inicio);
  const etag = r.headers.get('ETag');
  if (leyendo && etag && CON_ETAG.test(ruta)) guardadas.set(ruta, { etag, json: j });
  return j;
}

export const normalizar = (c) => ({ ...c, id: Number(c.id), sats: c.sats > 0 ? c.sats : Math.round((c.monto / c.precio) * 1e8) });
