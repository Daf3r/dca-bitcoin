// 590 a 592 · Las tarjetas de Gráficos que viven en el valle: la luna del halving, el reloj del precio y los farolitos del lago. Se piden, con
// su hoja de estilos, al llegar a la pestaña (reportes.js: `pedirVivas`): no pesan al abrir la app. Todo son fotos del valle; nada en 3D en vivo.
import { pintarFarolitos } from './farolitos.js';
import { pintarLuna } from './luna-halving.js';
import { pintarReloj } from './reloj-precio.js';
import { sinSalto } from './vivas.js';

const suya = (n) => { const u = new URL(n, import.meta.url); u.search = new URL(import.meta.url).search; return u.href; };
const hoja = new Promise((ok, mal) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: suya('./graficos-vivos.css'), onload: ok, onerror: mal })));

export async function pintar() {
  await hoja;
  sinSalto(/** @type {Element} */ (document.getElementById('luna-halving')), () => { pintarFarolitos(); pintarReloj(); pintarLuna(); });
}
