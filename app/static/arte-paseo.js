// 494 · El pueblo, a pie de calle: cuatro lugares hechos con fotos del valle en 3D. Cada uno es una foto de fondo y, encima, las capas de lo
// que cambia: quién trabaja a esta hora, lo que trae el trencito, la pared y el tejado de la casa… Las hacen `valle3d/pueblo.mjs` y
// `capas.py`, todas con la misma cámara, así que cada capa cae en su sitio con su propia sombra. Aquí solo se decide cuáles van y en qué
// orden; la luz (`#pu-paisaje[data-luz]`) la pone la hoja de estilos, y cambiar de hora no rehace nada.
import { FIGURAS_CIELO } from './arte.js';
import { mesaDePlaza } from './arte-navidad.js';

const repetir = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const LUGARES = ['plaza', 'mercado', 'escuela', 'casa'];
/** Una capa: `cual` es su foto (`foto-pueblo-<cual>.webp`). */
const capa = (cual, clase = '') => `<i class="pu-f pu-f-${cual}${clase && ` ${clase}`}"></i>`;
/** Varias que se mueven juntas: un cuadro del tamaño de la escena. */
const juntas = (clase, dentro, mas = '') => `<div class="pu-j ${clase}"${mas}>${dentro}</div>`;

// La figura de la temporada, la misma que sobre la montaña: solo sus estrellas, entre las de la foto.
function figuraDeTemporada() {
  const cielo = window.libroCielo, figura = cielo.figuraDelCielo(cielo.dia()), estrellas = FIGURAS_CIELO[figura];
  if (!estrellas) return '';
  const d = estrellas.map(([x, y, r]) => `M${(x * 26).toFixed(1)} ${(y * 26).toFixed(1)}m-${r} 0a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 -${r * 2} 0`).join('');
  return `<svg class="pu-figura" viewBox="0 0 60 40" focusable="false"><path data-figura="${figura}" d="${d}"/></svg>`;
}
/** Lo que el cielo de hoy pone encima de la foto. La luna es otra foto, recortada por su fase (`paseo.js`). */
function cielo(crucenEstrellas) {
  return `<i class="pu-sol"></i>
    <div class="pu-estrella">
      ${figuraDeTemporada()}
      <div class="pu-luna">
        <i class="pu-aureola"></i><i class="pu-cerco"></i>
        <svg viewBox="-19 -19 38 38" focusable="false">
          <clipPath id="pu-recorte" clipPathUnits="objectBoundingBox"><path transform="translate(.5 .5) scale(.026316)"/></clipPath>
          <g id="pu-fase"></g>
        </svg>
        <i class="pu-disco"></i>
      </div>
      ${crucenEstrellas ? '<i class="pu-estela"><i class="pu-fugaz"></i></i><i class="pu-estela pu-otra"><i class="pu-fugaz pu-tardia"></i></i>' : ''}
    </div>`;
}

// El lunes el panadero descansa, igual que en la calle de la portada.
export function repartoDelDia(dia, hora, lluvia) {
  if (lluvia || hora < 4.5 || hora >= 11 || new Date(dia + 'T12:00:00Z').getUTCDay() === 1) return '';
  return hora < 6 ? 'horno' : hora < 7.5 ? 'reparto' : 'entrega';
}

/** Quién hace cada oficio de diciembre en la plaza. */
const DE_FIESTA = { posada: 'posada', misa: 'misa', tamales: 'cena', cena: 'cena', abrazo: 'abrazo', nuevo: 'abrazo', fiesta: 'musica', espera: 'musica', regalos: 'regalo', visitas: 'regalo', reyes: 'reyes' };
const EN_PLAZA = { flores: 'flores', ramo: 'flores', pintor: 'pintor', pompas: 'pompas', banda: 'banda', musica: 'musica' };
/** El vecino de esta hora. Cambia solo, sin rehacer lo demás: el tren, la fuente y las estrellas siguen a lo suyo. */
export function vecinoDeCalle(i, oficio, fase) {
  const vista = LUGARES[i], cual = i === 0 ? (oficio && oficio === fase ? DE_FIESTA[fase] : EN_PLAZA[oficio]) : oficio;
  if (!cual) return '';
  return capa(`${vista}-${cual}`, `pu-oficio${cual === 'musica' ? ' pu-rasgueo' : ''}`) + (cual === 'pompas' ? capa('plaza-burbujas', 'pu-pompas') : '');
}
const relevo = (i, { oficio, fase }) => juntas('pu-relevo', vecinoDeCalle(i, oficio, fase));

// El trencito se detiene junto a la plaza con lo que toca en la época. Sus tres pasajeros se asoman y uno saluda; la familia contesta.
function trenDePlaza(carga) {
  if (!carga) return '';
  return juntas('pu-linea', juntas('pu-vagon', capa(`plaza-tren-${carga}`)
    + capa('plaza-ventana', 'pu-viajero pu-ventana') + capa('plaza-vecino', 'pu-viajero pu-vecino') + capa('plaza-maquinista', 'pu-viajero pu-maquinista')), ` data-carga="${carga}"`);
}
// La luz viene de la derecha: quien está más a la derecha va primero, y así su sombra no pinta al de al lado. Vale para las cuatro vistas.
const familia = (fase) => juntas('caminata', capa('plaza-chiquitin', 'pu-saluda pu-tercero') + capa(`plaza-guia${fase ? '-gorro' : ''}`, 'pu-saluda') + capa('plaza-camisita', 'pu-saluda pu-primero'));

