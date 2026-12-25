import { avisar } from './avisar.js';
import { edicion } from './edicion.js';
import { nombreHito } from './lib.js';
import { $, S, api } from './estado.js';
import { pintar } from './pintar.js';
import { alIrse } from './ventanas.js';

// Mensaje en la bandera (campamento 15A, idea 16): el dueño deja una frase en cada campamento y sale al tocar esa bandera. Los demás
// la ven cuando el campamento ya se alcanzó; antes, el servidor ni siquiera la manda (es una sorpresa). Aquí solo se escribe y se borra.
const dlg = $('d-mensaje');
const editor = edicion(dlg);
let hito = null;
const nombre = (m) => (m >= 1e8 ? nombreHito(m) : `${nombreHito(m)} sats`);
const contar = () => { $('msg-cuenta').textContent = `${$('msg-texto').value.length} de 160`; };
$('msg-texto').addEventListener('input', () => {
  contar();
  $('msg-texto').removeAttribute('aria-invalid');
  $('msg-error').textContent = '';
});
dlg.addEventListener('close', () => {
  if (!dlg.open) alIrse(dlg, () => { $('msg-texto').value = ''; $('msg-cuenta').textContent = ''; });
});

/** Abre el cuadro para escribir (o cambiar) el mensaje del campamento `m`. */
export function abrirMensaje(m) {
  hito = m;
  const actual = S.mensajes.find((x) => x.hito === m)?.texto ?? '';
  $('msg-t').textContent = `Campamento ${nombre(m)}`;
  $('msg-ayuda').textContent = 'Al llegar, tu familia podrá leer el mensaje al tocar la bandera.';
  $('msg-texto').removeAttribute('aria-invalid');
  $('msg-texto').value = actual;
  $('msg-borrar').hidden = !actual;
  $('msg-error').textContent = '';
  contar();
  editor.abrir();
  $('msg-texto').focus();
}
function enviar(texto) {
  const destino = hito;
  editor.enviar(async () => {
    const r = await api(`/api/mensajes/${destino}`, { metodo: 'PUT', cuerpo: { texto } });
    S.mensajes = await api('/api/mensajes').catch(() => {
      const lista = S.mensajes.filter(m => m.hito !== destino);
      if (r.texto) lista.push({ hito: destino, texto: r.texto, por: S.usuario, sellado: false });
      return lista.sort((a, b) => a.hito - b.hito);
    });
    return r;
  }, r => {
    $('msg-borrar').hidden = !S.mensajes.some(m => m.hito === hito && m.texto);
    pintar({ montana: true });
    avisar(r.texto ? `Mensaje guardado en el campamento ${nombre(destino)}.` : 'Mensaje quitado.', null, true);
  }, !texto);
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
