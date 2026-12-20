import { avisar } from './avisar.js';
import { nombreHito } from './lib.js';
import { $, S, api } from './estado.js';
import { pintar } from './pintar.js';

// Mensaje en la bandera (campamento 15A, idea 16): el dueño deja una frase en cada campamento y sale al tocar esa bandera. Los demás
// la ven cuando el campamento ya se alcanzó; antes, el servidor ni siquiera la manda (es una sorpresa). Aquí solo se escribe y se borra.
const dlg = $('d-mensaje');
let turno = 0;
let hito = null;
const nombre = (m) => (m >= 1e8 ? nombreHito(m) : `${nombreHito(m)} sats`);
const contar = () => { $('msg-cuenta').textContent = `${$('msg-texto').value.length} de 160`; };
$('msg-texto').addEventListener('input', () => {
  contar();
  $('msg-texto').removeAttribute('aria-invalid');
  $('msg-error').textContent = '';
});
dlg.addEventListener('close', () => {
  if (dlg.open) return;
  $('msg-texto').value = '';
  $('msg-cuenta').textContent = '';
});

/** Abre el cuadro para escribir (o cambiar) el mensaje del campamento `m`. */
export function abrirMensaje(m) {
  hito = m;
  turno++;
  const actual = S.mensajes.find((x) => x.hito === m)?.texto ?? '';
  $('msg-t').textContent = `Campamento ${nombre(m)}`;
  $('msg-ayuda').textContent = 'Al llegar, tu familia podrá leer el mensaje al tocar la bandera.';
  $('msg-texto').removeAttribute('aria-invalid');
  $('msg-texto').value = actual;
  $('msg-borrar').hidden = !actual;
  $('msg-error').textContent = '';
  contar();
  dlg.showModal();
  $('msg-texto').focus();
}
async function enviar(texto) {
  if ($('msg-guardar').disabled) return;
  const destino = hito, edicion = turno;
  $('msg-guardar').disabled = $('msg-borrar').disabled = true;
  try {
    const r = await api(`/api/mensajes/${destino}`, { metodo: 'PUT', cuerpo: { texto } });
    S.mensajes = await api('/api/mensajes').catch(() => {
      const lista = S.mensajes.filter(m => m.hito !== destino);
      if (r.texto) lista.push({ hito: destino, texto: r.texto, por: S.usuario, sellado: false });
      return lista.sort((a, b) => a.hito - b.hito);
    });
    if (turno === edicion) dlg.close();
    pintar({ montana: true });
    avisar(r.texto ? `Mensaje guardado en el campamento ${nombre(destino)}.` : 'Mensaje quitado.', null, true);
  } catch (err) {
    if (turno === edicion && dlg.open) $('msg-error').textContent = err.message;
    else avisar(err.message, null, true);
  } finally {
    $('msg-guardar').disabled = $('msg-borrar').disabled = false;
  }
}
$('f-mensaje').addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = $('msg-texto').value.trim();
  if (!texto) {
    $('msg-error').textContent = $('msg-borrar').hidden ? 'Escribe un mensaje.' : 'Escribe un mensaje o pulsa «Quitar».';
    $('msg-texto').setAttribute('aria-invalid', 'true');
    $('msg-texto').focus();
    return;
  }
  enviar(texto);
});
$('msg-borrar').addEventListener('click', () => enviar(''));
$('msg-cancelar').addEventListener('click', () => dlg.close());
// La tarjeta del campamento (montana.js) avisa con este evento: la montaña no importa nada de la app.
document.addEventListener('libro:mensaje', (e) => abrirMensaje(e.detail.hito));
