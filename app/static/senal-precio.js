// La cotización y los cierres diarios llegan de consultas distintas.
// El indicador sigue la hora del dato aunque se repita la misma cifra.
import { $, S, avisoPrecio } from './estado.js';
import { haceCuanto, hora } from './calculos-portada.js';

let resumenTira = '';
export function pintarSenales(tira = '') {
  if (tira) resumenTira = tira;
  const tv = document.documentElement.hasAttribute('data-tv');
  const tab = $('principal').dataset.pestana;
  if (!tv && tab && tab !== 'graficos' && !$('d-grafico').open) return;
  const ahora = Date.now();
  const conHora = S.precio && Number.isFinite(S.precioTs) && S.precioTs > 0;
  const estado = avisoPrecio(ahora) || (conHora ? 'En línea' : 'Consultando precio');
  const hace = conHora ? haceCuanto(S.precioTs, ahora) : '';
  const edad = estado !== 'En línea' && hace === 'ahora' ? hora(S.precioTs) : hace;
  const horaDelDato = conHora ? `Precio de BTC de las ${hora(S.precioTs)}` : '';
  const historia = S.histEstado !== 'ok' ? '' : S.histError ? 'Histórico sin actualizar'
    : S.histPendiente ? 'Histórico parcial' : '';
  if (tv && resumenTira) {
    const grafica = $('tv-sismo');
    const rotulo = `Tira del precio de BTC desde la medianoche: ${estado === 'En línea' ? 'ahora' : 'último dato'} ${resumenTira}`;
    if (grafica.getAttribute('aria-label') !== rotulo) grafica.setAttribute('aria-label', rotulo);
  }
  for (const id of tv ? ['sm-senal'] : ['g-senal', 'dg-senal']) {
    const aviso = $(id);
    const texto = [estado, !tv && conHora && S.fuente, edad, !tv && historia].filter(Boolean).join(' · ');
    if (aviso.textContent !== texto) aviso.textContent = texto;
    aviso.toggleAttribute('data-conectado', estado === 'En línea');
    if (aviso.title !== horaDelDato) aviso.title = horaDelDato;
  }
}
