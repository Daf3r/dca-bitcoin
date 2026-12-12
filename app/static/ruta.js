// El mapa solo consulta el libro. Un ensayo vive en el diálogo y se
// descarta al cerrarlo. Escribir una carta usa el flujo habitual de sellado.
import { $, R, S, esAdmin } from './estado.js';
import { distanciaMeta, entero, etapasFuturas, fechaHablada, haceCuanto, nombreHito, rangoEtapa, simularAportes, usd } from './lib.js';
import { panoramaRuta } from './arte-ruta.js';
import { escribirCarta } from './capsulas.js';

const ventana = $('d-ruta'), destino = $('ru-destino'), escena = $('ru-paisaje');
const aporte = $('ru-aporte'), unidad = $('ru-unidad'), cada = $('ru-cada');
const maximo = 21_000_000 * 1e8;
const textoMeta = (m) => m >= 1e8 ? nombreHito(m) : `${nombreHito(m)} sats`;
let simulando = false, objetivos = [], clave = '';
const enVista = new IntersectionObserver(([e]) => {
  escena.toggleAttribute('data-visible', e.isIntersecting && ventana.open);
}, { root: $('ru-contenido') });

function metas() {
  // Mantener al alcance la cumbre y su primera etapa siguiente. Al cruzar
  // 1 BTC, R.meta salta a la próxima potencia sin reiniciar la escala.
  const cima = Math.max(1e8, R.meta);
  const lista = [...new Set([...etapasFuturas(R.sats, 9), R.meta, cima, cima * 1.25])]
    .filter((m) => m > R.sats && m <= maximo).sort((a, b) => a - b);
  if (lista.join() === objetivos.join()) return;
  const previo = Number(destino.value);
  objetivos = lista;
  destino.replaceChildren(...lista.map((meta) => new Option(textoMeta(meta), String(meta))));
  if (lista.includes(previo)) destino.value = String(previo);
}

function dibujar(meta, avance) {
  const nivel = meta >= 1e8 ? 'cima' : meta >= 1e6 ? 'sierra' : 'bosque';
  const id = `${meta}-${avance}`;
  if (clave === id) return;
  if (escena.dataset.nivel !== nivel || !escena.firstChild) {
    escena.dataset.nivel = nivel;
    escena.innerHTML = panoramaRuta(nivel);
  }
  clave = id;
  const trazo = escena.querySelector('.ru-trazo');
  trazo.setAttribute('stroke-dasharray', `${avance * 100} 100`);
  const punto = trazo.getPointAtLength(trazo.getTotalLength() * avance);
  escena.querySelector('.ru-pos').setAttribute('transform', `translate(${punto.x} ${punto.y})`);
}

function ritmo(falta) {
  const salida = (llegada, razon, supuesto) => {
    if ($('ru-llegada').textContent !== llegada) $('ru-llegada').textContent = llegada;
    if ($('ru-razon').textContent !== razon) $('ru-razon').textContent = razon;
    $('ru-supuesto').textContent = supuesto;
  };
  if (!simulando) {
    const base = 'El ritmo usa los últimos 182 días. Resta ventas y gastos y excluye compras extra.';
    if (!R.satsMes) {
      salida('Aún sin ritmo estable', 'El cálculo necesita al menos tres compras habituales y un saldo neto positivo en ese periodo.', base);
      return;
    }
    const t = falta / R.satsMes;
    const plazo = t < 1 ? 'Menos de un mes' : t > 60 ? 'Más de cinco años' : `Unos ${Math.round(t)} meses`;
    salida(t >= 1 && Math.round(t) === 1 ? 'Alrededor de un mes' : plazo, `Si se mantienen ${entero(R.satsMes)} sats netos al mes.`, base);
    return;
  }
  const dolares = unidad.value === 'usd';
  const supuesto = `Primer aporte dentro de un periodo. ${dolares ? 'Precio fijo de BTC y sats redondeados hacia abajo. ' : ''}Sin ventas ni comisiones. La simulación no se guarda.`;
  if (dolares && !S.precio) {
    salida('Dólares sin cotización', 'Para simular sin precio, elige sats.', supuesto);
    return;
  }
  const plan = simularAportes(falta, aporte.valueAsNumber, unidad.value, S.precio, cada.value);
  if (!plan) {
    salida('Elige un aporte', dolares ? 'Usa como máximo dos decimales y el equivalente de al menos un sat.' : 'El aporte debe ser un número entero de sats mayor que cero.', supuesto);
    return;
  }
  const cuando = plan.fecha ? `Hacia el ${fechaHablada(plan.fecha)}` : 'Más de cinco años';
  const veces = plan.n === 1 ? '1 aporte' : `${entero(plan.n)} aportes`;
  const frecuencia = { 'dos-semanas': 'cada 14 días', mes: 'al mes', semana: 'por semana' }[cada.value];
  salida(cuando, `${entero(plan.aporte)} sats ${frecuencia} · ${veces} en total.`, supuesto);
}

