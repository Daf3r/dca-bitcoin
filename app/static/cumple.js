import { farolCumple } from './arte.js';
import { avisar } from './avisar.js';
import { edicion } from './edicion.js';
import { textoCumpleFecha } from './lib.js';
import { $, S, api } from './estado.js';
import { pintar } from './pintar.js';
import { pintarSaludo } from './cuenta.js';

// Mi cumpleaños (campamento 15B, idea 49): cada persona pone el suyo (mes y día). Ese día el libro la saluda y la montaña enciende un farol
// con su inicial. Es opcional y se puede quitar. Lo ve toda la familia (solo nombre, mes y día).
const dlg = $('d-cumple');
const editor = edicion(dlg);
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const sel = (id, opciones) => { for (const [v, t] of opciones) { const o = document.createElement('option'); o.value = v; o.textContent = t; $(id).append(o); } };
sel('cu-mes', MESES.map((m, i) => [String(i + 1).padStart(2, '0'), m]));
sel('cu-dia', Array.from({ length: 31 }, (_, i) => [String(i + 1).padStart(2, '0'), String(i + 1)]));

/** El texto del botón de «Tu cuenta». */
// 409 · Se guarda un aniversario, sin año. Febrero siempre permite el 29.
// Las opciones conservan sus valores para el teclado y el selector de iOS.
function ajustarDias() {
  const mes = Number($('cu-mes').value);
  const dias = mes === 2 ? 29 : [4, 6, 9, 11].includes(mes) ? 30 : 31;
  const dia = $('cu-dia');
  const imposible = Number(dia.value) > dias;
  if (imposible) dia.value = '';
  for (const opcion of dia.options) opcion.disabled = Number(opcion.value) > dias;
  $('cu-error').textContent = imposible ? `Elige un día del 1 al ${dias} para ${MESES[mes - 1]}.` : '';
}
$('cu-mes').addEventListener('change', ajustarDias);
$('cu-dia').addEventListener('change', ajustarDias);
dlg.addEventListener('close', () => {
  if (!dlg.open) $('cu-farol').replaceChildren();
});

export const etiquetaCumple = () => (S.cumple ? `Mi cumpleaños: ${textoCumpleFecha(S.cumple)}` : 'Mi cumpleaños: sin poner');

export function abrirCumple() {
  const [m, d] = S.cumple ? S.cumple.split('-') : ['', ''];
  $('cu-mes').value = m;
  $('cu-dia').value = d;
  $('cu-quitar').hidden = !S.cumple;
  ajustarDias();
  const inicial = [...(S.usuario ?? '').trim()][0]?.toUpperCase() ?? '✦';
  $('cu-farol').innerHTML = farolCumple({ inicial, x: 24, y: 41 });
  editor.abrir();
}
function guardar(cumple) {
  editor.enviar(async () => {
    const r = await api('/api/yo/cumple', { metodo: 'PUT', cuerpo: { cumple } });
    S.cumple = r.cumple;
    S.cumples = await api('/api/cumples').catch(() => {
      const otros = S.cumples.filter(c => c.nombre !== S.usuario);
      if (r.cumple) otros.push({ nombre: S.usuario, cumple: r.cumple });
      return otros;
    });
  }, () => {
    $('cu-quitar').hidden = !S.cumple;
    pintarSaludo();
    pintar({ montana: true });
    avisar(S.cumple ? `Listo: tu cumpleaños es el ${textoCumpleFecha(S.cumple)}.` : 'Cumpleaños quitado.', null, true);
  }, !cumple);
}
$('f-cumple').addEventListener('submit', (e) => {
  e.preventDefault();
  const m = $('cu-mes').value, d = $('cu-dia').value;
  if (!m || !d) {
    $('cu-error').textContent = 'Elige el mes y el día.';
    $(m ? 'cu-dia' : 'cu-mes').focus();
    return;
  }
  guardar(`${m}-${d}`);
});
$('cu-quitar').addEventListener('click', () => guardar(null));
$('cu-cancelar').addEventListener('click', () => dlg.close());
