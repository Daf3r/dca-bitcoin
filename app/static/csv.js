import { avisar } from './avisar.js';
import { $, R, S, api, normalizar } from './estado.js';
import { actualizarSuave } from './datos.js';
import { pintar } from './pintar.js';
import { archivo } from './arte-archivo.js';
import { alIrse } from './ventanas.js';

// Se muestra el libro cerrado al tener todos los bytes en el navegador.
// El navegador decide dónde guardarlos y puede pedir otra confirmación.
const zip = $('dd-zip'), informe = $('dd-archivo');
zip.addEventListener('click', async (e) => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button || !URL.createObjectURL) return;
  e.preventDefault();
  if (zip.hasAttribute('aria-busy')) return;
  zip.setAttribute('aria-busy','true');
  informe.hidden = false;
  informe.textContent = 'Preparando los archivos…';
  try {
    const r = await api('/api/todo.zip', { descarga:true });
    if (!r?.headers.get('Content-Type')?.startsWith('application/zip')) throw new Error();
    const blob = await r.blob();
    if (!blob.size) throw new Error();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = r.headers.get('Content-Disposition')?.match(/libro-dca-\d{4}-\d{2}-\d{2}\.zip/)?.[0] ?? 'libro-dca.zip';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    informe.innerHTML = archivo('listo') + '<span>ZIP listo para descargar. Incluye los dos CSV. Para restaurar el servidor necesitas su copia de seguridad.</span>';
  } catch {
    informe.textContent = 'No se pudo preparar el ZIP. Revisa la conexión y vuelve a intentarlo.';
  } finally { zip.removeAttribute('aria-busy'); }
});
$('d-cuenta').addEventListener('close', () => alIrse(/** @type {HTMLDialogElement} */ ($('d-cuenta')), () => { informe.hidden = true; }));

// -------------------------------------------------------------------- CSV
// Exportar e importar viven en «Tu cuenta → Tus datos» (campamento 17). Al elegir un archivo se cierra «Tu cuenta» para que se vean
// el resultado (el aviso de abajo) y, si entraron compras, el saldo nuevo.
// Las dos partes de una copia pueden cambiar las wallets visibles y
// enlazar gastos. Publicar las tres lecturas juntas y no repetir el POST
// si la red falla al refrescar el libro.
async function refrescarCopia(r) {
  const { usuario, compras, traslados, wallets } = S;
  try {
    const [movs, pasos, lugares] = await Promise.all([api('/api/compras'),api('/api/traslados'),api('/api/wallets')]);
    if (usuario !== S.usuario) return '';
    if (compras === S.compras && traslados === S.traslados && wallets === S.wallets) {
      const desde = R.sats;
      S.compras = movs.map(normalizar);
      S.traslados = pasos;
      S.wallets = lugares;
      S.lecturaIntegra = S.walletsLeidas = true;
      pintar({ montana:true, desde });
    } else {
      await actualizarSuave({ regreso:true });
    }
  } catch {
    if (usuario === S.usuario) {
      S.lecturaIntegra = S.walletsLeidas = false;
      void actualizarSuave({ regreso:true });
    }
    return ' La importación terminó. Falta actualizar los datos en pantalla.';
  }
  const nombres = filas => filas.slice(0,2).map(n => `«${n}»`).join(', ') + (filas.length > 2 ? '…' : '');
  if (r.pendientes_archivo?.length) return ` Revisa los traslados de ${nombres(r.pendientes_archivo)} antes de archivar.`;
  if (r.wallets_archivadas?.length) return ` Se archivaron al quedar vacías las wallets ${nombres(r.wallets_archivadas)}.`;
  if (r.wallets_creadas?.length) return ` Se crearon las wallets ${nombres(r.wallets_creadas)}.`;
  return '';
}

const cerrarCuenta = () => { const d = $('d-cuenta'); if (d?.open) d.close(); };
$('csv-in').addEventListener('change', async (e) => {
  const archivo = e.target.files[0];
  e.target.value = '';
  if (!archivo) return;
  cerrarCuenta();
  try {
    const r = await api('/api/import', { metodo: 'POST', cuerpo: await archivo.text(), tipo: 'text/csv' });
    const detalle = await refrescarCopia(r);
    const omit = r.omitidas.length;
    avisar(`Importadas: ${r.nuevas} · repetidas: ${r.repetidas} · omitidas: ${omit}` + (omit ? `. ${r.omitidas.slice(0, 3).join('. ')}${omit > 3 ? '…' : ''}` : '.') + detalle, null, !!detalle);
  } catch (err) {
    avisar(`No se pudo importar. ${err.message}`);
  }
});

// Importar traslados (idea 47): el mismo estilo que las compras; el servidor rechaza el archivo entero si dejaría la wallet en negativo.
$('tras-in').addEventListener('change', async (e) => {
  const archivo = e.target.files[0];
  e.target.value = '';
  if (!archivo) return;
  cerrarCuenta();
  try {
    const r = await api('/api/traslados/import', { metodo: 'POST', cuerpo: await archivo.text(), tipo: 'text/csv' });
    const detalle = await refrescarCopia(r);
    const omit = r.omitidos.length;
    avisar(`Traslados importados: ${r.nuevos} · repetidos: ${r.repetidos} · omitidos: ${omit}` + (omit ? `. ${r.omitidos.slice(0, 3).join('. ')}${omit > 3 ? '…' : ''}` : '.') + detalle, null, !!detalle);
  } catch (err) {
    avisar(`No se pudo importar. ${err.message}`);
  }
});
