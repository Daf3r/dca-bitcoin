// (656) De un mapa a otro. Las nubes se cierran, la página cambia debajo y se abren sobre el nuevo. Se pide al elegir un mapa y, en la página nueva, al llegar.
// Las nubes son de la propia página (`html[data-nubes]`, en styles.css): la nueva se pinta ya con ellas (efectos.js) y no se ve ningún corte.
import { avisar } from './avisar.js';
import { api } from './estado.js';
import { MAPAS } from './mapa.js';

const raiz = document.documentElement, CIERRA = 900, ABRE = 1250; // lo que duran en styles.css
const espera = (ms) => new Promise((ya) => setTimeout(ya, ms));
const cuadro = () => new Promise((ya) => requestAnimationFrame(ya));

/** Lo que la página nueva pide al empezar se va bajando mientras se cierran, y sus nubes, que han de estar desde el primer cuadro. */
async function adelanta(ruta, version) {
  const nube = new Image();
  nube.src = /url\("([^"?]+)/.exec(getComputedStyle(raiz, '::before').backgroundImage)?.[1] + `?v=${version}`;
  const pagina = new DOMParser().parseFromString(await (await fetch(ruta)).text(), 'text/html');
  for (const l of pagina.querySelectorAll('link[rel="modulepreload"], link[rel="stylesheet"]')) {
    const hoja = l.rel === 'stylesheet';
    document.head.append(Object.assign(document.createElement('link'), { rel: hoja ? 'preload' : l.rel, href: l.getAttribute('href'), ...(hoja && { as: 'style' }) }));
  }
  await nube.decode();
}

/** Elige el mapa de este aparato y va a él. Devuelve `false` si no se pudo: entonces no se ha movido nada. */
export async function cambiaMapa(mapa) {
  let version;
  try { ({ version } = await api('/api/mapa', { metodo: 'POST', cuerpo: { mapa } })); } catch {
    avisar('No se pudo cambiar de mapa. Revisa la conexión.', null, true);
    return false;
  }
  const q = new URLSearchParams(location.search);
  q.delete('mundo');
  const ruta = `/${String(q) && `?${q}`}`;
  try {
    sessionStorage.removeItem('libro.mundo'); // lo que se probaba en esta pestaña cede ante lo que se elige
    sessionStorage.setItem('libro.cambio', `${mapa} ${Date.now()}`);
  } catch { /* se cambia igual, sin nubes al llegar */ }
  if (raiz.dataset.efectos !== 'ninguno') {
    raiz.style.setProperty('--nb-fase', `${-(Date.now() % 10_000)}ms`); // el vaivén sigue por donde iba en la página nueva
    raiz.dataset.nubes = 'cierra';
    await Promise.all([espera(CIERRA), Promise.race([adelanta(ruta, version).catch(() => {}), espera(3000)])]);
  }
  // Se puede cubrir el libro con P mientras se cierran las nubes. La página de destino tiene que saberlo desde su primer dibujo.
  const destino = raiz.hasAttribute('data-discreto') ? ruta + '#discreto' : ruta;
  if (destino === location.pathname + location.search + location.hash) location.reload();
  else location.replace(destino);
  return true;
}

/** Con el valle en 3D, cuando ya está puesto; sin él, cuando la portada ya se pintó. Nunca más de siete segundos. @param {Promise<any>} pintada */
async function yaSeVe(pintada) {
  const tresd = window.libroEfectos.enTresD() && !raiz.hasAttribute('data-tresd') && new Promise((ya) => window.addEventListener('libro:tresd-listo', ya, { once: true }));
  await Promise.race([Promise.allSettled([pintada, tresd]), espera(7000)]);
  await espera(250);
  await cuadro();
}

/** Se llegó a otro mapa: las nubes se abren y se dice cuál es. @param {string} mapa @param {Promise<any>} pintada */
export async function llegaAlMapa(mapa, pintada) {
  await yaSeVe(pintada);
  if (raiz.dataset.nubes) {
    raiz.dataset.nubes = 'abre';
    await espera(ABRE);
    delete raiz.dataset.nubes;
  }
  const nombre = MAPAS.find((m) => m.id === mapa)?.nombre;
  if (nombre) avisar(`Ahora se ve ${nombre[0].toLowerCase()}${nombre.slice(1)}.`, null, true);
}
