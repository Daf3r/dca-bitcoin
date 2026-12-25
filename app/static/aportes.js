// (259, 522) «Simular aportes», detrás de su puerta en Gráficos: cuántos aportes harían falta para llegar a una meta, y cuántos menos con una extra hoy.
// Solo consulta el libro. El ensayo vive en la tarjeta y se descarta al cerrarla. Se pide al abrir la puerta.
import { fotoParada, lugarDeParada } from './arte-paradas.js';
import { $, R, S, rutaCercana } from './estado.js';
import { entero, fechaHablada, textoMeta, usd } from './lib.js';
import { puertaAbierta } from './pestanas.js';
import { compararAportes } from './rumbo.js';
import { metasDeMontana, ponerMetas } from './ruta.js';

const destino = $('ap-destino'), aporte = $('ap-aporte'), unidad = $('ap-unidad'), cada = $('ap-cada'), extra = $('ap-extra'), comparar = $('ap-comparar');
/** Lo escrito en cada unidad: la cifra de una nunca se lee como si fuera de la otra. */
const borradores = new Map();
let listo = false, pedida = 0, metas = '', dibujadas = '';
const cantidad = (n) => (n === 1 ? '1 aporte' : `${entero(n)} aportes`);

/** Los tres lugares que vienen, con los aportes que pediría cada uno. La distancia se mide siempre desde el saldo de hoy; la extra entra una vez en cada uno. */
function pintarParadas(escenario) {
  const { paradas } = rutaCercana(), son = paradas.map((p) => `${p.m}/${p.orden}`).join();
  $('ap-proximas').hidden = !paradas.length;
  comparar.toggleAttribute('data-largo', paradas.some((p) => textoMeta(p.m, false).length > 9));
  if (son !== dibujadas) {
    dibujadas = son;
    const foco = document.activeElement, anterior = foco instanceof HTMLButtonElement && comparar.contains(foco) ? foco.value : null;
    comparar.replaceChildren(...paradas.map((p) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.value = String(p.m);
      b.innerHTML = `${fotoParada(p)}<b></b> <span class="ap-plazo"></span>`;
      b.querySelector('b').textContent = textoMeta(p.m, false);
      b.title = lugarDeParada(p).nombre;
      return b;
    }));
    if (anterior) ([...comparar.children].find((b) => b.value === anterior) ?? comparar.firstChild ?? destino).focus({ preventScroll: true });
  }
  const conExtra = escenario?.adicional > 0;
  $('ap-tiempos').textContent = !escenario ? 'Sats que faltan' : conExtra ? 'Aportes · sin extra → con extra' : 'Aportes desde hoy';
  for (const [i, p] of paradas.entries()) {
    const b = comparar.children[i], plan = escenario && compararAportes(p.m - R.sats, escenario, S.precio), plazo = b.querySelector('.ap-plazo');
    const texto = !plan ? entero(p.m - R.sats) : conExtra ? `${entero(plan.habitual.n)} → ${entero(plan.conExtra.n)}` : cantidad(plan.habitual.n);
    const hablado = plan && conExtra ? ` Sin extra, ${cantidad(plan.habitual.n)}. Con la extra de hoy, ${plan.conExtra.n ? cantidad(plan.conExtra.n) : 'se alcanzaría hoy'}.` : '';
    b.setAttribute('aria-pressed', String(destino.value === b.value));
    b.setAttribute('aria-label', `${textoMeta(p.m, false)} ${texto}. ${b.title}. ${entero(p.m)} sats.${hablado}`);
    if (plazo.textContent !== texto) plazo.textContent = texto;
  }
}

const valorExtra = () => (extra.value === '' && !extra.validity.badInput ? 0 : extra.valueAsNumber);
/** «Sin extra», y la extra igual o doble que el aporte. */
function atajos(x) {
  const dolares = unidad.value === 'usd', monto = aporte.valueAsNumber, paso = dolares ? 100 : 1, valido = Number.isFinite(monto) && monto > 0 && aporte.validity.valid;
  for (const [i, id] of ['ap-sin-extra', 'ap-igual', 'ap-doble'].entries()) {
    const b = $(id), valor = i ? (Math.round(monto * paso) * i) / paso : 0;
    b.disabled = i > 0 && (!valido || !Number.isSafeInteger(Math.round(valor * paso)));
    b.setAttribute('aria-pressed', String(!b.disabled && valor === x));
    if (i) b.textContent = b.disabled ? ['Igual', 'Doble'][i - 1] : dolares ? usd(valor).replace(/\.00$/, '') : `${entero(valor)} sats`;
    b.value = b.disabled ? '' : String(valor);
  }
}

