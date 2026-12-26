// La cotización y los cierres diarios llegan de consultas distintas.
// El indicador sigue la hora del dato aunque se repita la misma cifra.
import { $, S, avisoPrecio } from './estado.js';
import { haceCuanto, hora } from './calculos-portada.js';

export function pintarSenales() {
  const tab = $('principal').dataset.pestana;
  if (document.documentElement.hasAttribute('data-tv') || (tab && tab !== 'graficos' && !$('d-grafico').open)) return; // en la tele lo dice su letrero
  const ahora = Date.now();
  const conHora = S.precio && Number.isFinite(S.precioTs) && S.precioTs > 0;
  const estado = avisoPrecio(ahora) || (conHora ? 'En línea' : 'Consultando precio');
  const hace = conHora ? haceCuanto(S.precioTs, ahora) : '';
  const edad = estado !== 'En línea' && hace === 'ahora' ? hora(S.precioTs) : hace;
  const horaDelDato = conHora ? `Precio de BTC de las ${hora(S.precioTs)}` : '';
  const historia = S.histEstado !== 'ok' ? '' : S.histError ? 'Histórico sin actualizar'
    : S.histPendiente ? 'Histórico parcial' : '';
  for (const id of ['g-senal', 'dg-senal']) {
    const aviso = $(id);
    const texto = [estado, conHora && S.fuente, edad, historia].filter(Boolean).join(' · ');
    if (aviso.textContent !== texto) aviso.textContent = texto;
    aviso.toggleAttribute('data-conectado', estado === 'En línea');
    if (aviso.title !== horaDelDato) aviso.title = horaDelDato;
  }
}
