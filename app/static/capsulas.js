import { avisar } from './avisar.js';
import { edicion } from './edicion.js';
import { etapasFuturas, fechaLarga, hoyISO, mananaISO, sumarDias, textoApertura, textoMeta } from './lib.js';
import { dfHoy } from './calculos-portada.js';
import { TOPE_SATS } from './rumbo.js';
import { cartaAbierta, cartaSellada } from './arte-sellos.js';
import { osito } from './ositos.js';
import { cumpleDeHoy } from './pintar.js';
import { $, R, S, api, reducido, rutaCercana, vozLibro } from './estado.js';
import { alIrse } from './ventanas.js';

// Cartas para el futuro (campamentos 15A y 573): cada quien escribe la suya, con lacre, y se abre sola en una fecha o al llegar a una etapa. Toda la
// familia la ve abrirse. El texto de una carta sellada **nunca llega a la página**, tampoco a la de quien la escribió (lo guarda el servidor hasta su
// momento), y solo esa persona puede anularla. En el valle están en un cofre, bajo la ceiba (valle3d/fuente/cofre.js).
// Igual que la línea de Historia, la carta se fecha en el día del libro.
const escritaEl = c => fechaLarga(dfHoy.format((c.creado ?? 0) * 1000));
const CLAVE_LEIDAS = 'libro.capsulas.leidas';
const leidas = () => { try { return new Set(JSON.parse(localStorage.getItem(CLAVE_LEIDAS) ?? '[]')); } catch { return new Set(); } };
const marcarLeida = (id) => { try { localStorage.setItem(CLAVE_LEIDAS, JSON.stringify([...leidas().add(id)])); } catch { /* vale para esta visita */ } };
const nodo = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto != null) e.textContent = texto; return e; };

let puestas = '';
export function pintarCapsulas() {
  const caja = $('capsulas'), lista = $('cap-lista');
  const hay = S.capsulas.length > 0;
  caja.hidden = !S.cargado || !R?.nCompras;
  $('cap-nueva').hidden = false;
  $('cap-pista').hidden = hay;
  // (Campamentos 26 y 28) La invitación lleva al grande con su sobre lacrado; se vuelve a dibujar solo si cambia el gorrito del cumpleaños.
  const pista = $('cap-pista'), ya = pista.querySelector('.oso-ilu'), cumple = cumpleDeHoy();
  if (!pista.hidden && (!ya || (ya.dataset.lleva === 'cumple') !== cumple)) { ya?.remove(); pista.insertAdjacentHTML('afterbegin', osito('sobre', { tam: 72, cumple })); }
  lista.textContent = '';
  $('dia-cartas').hidden = caja.hidden;
  const vistas = leidas();
  colocarCartas(S.capsulas.some((c) => c.abierta && c.texto && !vistas.has(c.id)));
  for (const c of S.capsulas) {
    const li = nodo('li', `cap-item ${c.abierta ? 'abierta' : 'sellada'}`);
    li.dataset.id = c.id;
    const arte = nodo('div', 'cap-arte');
    arte.setAttribute('aria-hidden', 'true');
    arte.innerHTML = c.abierta ? cartaAbierta() : cartaSellada(c);
    const cuerpo = nodo('div', 'cap-cuerpo');
    if (c.abierta) {
      const nueva = c.texto && !vistas.has(c.id);
      cuerpo.append(nodo('b', null, `Carta de ${c.autor}, del ${escritaEl(c)}`));
      if (nueva) cuerpo.append(nodo('span', 'cap-nueva', 'Nueva'));
      const b = nodo('button', 'secundario', 'Leer la carta');
      b.type = 'button';
      b.dataset.leer = c.id;
      cuerpo.append(b);
    } else {
      cuerpo.append(nodo('b', null, c.mia ? 'Tu carta, sellada' : `Una carta de ${c.autor}, sellada`), nodo('small', null, textoApertura(c)));
      if (c.mia) {
        const l = nodo('button', 'enlace', 'Anular');
        l.type = 'button';
        l.dataset.anular = c.id;
        cuerpo.append(l);
      }
    }
    li.append(arte, cuerpo);
    lista.append(li);
  }
  const ahora = S.capsulas.map((c) => `${c.id}${c.abierta}`).join();
  if (ahora !== puestas) window.dispatchEvent(new Event('libro:cartas')); // el cofre del valle (paisaje-3d.js)
  puestas = ahora;
}
/** (573) Desde el cofre del valle: la carta que se acaba de abrir, si está sin leer; si no, la lista, con el foco en su título. */
export function verCartas() {
  const vistas = leidas(), nueva = S.capsulas.findLast((c) => c.abierta && c.texto && !vistas.has(c.id)), t = $('t-capsulas');
  abrirCartas(true);
  t.tabIndex = -1;
  $('capsulas').scrollIntoView({ block: 'center', behavior: 'instant' });
  t.focus({ preventScroll: true });
  if (nueva) abrirCarta(nueva.id);
}