function dice(llegada, razon, supuesto) {
  // Es una región que se lee al cambiar: solo se toca si dice otra cosa.
  for (const [id, texto] of [['ap-llegada', llegada], ['ap-razon', razon], ['ap-supuesto', supuesto]]) if ($(id).textContent !== texto) $(id).textContent = texto;
}
function calcular() {
  const m = Number(destino.value), falta = m - R.sats, dolares = unidad.value === 'usd', x = valorExtra();
  const p = rutaCercana().paradas.find((q) => q.m === m);
  $('ap-meta').textContent = p ? `${lugarDeParada(p).nombre} · ${textoMeta(m)}` : textoMeta(m);
  atajos(x);
  if (dolares && !S.precio) {
    pintarParadas(null);
    dice('Dólares sin cotización', 'Para simular sin precio, elige sats.', 'La simulación no se guarda.');
    return;
  }
  const supuesto = `${dolares ? `Precio fijo${S.viejo || S.errorPrecio ? ' sin actualizar' : ''}, sats redondeados hacia abajo. ` : ''}Primer aporte dentro de un periodo. Sin ventas ni comisiones. No se guarda.`;
  const datos = { importe: aporte.valueAsNumber, unidad: unidad.value, cada: cada.value }, escenario = { ...datos, adicional: x }, plan = compararAportes(falta, escenario, S.precio);
  pintarParadas(plan ? escenario : null);
  if (!plan) {
    const esExtra = x !== 0 && compararAportes(falta, datos, S.precio);
    dice(esExtra ? 'Revisa la extra' : 'Elige un aporte', esExtra ? (dolares ? 'Usa un importe positivo con hasta dos decimales o deja el campo vacío.' : 'Usa sats enteros o deja el campo vacío.')
      : dolares ? 'Usa como máximo dos decimales y el equivalente de al menos un sat.' : 'El aporte debe ser un número entero de sats mayor que cero.', supuesto);
    return;
  }
  const { n, fecha, aporte: porVez } = plan.conExtra, habitual = `${entero(porVez)} sats ${{ 'dos-semanas': 'cada 14 días', mes: 'al mes', semana: 'por semana' }[cada.value]}`;
  dice(n === 0 ? 'La extra de hoy bastaría' : fecha ? `Hacia el ${fechaHablada(fecha)}` : 'Más de cinco años',
    !plan.extra ? `${habitual} · ${cantidad(n)} en total.` : n === 0 ? `${entero(plan.extra)} sats en un solo aporte.` : `${entero(plan.extra)} sats hoy y ${cantidad(n)} de ${habitual}.`, supuesto);
}

function pintar() {
  const lista = metasDeMontana([...rutaCercana().paradas.map((p) => p.m), pedida]);
  if (!lista.length) return;
  if (lista.join() !== metas) { metas = lista.join(); ponerMetas(destino, lista); }
  calcular();
}
function prepararAporte() {
  const suyo = borradores.get(unidad.value), dolares = unidad.value === 'usd';
  extra.step = aporte.min = aporte.step = dolares ? '0.01' : '1';
  extra.inputMode = aporte.inputMode = dolares ? 'decimal' : 'numeric';
  aporte.value = suyo?.aporte ?? '';
  extra.value = suyo?.extra ?? '';
  aporte.placeholder = dolares ? '0.00' : '0';
}
/** Empieza con el aporte de siempre y la próxima parada, o con la meta que se eligió en «Tus metas». */
export function abrir(m = 0) {
  if (!puertaAbierta('aportes')) return;
  if (!listo) {
    listo = true;
    const { ritmo } = rutaCercana(), enDolares = ritmo?.aporteUSD > 0 && S.precio && !S.viejo && !S.errorPrecio;
    unidad.value = enDolares ? 'usd' : 'sats';
    cada.value = ritmo?.frecuencia ?? 'semana';
    prepararAporte();
    if (ritmo) aporte.value = String(enDolares ? ritmo.aporteUSD : ritmo.aporteSats);
  }
  if (m) pedida = m;
  pintar();
  if (m) { destino.value = String(m); calcular(); }
}
document.addEventListener('libro:puerta', () => {
  if (!listo || puertaAbierta('aportes')) return;
  listo = false;
  metas = dibujadas = '';
  pedida = 0;
  borradores.clear();
  aporte.value = extra.value = '';
  dice('', '', ''); // al reabrir no se lee el resultado de la vez anterior
  $('ap-detalle').open = false;
  for (const n of [destino, comparar]) n.replaceChildren();
});
document.addEventListener('libro:tramo', () => { if (listo) pintar(); });

destino.addEventListener('change', calcular);
comparar.addEventListener('click', (e) => {
  const b = /** @type {HTMLElement} */ (e.target).closest('button');
  if (!b) return;
  destino.value = b.value;
  calcular();
});
unidad.addEventListener('change', () => { prepararAporte(); calcular(); });
cada.addEventListener('change', calcular);
/** La propuesta inicial no es una edición: solo se guarda lo escrito o elegido. */
function editado() {
  borradores.set(unidad.value, { aporte: aporte.value, extra: extra.value });
  calcular();
}
for (const n of [aporte, extra]) n.addEventListener('input', editado);
$('ap-atajos').addEventListener('click', (e) => {
  const b = /** @type {HTMLElement} */ (e.target).closest('button');
  if (!b || b.disabled) return;
  extra.value = b.id === 'ap-sin-extra' ? '' : b.value;
  editado();
});
