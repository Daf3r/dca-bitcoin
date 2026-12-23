// Una espera fija se queda corta cuando la máquina va cargada: se medía la pantalla antes de que el servidor respondiera. Con `conCalma`,
// en todas las páginas de ese navegador `waitForTimeout(ms)` espera además a que no quede nada de la app en camino (datos, módulos o
// estilos; 8 s como mucho) y deja un respiro para pintarlo. Si no hay nada pendiente, espera justo lo que dice.
// Una página donde la prueba intercepta la red (`route`) manda sobre sus tiempos: ahí no se añade nada.
const TOPE = 8000, RESPIRO = 120, CUENTAN = new Set(['fetch', 'xhr', 'script', 'stylesheet']), hechas = new WeakSet();

/** @param {import('playwright').Page} p */
function serena(p) {
  if (hechas.has(p)) return;
  hechas.add(p);
  const vivas = new Set(), ruta = p.route.bind(p), espera = p.waitForTimeout.bind(p);
  let suya = false;
  p.on('request', (r) => { if (CUENTAN.has(r.resourceType())) vivas.add(r); });
  for (const fin of ['requestfinished', 'requestfailed']) p.on(fin, (r) => vivas.delete(r));
  p.route = (...a) => { suya = true; return ruta(...a); };
  p.waitForTimeout = async (ms) => {
    await espera(ms);
    for (const tope = Date.now() + TOPE; !suya && vivas.size && Date.now() < tope;) {
      await espera(40);
      if (!vivas.size) await espera(RESPIRO);
    }
  };
}

/** Las páginas de un contexto ya abierto. */
export function calma(ctx) {
  const nueva = ctx.newPage.bind(ctx);
  ctx.on('page', serena);
  ctx.newPage = async () => { const p = await nueva(); serena(p); return p; };
  return ctx;
}

/** Todas las páginas que abra este navegador. */
export function conCalma(navegador) {
  const nuevo = navegador.newContext.bind(navegador);
  navegador.newContext = async (o) => calma(await nuevo(o));
  return navegador;
}