/** (502) Una carta sin leer sale bajo la parada y la semana; leída, vive detrás del botón «Cartas» del Diario y se abre justo debajo de él.
 *  Se muda el nodo, así el orden del teclado es el que se ve. Si el foco está dentro, espera al siguiente repintado. */
function colocarCartas(nueva) {
  const caja = $('capsulas'), lado = document.querySelector('.res-lado');
  if (caja.contains(document.activeElement)) return;
  if (nueva) { if (lado.nextElementSibling !== caja) lado.after(caja); }
  else if ($('diario').nextElementSibling !== caja) $('diario').after(caja);
}
function abrirCartas(si) {
  $('capsulas').toggleAttribute('data-abiertas', si);
  $('dia-cartas').setAttribute('aria-expanded', String(si));
}
$('dia-cartas').addEventListener('click', () => {
  const abrir = !$('capsulas').hasAttribute('data-abiertas');
  abrirCartas(abrir);
  if (abrir) $('capsulas').scrollIntoView({ block: 'nearest', behavior: 'instant' });
});

// ------------------------------------------------------------ leer una carta abierta
const dCarta = $('d-carta');
/** Sella una carta (y la repinta); devuelve la que creó el servidor. */
async function sellar(cuerpo, ruta = '/api/capsulas') {
  const c = await api(ruta, { metodo: 'POST', ...(cuerpo && { cuerpo }) });
  S.capsulas = await api('/api/capsulas').catch(() => [...S.capsulas, c]);
  pintarCapsulas();
  return c;
}
async function anular(id) {
  await api(`/api/capsulas/${id}`, { metodo: 'DELETE' });
  S.capsulas = await api('/api/capsulas').catch(() => S.capsulas.filter(c => c.id !== id));
  pintarCapsulas();
}
$('cap-lista').addEventListener('click', async (e) => {
  const leer = e.target.closest('button[data-leer]');
  const quitar = e.target.closest('button[data-anular]');
  if (leer) abrirCarta(Number(leer.dataset.leer));
  if (quitar && !quitar.disabled) {
    const c = S.capsulas.find((x) => x.id === Number(quitar.dataset.anular));
    if (!c) return;
    quitar.disabled = true;
    try {
      await anular(c.id);
      // Deshacer = el servidor sella otra igual, sin que el texto viaje (una carta anulada sigue en la base, pero no se «desanula»).
      avisar('Carta anulada.', () => sellar(null, `/api/capsulas/${c.id}/sellar`)
        .then(() => avisar('Carta sellada otra vez.', null, true)).catch((err) => avisar(err.message, null, true)), true, { etiqueta: 'Deshacer', ms: 8000 });
    } catch (err) { avisar(err.message, null, true); }
    finally { quitar.disabled = false; }
  }
});
export function abrirCarta(id) {
  const c = S.capsulas.find((x) => x.id === id);
  if (!c?.abierta || !c.texto) return;
  const primera = !leidas().has(id);
  $('carta-de').textContent = `De ${c.autor}, escrita el ${escritaEl(c)}`;
  $('carta-texto').textContent = c.texto; // con textContent: la carta es texto, nunca HTML
  $('carta-arte').innerHTML = cartaAbierta({ abriendo: primera && !reducido() });
  dCarta.classList.toggle('abriendo', primera && !reducido());
  marcarLeida(id);
  // Conservar el botón para que el diálogo pueda devolverle el foco al cerrar.
  $('cap-lista').querySelector(`li[data-id="${c.id}"] .cap-nueva`)?.remove();
  $('carta-sello').innerHTML = osito('sobre', { tam: 44 });
  dCarta.showModal();
  dCarta.scrollTop = 0;
}
dCarta.addEventListener('close', () => {
  if (dCarta.open) return;
  alIrse(dCarta, () => { $('carta-de').textContent = $('carta-texto').textContent = ''; });
  // Leída la última nueva, su tarjeta se guarda tras «Cartas»: el foco va a ese botón.
  if (!$('capsulas').checkVisibility() && !$('dia-cartas').hidden) $('dia-cartas').focus({ preventScroll: true });
});
$('carta-ok').addEventListener('click', () => dCarta.close());

