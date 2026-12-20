import { avisar } from './avisar.js';

// 411 · Una respuesta pertenece al borrador que la envió. Mientras viaja se
// puede salir o seguir escribiendo. Nunca cerramos una edición posterior ni
// dejamos que Guardar, Intro y Quitar compitan por la misma escritura.
export function edicion(dlg, progreso = 'Guardando…') {
  const form = dlg.querySelector('form');
  const principal = dlg.querySelector('button[type="submit"]');
  const quitar = dlg.querySelector('[id$="-quitar"], [id$="-borrar"]');
  const cancelar = dlg.querySelector('[id$="-cancelar"], [id$="-cerrar"]');
  const error = form.querySelector('[role="alert"]');
  let version = 0;
  const cambio = () => { version++; };
  form.addEventListener('input', cambio);

  function abrir() {
    cambio();
    if (!dlg.open) dlg.showModal();
  }

  async function enviar(peticion, confirmar, borrando = false) {
    if (principal.disabled || !dlg.open) return;
    const inicio = version;
    const vigente = () => dlg.open && inicio === version;
    const accion = borrando ? quitar : principal;
    const rotulo = accion.firstChild; // conserva el complemento para lectores de pantalla
    const texto = rotulo.nodeValue;
    const cerrar = cancelar.textContent;
    error.textContent = '';
    principal.disabled = true;
    if (quitar) quitar.disabled = true;
    accion.setAttribute('aria-busy', 'true');
    rotulo.nodeValue = borrando ? 'Quitando…' : progreso;
    cancelar.textContent = 'Cerrar';
    try {
      const resultado = await peticion();
      if (vigente()) dlg.close();
      confirmar(resultado);
    } catch (err) {
      if (vigente()) error.textContent = err.message;
      else avisar(err.message, null, true);
    } finally {
      principal.disabled = false;
      if (quitar) quitar.disabled = false;
      accion.removeAttribute('aria-busy');
      rotulo.nodeValue = texto;
      cancelar.textContent = cerrar;
    }
  }

  return { abrir, enviar };
}