// La fiesta de hoy cuelga del tablón, con su foto. En diciembre, si no hay otra, el sitio es de la mesa.
function puestoDeFiesta({ acto, fase }) {
  if (mesaDePlaza(fase, acto)) return juntas('pu-fiesta pu-mesa', capa('plaza-mesa'));
  return acto ? juntas('pu-fiesta', `${capa('plaza-tablon')}<i class="pu-cartel foto-fiesta-${acto}"></i>`) : '';
}

// Las luces son la misma foto con todo encendido, partida en dos: la iglesia, que tiene su propio turno, y el resto. Van debajo del cielo.
function lucesDePlaza(fase) {
  const luces = `pu-encendida pu-encendida-plaza${fase ? '-navidad pu-destello' : ''}`;
  return `<i class="${luces} pu-guirnalda"></i><i class="${luces} pu-farol"></i>`;
}
function plaza(vista) {
  const { turno, carga, hito, fase } = vista, lluvia = document.documentElement.matches('[data-lluvia][data-tarde]');
  return `<i class="pu-campana"></i>
    <i class="pu-reloj"><i class="pu-horaria"></i><i class="pu-minutero"></i></i>
    ${hito === 'millon' || hito === 'halving' ? juntas('pu-hito', capa(`plaza-${hito}`), ` data-red="${hito}"`) : ''}
    ${capa('plaza-agua', 'pu-fuente')}
    ${turno === 'entrega' ? capa('plaza-bici', 'pu-canasta') : ''}
    ${trenDePlaza(carga)}
    ${fase ? capa('plaza-pino') : ''}
    ${lluvia ? '' : capa('plaza-alero', 'pu-anden')}
    ${puestoDeFiesta(vista)}
    ${lluvia ? juntas('pu-estacion', juntas('pu-alero', capa('plaza-refugio'))) : familia(fase)}
    ${turno === 'entrega' ? capa('plaza-entrega', 'pu-entrega') : ''}
    ${relevo(0, vista)}`;
}
function mercado(vista) {
  const { turno, fase } = vista;
  // El oso de la mochila va antes que el horno: de tarde su sombra cae hacia ese lado, y el horno la tapa.
  return `${fase ? juntas('pu-chocolate', capa('mercado-navidad')) : ''}
    ${capa('mercado-vapor', 'pu-vapor')}
    ${capa('mercado-mochila', 'pu-guia')}
    ${turno ? juntas('pu-pan', capa('mercado-horno', 'pu-llama'), ` data-reparto="${turno}"`) : ''}
    ${relevo(1, vista)}
    ${turno === 'horno' ? capa('mercado-carga', 'pu-bici') : ''}
    ${turno === 'reparto' ? juntas('pu-bici pu-sale', capa('mercado-sale')) : ''}`;
}
function escuela(vista) {
  return `${capa('escuela-aspas', 'pu-aspas')}
    ${vista.fase ? juntas('pu-papel', capa('escuela-navidad')) : ''}
    ${capa('escuela-lee', 'pu-guia')}
    ${relevo(2, vista)}`;
}
/** Las casitas de la loma, de la más lejana a la más cercana; llegan una a una, con los meses del libro. */
const LEJOS = [3, 4, 5, 2, 1];
function hogar(vista) {
  const { o, crece, familia: varios, fase } = vista;
  return `${capa('casa-humo', 'pu-vapor')}
    ${LEJOS.filter((n) => n <= crece).map((n) => capa(`casa-casita-${n}`, 'pu-lomas')).join('')}
    ${o.pared === 'mango' ? '' : capa(`casa-pared-${o.pared}`)}
    ${o.teja === 'barro' ? '' : capa(`casa-teja-${o.teja}`)}
    ${fase ? juntas('pu-juguetes', capa('casa-navidad')) : ''}
    ${varios ? capa('casa-farolitos') : ''}
    ${capa(`casa-${o.jardin}`, `pu-patio pu-crece-${crece}`)}
    ${fase ? capa('casa-juguete', 'pu-madera') : ''}
    ${capa('casa-guia', 'pu-guia')}
    ${capa(`casa-${o.amigo}`, 'pu-cola')}
    ${relevo(3, vista)}`;
}

export function calle(pagina, vista) {
  const { fase, estelas } = vista, lugar = LUGARES[pagina], raiz = document.documentElement;
  return `<div class="pu-calle pu-calle-${lugar}" aria-hidden="true"${fase ? ` data-fiesta="${fase}"` : ''}>
    <i class="pu-fondo pu-fondo-${lugar}${fase && pagina === 0 ? '-navidad pu-diciembre' : ''}"></i>
    ${pagina === 0 ? lucesDePlaza(fase) : ''}
    ${cielo(estelas)}
    ${[plaza, mercado, escuela, hogar][pagina](vista)}
    ${raiz.dataset.suelo === 'saltos' ? `<div class="pu-chubasco">${repetir(2, () => '<i></i>')}</div>` : ''}
  </div>`;
}
