import { archivo } from './arte-archivo.js';
import { $, S, api } from './estado.js';
import { avisar } from './avisar.js';
import { entero, trasladosEfectivos, walletNetoDe } from './lib.js';
import { pintar } from './pintar.js';

// «Tus wallets» (idea 156, solo admin, dentro de «Tus datos»): las wallets además de la principal, con lo que tiene cada una y un botón para
// cambiarle el nombre y archivarla cuando ya no la usas (solo si está vacía: el servidor lo exige). Las wallets nuevas se crean al anotar un
// traslado. Renombrar no toca ningún traslado: se enlazan por id.
let editando = null; // el id de la wallet cuyo nombre se está editando
export function pintarWallets() {
  const activas = S.wallets.filter((w) => !w.archivada);
  // Igual que en Movimientos, también cuentan las compras y ventas directas en cada wallet.
  const efectivos = S.cargado && !S.errorCarga && S.lecturaIntegra ? trasladosEfectivos(S.traslados, S.compras) : null;
  const ul = $('dd-wallets-lista');
  ul.replaceChildren(...activas.map((w) => {
    const li = document.createElement('li');
    li.className = 'sis-fila ses-fila wal-fila';
    li.dataset.wallet = String(w.id);
    if (editando === w.id) {
      li.classList.add('wal-edita');
      const campo = Object.assign(document.createElement('input'), { type: 'text', value: w.nombre, maxLength: 24, autocomplete: 'off', className: 'wal-nombre' });
      campo.setAttribute('aria-label', `Nuevo nombre de la wallet ${w.nombre}`);
      const guardar = Object.assign(document.createElement('button'), { type: 'button', className: 'ses-cerrar', textContent: 'Guardar' });
      const cancelar = Object.assign(document.createElement('button'), { type: 'button', className: 'ses-cerrar', textContent: 'Cancelar' });
      const salir = () => { editando = null; pintarWallets(); };
      const enviar = async () => {
        const nombre = campo.value.trim();
        if (!nombre || nombre === w.nombre) { salir(); return; }
        guardar.disabled = true;
        try {
          const r = await api(`/api/wallets/${w.id}`, { metodo: 'PATCH', cuerpo: { nombre } });
          S.wallets = S.wallets.map((x) => (x.id === w.id ? { ...x, nombre: r.nombre } : x));
          editando = null;
          avisar(`Ahora se llama «${r.nombre}».`, null, true);
          pintar();
        } catch (err) { avisar(`No se pudo cambiar el nombre. ${err.message}`); guardar.disabled = false; return; }
        pintarWallets();
      };
      guardar.addEventListener('click', enviar);
      cancelar.addEventListener('click', salir);
      campo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); enviar(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); salir(); } });
      li.append(campo, guardar, cancelar);
      queueMicrotask(() => { campo.focus(); campo.select(); });
      return li;
    }
    const sats = efectivos ? Math.max(0, walletNetoDe(efectivos, w.id)) : null;
    const cuerpo = document.createElement('span');
    const nombre = document.createElement('b');
    nombre.textContent = w.nombre; // siempre como texto
    const det = document.createElement('small');
    det.textContent = sats === null ? 'Falta comprobar el saldo. Vuelve a Tus datos cuando se actualice el libro.'
      : sats ? `Tiene ${entero(sats)} sats. Para archivarla, anota un traslado al exchange o a otra wallet.` : 'Vacía: se puede archivar.';
    cuerpo.append(nombre, document.createElement('br'), det);
    const ren = Object.assign(document.createElement('button'), { type: 'button', className: 'ses-cerrar', textContent: 'Renombrar' });
    ren.setAttribute('aria-label', `Cambiar el nombre de la wallet ${w.nombre}`);
    ren.addEventListener('click', () => { editando = w.id; pintarWallets(); });
    const b = Object.assign(document.createElement('button'), { type: 'button', className: 'ses-cerrar', textContent: 'Archivar', disabled: sats !== 0 });
    b.setAttribute('aria-label', `Archivar la wallet ${w.nombre}`);
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        await api(`/api/wallets/${w.id}`, { metodo: 'DELETE' });
        S.wallets = S.wallets.map((x) => (x.id === w.id ? { ...x, archivada: true } : x));
        avisar('Wallet archivada. Sus traslados quedan en la lista.', null, true);
        pintar();
      } catch (err) { avisar(`No se pudo archivar. ${err.message}`); }
      const seguir = !document.activeElement || document.activeElement === document.body || li.contains(document.activeElement);
      pintarWallets();
      if (seguir) ul.querySelector(`[data-archivada="${w.id}"] button, [data-wallet="${w.id}"] button:last-child`)?.focus();
    });
    const acciones = Object.assign(document.createElement('span'), { className: 'wal-acciones' });
    acciones.append(ren, b);
    li.append(cuerpo, acciones);
    return li;
  }));
  if (!activas.length) {
    ul.append(Object.assign(document.createElement('li'), { className: 'vacio', textContent: S.wallets.length ? 'Todas tus wallets extra están archivadas.' : 'Todavía no tienes otras wallets.' }));
    ul.firstElementChild.insertAdjacentHTML('afterbegin', archivo('wallet'));
  }
  // Una anulación antigua pudo devolver saldo a una wallet que ya estaba
  // archivada. Se recupera por su id, sin alterar ningún movimiento.
  for (const w of S.wallets.filter(w => w.archivada)) {
    const li = document.createElement('li');
    li.className = 'sis-fila ses-fila wal-fila';
    li.dataset.archivada = String(w.id);
    const texto = document.createElement('span');
    texto.append(Object.assign(document.createElement('b'), { textContent:w.nombre }), document.createElement('br'),
      Object.assign(document.createElement('small'), { textContent:'Archivada' }));
    const b = Object.assign(document.createElement('button'), { type:'button', className:'ses-cerrar', textContent:'Reactivar' });
    b.setAttribute('aria-label', `Reactivar la wallet ${w.nombre}`);
    b.addEventListener('click', async () => {
      b.disabled = true;
      try {
        const actual = await api(`/api/wallets/${w.id}`, { metodo:'PATCH', cuerpo:{ archivada:false } });
        S.wallets = S.wallets.map(x => x.id === w.id ? actual : x);
        pintar();
        pintarWallets();
        ul.querySelector(`[data-wallet="${w.id}"] button`)?.focus({ preventScroll:true });
        avisar('Wallet reactivada. Ya está disponible al anotar.', null, true);
      } catch (err) {
        b.disabled = false;
        b.focus({ preventScroll:true });
        avisar(err.message, null, true);
      }
    });
    li.append(texto,b);
    ul.append(li);
  }
}

// Crear una wallet desde aquí (también se puede al anotar un traslado). Mismo servidor, mismas reglas de nombre.
$('dd-wallet-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const campo = $('dd-wallet-nueva'), boton = $('dd-wallet-crear');
  const nombre = campo.value.trim();
  if (!nombre) { avisar('Escribe el nombre de la wallet.'); campo.focus(); return; }
  boton.disabled = true;
  try {
    const w = await api('/api/wallets', { metodo: 'POST', cuerpo: { nombre } });
    S.wallets = [...S.wallets, w];
    campo.value = '';
    avisar(`Wallet «${w.nombre}» creada.`, null, true);
    pintar();
  } catch (err) { avisar(`No se pudo crear. ${err.message}`); }
  boton.disabled = false;
  pintarWallets();
});
