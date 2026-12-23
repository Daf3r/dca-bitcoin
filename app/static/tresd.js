// (Campamento 441) El valle en 3D es una elección de este aparato («Tu cuenta», Apariencia). `?valle=3d` lo prueba en una sola visita.
const CLAVE = 'libro.tresd';
let puesto = new URLSearchParams(location.search).get('valle');
if (puesto === null) try { puesto = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento: el dibujo de siempre */ }

export const tresD = () => puesto === '3d';
/** Pide el módulo del 3D si se eligió: pesa, así que quien no lo usa no lo baja. */
export function pedirTresD() {
  if (!tresD()) return;
  const url = new URL('./paisaje-3d.js', import.meta.url);
  url.search = new URL(import.meta.url).search;
  import(url.href).catch(() => window.dispatchEvent(new CustomEvent('libro:tresd-listo', { detail: false })));
}
export function fijarTresD(si) {
  puesto = si ? '3d' : '';
  try {
    if (si) localStorage.setItem(CLAVE, '3d');
    else localStorage.removeItem(CLAVE);
  } catch { /* vale para esta visita */ }
  pedirTresD();
  window.dispatchEvent(new Event('libro:tresd'));
}