export function actualizarRuta() {
  if (!ventana.open) return;
  metas();
  if (!objetivos.length) { ventana.close(); return; }
  const m = Number(destino.value);
  const d = distanciaMeta(R.sats, m, S.precio);
  $('ru-prev').disabled = destino.selectedIndex === 0;
  $('ru-sig').disabled = destino.selectedIndex === objetivos.length - 1;
  $('ru-rango').textContent = m === R.etapa ? 'Próxima etapa' : rangoEtapa(m) === 'campamento' ? 'Cumbre' : 'Etapa futura';
  $('ru-saldo').textContent = `${entero(R.sats)} de ${entero(m)} sats`;
  $('ru-pct').textContent = `${d.avance > 0 && d.avance < .01 ? '<1' : Math.floor(d.avance * 100)}% de la meta`;
  $('ru-cantidad').textContent = `Faltan ${entero(d.falta)} sats`;
  $('ru-btc').textContent = `${d.btc} BTC`;
  $('ru-usd').textContent = d.dolares == null ? 'Sin precio en USD' : d.dolares > 0 && d.dolares < .01 ? '< $0.01' : `≈ ${usd(d.dolares)}`;
  const aviso = S.viejo || S.errorPrecio ? 'Última cotización, sin actualizar' : 'Precio de referencia';
  $('ru-precio').textContent = d.dolares == null ? 'La ruta en sats sigue disponible sin cotización.' : `${aviso} · ${usd(S.precio)} por BTC · ${S.fuente} · ${haceCuanto(S.precioTs)}`;
  $('ru-carta').hidden = !esAdmin();
  dibujar(m, d.avance);
  ritmo(d.falta);
}

function modo(simular) {
  simulando = simular;
  $('ru-ajustes').hidden = !simular;
  $('ru-probar').setAttribute('aria-pressed', String(simular));
  $('ru-real').setAttribute('aria-pressed', String(!simular));
  actualizarRuta();
}

function prepararAporte() {
  const dolares = unidad.value === 'usd';
  aporte.min = aporte.step = dolares ? '0.01' : '1';
  aporte.inputMode = dolares ? 'decimal' : 'numeric';
  aporte.value = '';
  aporte.placeholder = dolares ? '0.00' : '0';
}

$('t-ruta').addEventListener('click', () => {
  unidad.value = 'sats';
  cada.value = 'mes';
  prepararAporte();
  if (R.satsMes) aporte.value = String(Math.max(1, Math.round(R.satsMes)));
  ventana.showModal();
  modo(false);
  $('ru-contenido').scrollTop = 0;
  enVista.observe(escena);
});
$('ru-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  enVista.disconnect();
  escena.removeAttribute('data-visible');
  escena.replaceChildren();
  destino.replaceChildren();
  objetivos = [];
  clave = '';
  aporte.value = '';
  for (const id of ['ru-llegada', 'ru-razon', 'ru-precio', 'ru-saldo', 'ru-pct', 'ru-cantidad', 'ru-btc', 'ru-usd']) $(id).textContent = '';
});
destino.addEventListener('change', actualizarRuta);
for (const [id, paso] of [['ru-prev', -1], ['ru-sig', 1]]) {
  $(id).addEventListener('click', () => {
    destino.selectedIndex += paso;
    actualizarRuta();
    if ($(id).disabled) destino.focus({ preventScroll: true });
  });
}
$('ru-real').addEventListener('click', () => modo(false));
$('ru-probar').addEventListener('click', () => modo(true));
unidad.addEventListener('change', () => { prepararAporte(); actualizarRuta(); });
cada.addEventListener('change', actualizarRuta);
aporte.addEventListener('input', actualizarRuta);
$('ru-carta').addEventListener('click', () => {
  if (esAdmin() && Number(destino.value) > R.sats) escribirCarta(Number(destino.value));
});
