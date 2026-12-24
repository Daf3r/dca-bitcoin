// (509) Cada farol del sendero en 3D es una semana del libro. Al pasar por encima (o al tocarlo) se aviva y un globito dice qué se compró; una semana
// sin compra tiene su farol, apagado. Aquí va lo que se cuenta; dónde está cada uno lo sabe el valle (valle3d/fuente/faroles.js).
import { R } from './estado.js';
import { fechaCorta, hoyISO, satsConUnidad, semanasManta } from './lib.js';

let celdas = [], de = null, dia = '';
/** Las semanas del libro, de la primera a la de hoy. Se cuentan otra vez solo si cambió el libro o el día. */
function semanas() {
  const hoy = hoyISO();
  if (de !== R.items || dia !== hoy) { de = R.items; dia = hoy; celdas = semanasManta(R.items, hoy).celdas; }
  return celdas;
}
/** Lo que el valle necesita: 1 si esa semana hubo compra, 0 si no. Sin compras todavía, nada: los faroles, como siempre. */
export const listaDeFaroles = () => (semanas().length ? semanas().map((c) => (c.n ? 1 : 0)) : undefined);
/** Lo que dice el farol de la semana `i`, en dos renglones. @param {number} i @returns {[string, string]} */
export function textoDeFarol(i) {
  const c = semanas()[i];
  if (!c) return ['', ''];
  const mismoMes = c.desde.slice(0, 7) === c.hasta.slice(0, 7), anio = c.hasta.slice(0, 4) === hoyISO().slice(0, 4) ? '' : ` ${c.hasta.slice(0, 4)}`;
  const cuando = i === celdas.length - 1 ? 'Esta semana' : `${mismoMes ? Number(c.desde.slice(8)) : fechaCorta(c.desde)} al ${fechaCorta(c.hasta)}${anio}`;
  if (!c.n) return [cuando, i === celdas.length - 1 ? 'Aún sin compra' : 'Sin compra'];
  return [cuando, `${c.n > 1 ? `${c.n} compras · ` : ''}+${satsConUnidad(c.sats)}`];
}

/**
 * El globito y a quién escucha. `valle()`, el valle que se ve ahora; `libre()`, si se puede mirar (la portada, sin paseo).
 * @param {HTMLElement} globo @param {HTMLCanvasElement} lienzo @param {() => any} valle
 */
export function escuchaFaroles(globo, lienzo, valle) {
  let mirado = -1, reloj = 0, deRaton = false;
  const suelta = () => { clearTimeout(reloj); if (mirado < 0) return; mirado = -1; delete globo.dataset.ver; valle()?.avivaFarol(-1); };
  const mira = (i, raton) => {
    if (i === mirado) return;
    if (i < 0) { suelta(); return; }
    clearTimeout(reloj);
    mirado = i;
    deRaton = raton;
    const [a, b] = textoDeFarol(i);
    globo.replaceChildren(Object.assign(document.createElement('small'), { textContent: a }), Object.assign(document.createElement('span'), { textContent: b }));
    globo.dataset.ver = 'farol';
    valle().avivaFarol(i);
    coloca();
  };
  /** Encima del farol y sin salirse por los lados. */
  function coloca() {
    if (mirado < 0) return;
    const p = valle()?.puntaFarol(mirado);
    if (!p) { suelta(); return; }
    const w = globo.offsetWidth / 2 + 8, W = lienzo.clientWidth;
    globo.style.transform = `translate(-50%, -100%) translate(${Math.min(Math.max(p[0], w), W - w).toFixed(1)}px, ${(p[1] - 8).toFixed(1)}px)`;
  }
  const en = (e) => { const c = lienzo.getBoundingClientRect(); return [e.clientX - c.left, e.clientY - c.top]; };
  lienzo.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && valle() && !e.buttons) mira(valle().farolEn(...en(e), 13), true); }, { passive: true });
  lienzo.addEventListener('pointerleave', () => { if (deRaton) suelta(); });
  return {
    coloca, suelta,
    /** Con el dedo: el más cercano, y se va solo. Devuelve si había uno. */
    toca(e) {
      const i = valle()?.farolEn(...en(e), e.pointerType === 'mouse' ? 14 : 22) ?? -1;
      if (i < 0) { if (!deRaton) suelta(); return false; }
      mira(i, e.pointerType === 'mouse');
      if (!deRaton) { clearTimeout(reloj); reloj = setTimeout(suelta, 3600); }
      return true;
    },
  };
}