// ------------------------------------------------------------ escribir una carta
const dCap = $('d-capsula');
const editor = edicion(dCap, 'Sellando…');
// El servidor acepta 40 × 366 días desde hoy en El Salvador.
const fechaLimite = () => sumarDias(hoyISO(), 40 * 366);
dCap.addEventListener('close', () => {
  if (!dCap.open) alIrse(dCap, () => { $('cap-texto').value = ''; $('cap-cuenta').textContent = ''; });
});
// Un aviso local pertenece a su campo. Corregirlo no anticipa errores de
// los demás ni oculta una respuesta del servidor (límite de cartas, red…).
let campoAviso = '';
function problemaCarta(campo) {
  if (campo === 'cap-texto' && !$('cap-texto').value.trim()) return 'Escribe la carta.';
  if (campo === 'cap-fecha' && cuando() === 'fecha') {
    if (!$('cap-fecha').value) return 'Elige la fecha en que se abre.';
    if ($('cap-fecha').value < mananaISO()) return 'Elige mañana o una fecha posterior.';
    if ($('cap-fecha').value > fechaLimite()) return `Elige como máximo el ${fechaLarga(fechaLimite())}.`;
  }
  return '';
}
function avisoDeCarta(campo = '', enfocar = false) {
  if (campoAviso) $(campoAviso).removeAttribute('aria-invalid');
  const mensaje = problemaCarta(campo);
  campoAviso = mensaje ? campo : '';
  if ($('cap-error').textContent !== mensaje) $('cap-error').textContent = mensaje;
  if (!mensaje) return false;
  $(campo).setAttribute('aria-invalid','true');
  if (enfocar) $(campo).focus();
  return true;
}
function revalidarCarta() {
  if (campoAviso) avisoDeCarta(campoAviso);
}
const contar = () => { $('cap-cuenta').textContent = `${$('cap-texto').value.length.toLocaleString('en-US')} de 1,000`; };
$('cap-texto').addEventListener('input', contar);
$('cap-texto').addEventListener('input', revalidarCarta);
$('cap-fecha').addEventListener('input', revalidarCarta);
const cuando = () => document.querySelector('input[name="cap-cuando"]:checked').value;
function alternarCuando() {
  $('cap-fecha').disabled = cuando() !== 'fecha';
  $('cap-etapa').disabled = cuando() !== 'etapa';
  $('cap-lacre').innerHTML = cartaSellada({abre_sats: cuando() === 'etapa' ? Number($('cap-etapa').value) : null});
  revalidarCarta();
}
for (const r of document.querySelectorAll('input[name="cap-cuando"]')) r.addEventListener('change', alternarCuando);
// 410 · Primero el recorrido vivo. Los hitos comunes y cualquier destino
// que haya elegido siguen disponibles, sin doblar una llegada.
function destinosDeCarta(etapa) {
  const sel = $('cap-etapa');
  sel.replaceChildren();
  const vistos = new Set();
  function grupo(nombre, destinos) {
    const g = document.createElement('optgroup');
    g.label = nombre;
    for (const m of destinos) {
      if (!Number.isSafeInteger(m) || m <= R.sats || m > TOPE_SATS || vistos.has(m)) continue;
      vistos.add(m);
      g.append(new Option(textoMeta(m), String(m)));
    }
    if (g.childElementCount) sel.append(g);
  }
  grupo(vozLibro() ? 'La ruta' : 'Tu ruta', rutaCercana().paradas.map(p => p.m));
  grupo('Otros destinos', [...etapasFuturas(R.sats), etapa]);
  const opcion = document.querySelector('input[name="cap-cuando"][value="etapa"]');
  opcion.disabled = vistos.size === 0;
  if (vistos.has(etapa)) {
    sel.value = String(etapa);
    opcion.checked = true;
  } else {
    document.querySelector('input[name="cap-cuando"][value="fecha"]').checked = true;
  }
}
$('cap-nueva').addEventListener('click', () => escribirCarta());
export function escribirCarta(etapa = null) {
  $('cap-texto').value = '';
  avisoDeCarta();
  $('cap-fecha').min = mananaISO();
  $('cap-fecha').max = fechaLimite();
  $('cap-fecha').value = '';
  destinosDeCarta(etapa);
  alternarCuando();
  contar();
  editor.abrir();
  $('cap-texto').focus();
}
$('cap-cancelar').addEventListener('click', () => dCap.close());
$('f-capsula').addEventListener('submit', (e) => {
  e.preventDefault();
  const cuerpo = { texto: $('cap-texto').value };
  if (cuando() === 'fecha') cuerpo.abre_fecha = $('cap-fecha').value; else cuerpo.abre_sats = Number($('cap-etapa').value);
  if ($('cap-sellar').disabled || avisoDeCarta('cap-texto', true) || avisoDeCarta('cap-fecha', true)) return;
  editor.enviar(() => sellar(cuerpo), c => {
    avisar(`Carta sellada. ${textoApertura(c)}.`, () => anular(c.id).then(() => avisar('Carta anulada.', null, true)).catch((err) => avisar(err.message, null, true)), true, { etiqueta: 'Deshacer', ms: 8000 });
  });
});
