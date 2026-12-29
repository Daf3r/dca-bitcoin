// 361 · Los accesos pertenecen al libro desde el primer toque. El dibujo
// de cada interior puede llegar después, aunque la conexión vaya muy lenta.
import { $ } from './estado.js';
import { cancelarVista, esperarVista } from './avisar.js';
import { mesAbierto } from './balance-mes.js';
import { portadaObservatorio } from './arte-observatorio.js';

function puerta(nombre, titulo) {
  const url = new URL(nombre, import.meta.url);
  url.search = new URL(import.meta.url).search;
  let modulo, pendiente;
  function cargar() {
    pendiente ??= import(url.href).then(m => {
      modulo = m;
      return m;
    }, error => {
      pendiente = null;
      throw error;
    });
    return pendiente;
  }
  return { titulo, cargar, get modulo() { return modulo; } };
}
const pueblo = puerta('./paseo.js', 'el pueblo');
const refugio = puerta('./interiores.js', 'el refugio');
const informe = puerta('./observatorio.js', 'el Observatorio');
const cotizacion = puerta('./precio.js', 'el precio');
const recorrido = puerta('./recorrido.js', 'el valle');
const sala = puerta('./casa-dentro.js', 'la casa');

// Al primer cuadro interactivo ya no le quedan descargas obligatorias.
// Dejar la espera compartida con un toque, también en WebKit.
export function prepararVisitas() {
  if (document.hidden || navigator.connection?.saveData || document.documentElement.matches('[data-tv],[data-discreto]')) return;
  for (const visita of [cotizacion, pueblo, refugio, informe]) visita.cargar().catch(() => {});
}

function entrar(visita, abrir, sobre) {
  if (visita.modulo) { cancelarVista(); abrir(visita.modulo); return; }
  esperarVista(visita.titulo, visita.cargar, abrir, sobre);
}

/** (575) Tu casa por dentro: desde «Tus metas», la puerta de la cabaña o el sendero de «Recorrer». */
export function abrirSala(sobre) { entrar(sala, m => m.abrir(), sobre); }
$('ru-casa').addEventListener('click', () => abrirSala($('d-ruta')));
export function abrirPueblo() { entrar(pueblo, m => m.abrirPueblo()); }
// (446) Con el valle en 3D, el pueblo se visita con la cámara; desde ahí se entra a las casas.
$('m-pueblo').addEventListener('click', () => { if (document.documentElement.hasAttribute('data-tresd')) entrar(recorrido, m => m.recorrer()); else abrirPueblo(); });
// (561) Tocaron una cabina del teleférico, en la portada o ya recorriendo el valle: se sube.
document.addEventListener('libro:teleferico', () => entrar(recorrido, m => m.recorrer('laguna', 'teleferico')));
// (562) O tocaron el globo.
document.addEventListener('libro:globo', () => entrar(recorrido, m => m.recorrer('milpa', 'globo')));
document.addEventListener('libro:cueva', () => entrar(recorrido, m => m.recorrer('cueva'))); // (552) se tocó la cascada
document.addEventListener('libro:cumbre', () => entrar(recorrido, m => m.recorrer('arriba'))); // (553) se tocó la cumbre
document.addEventListener('libro:mirador', () => entrar(recorrido, m => m.recorrer('mirador')));
document.addEventListener('libro:refugio', e => {
  const boton = $('m-interior');
  entrar(refugio, m => {
    if (boton?.closest('#m-tarjeta:not([hidden])')) m.abrirRefugio(e.detail);
  });
});

// (442) El precio en vivo también abre su panel; si está abierto, cada precio nuevo lo mueve.
$('precio-abrir').addEventListener('click', () => entrar(cotizacion, m => m.abrir()));
export const refrescarCotizacion = () => cotizacion.modulo?.refrescar();

export function completarInforme() { informe.modulo?.completarInforme(); }
function abrirInforme(mes) { entrar(informe, m => m.abrir(mes)); }
$('bm-calendario').addEventListener('click', () => abrirInforme(mesAbierto()));
const entrada = $('ob-abrir');
entrada.addEventListener('click', () => abrirInforme());
new IntersectionObserver((avisos) => {
  const v = avisos.at(-1);
  if (v.isIntersecting && !$('ob-portada').firstChild) $('ob-portada').innerHTML = portadaObservatorio();
  entrada.toggleAttribute('data-visible', v.isIntersecting);
}).observe(entrada);
