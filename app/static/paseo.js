import { $, S } from './estado.js';
import { mesesDelLibro } from './lib.js';
import { calle, repartoDelDia } from './arte-paseo.js';
import { resumenTiempo } from './tiempo.js';
import { fiestaDePlaza } from './almanaque.js';

const temas = {
  pared: ['Fachada', { mango: 'Mango', jade: 'Jade', coral: 'Coral', lago: 'Lago' }],
  teja: ['Tejado', { barro: 'Barro', cafe: 'Café', pino: 'Pino' }],
  jardin: ['Patio', { flores: 'Flores', huerto: 'Huerto' }],
  amigo: ['Mascota', { gato: 'Gato', perro: 'Perro' }],
};
const paradas = [
  ['La plaza de la ceiba', 'El agua de la fuente marca el paso de la tarde. La familia te espera en la banca, junto al campanario.'],
  ['Café recién hecho', 'Ya está caliente el comal de la pupusería. El oso de la mochila va por fruta a la tienda y hace una parada para tomar café.'],
  ['Libros bajo el molino', 'A la salida de la escuela, el pequeño abre la biblioteca del patio. Las aspas del molino dan vueltas mientras lee.'],
  ['La casa del correo', 'Pinta la primera casa de la calle.'],
];
const CLAVE = 'libro.pueblo.casa';
const ventana = $('d-pueblo'), paisaje = $('pu-paisaje'), casa = $('pu-casa');
const lugares = [...$('pu-menu').querySelectorAll('button')];
const html = document.documentElement;
let indice, opciones, crece, familia;
function validar(obj) {
  const o = {};
  for (const [k, [, lista]] of Object.entries(temas)) {
    const v = obj?.[k];
    o[k] = typeof v === 'string' && Object.hasOwn(lista, v) ? v : Object.keys(lista)[0];
  }
  return o;
}

function mostrar(o, destino) {
  destino.dataset.pared = o.pared;
  destino.dataset.teja = o.teja;
}
let guardada;
try {
  const previo = JSON.parse(localStorage.getItem(CLAVE));
  if (previo && typeof previo === 'object') {
    guardada = validar(previo);
    mostrar(guardada, $('montana'));
  }
} catch { /* el paseo también funciona sin almacenamiento */ }

const turno = () => repartoDelDia(window.libroCielo.dia(),window.libroCielo.hora(),html.matches('[data-lluvia][data-tarde]'));
function ilustrar() {
  mostrar(opciones, paisaje);
  const acto = indice === 0 ? fiestaDePlaza() : null;
  $('pu-fiestas').hidden = indice !== 0;
  $('pu-fiestas').textContent = acto ? `Hoy · ${acto.titulo}` : 'Almanaque del valle';
  paisaje.innerHTML = calle(indice, opciones, crece, familia, acto?.id, turno());
}

function visitar(i) {
  resumenTiempo();
  indice = (i + lugares.length) % lugares.length;
  const enCasa = indice === 3;
  if (enCasa && $('pu-recorrido').contains(document.activeElement)) lugares[indice].focus({ preventScroll: true });
  casa.hidden = !enCasa;
  $('pu-recorrido').hidden = enCasa;
  lugares.forEach((b, n) => b.setAttribute('aria-pressed', String(n === indice)));
  $('pu-titulo').textContent = paradas[indice][0];
  const llueve = html.hasAttribute('data-lluvia') && html.hasAttribute('data-tarde');
  $('pu-texto').textContent = indice === 0 && llueve ? 'La lluvia salpica la fuente. La abuela y los pequeños se reúnen bajo el alero rojo, junto a la plaza.' :
    indice === 0 && html.dataset.cielo === 'noche' ? 'La plaza se ilumina al caer la noche. Junto a la fuente, los tres osos te dan las buenas noches.' : paradas[indice][1];
  if (indice === 1 && turno() === 'horno') $('pu-texto').textContent = 'El panadero enciende el horno y carga la bicicleta.';
  if (indice === 1 && turno() === 'reparto') $('pu-texto').textContent = 'El pan de la mañana sale rumbo a la plaza.';
  if (indice === 0 && turno() === 'entrega') $('pu-texto').textContent = 'La familia recibe el pan junto a la fuente.';
  const previo = lugares.at(indice - 1), siguiente = lugares[(indice + 1) % lugares.length];
  $('pu-antes').setAttribute('aria-label', `Ir a ${previo.textContent}`);
  $('pu-despues').firstElementChild.textContent = siguiente.textContent;
  $('pu-puntos').textContent = `${indice + 1} de ${lugares.length}`;
  ilustrar();
  $('pu-contenido').scrollTop = 0;
}

function elegir() {
  for (const e of casa.querySelectorAll('input')) e.checked = opciones[e.name] === e.value;
}

export function abrirPueblo() {
  if (ventana.open) return;
  const meses = mesesDelLibro(S.compras ?? [], window.libroCielo.dia());
  crece = [1, 3, 6, 12, 24].filter((n) => meses >= n).length;
  familia = S.familia?.personas > 1;
  opciones = validar(guardada);
  $('pu-nota').textContent = 'Los cambios se guardan en este dispositivo.';
  if (!$('pu-opciones').children.length) {
    $('pu-opciones').innerHTML = Object.entries(temas).map(([k, [nombre, valores]]) =>
      `<fieldset><legend>${nombre}</legend>${Object.entries(valores).map(([v, texto]) =>
        `<label><input type="radio" name="${k}" value="${v}"><span data-${k}="${v}">${texto}</span></label>`).join('')}</fieldset>`).join('');
  }
  elegir();
  visitar(0);
  ventana.showModal();
}

$('m-pueblo').addEventListener('click', abrirPueblo);
function retomar() {
  if (!document.hidden && ventana.open && indice < 2) visitar(indice);
}
document.addEventListener('visibilitychange',retomar);
window.addEventListener('libro:turno',retomar);
window.addEventListener('libro:clima', () => { if (ventana.open) visitar(indice); });
window.addEventListener('libro:dia', () => {
  if (ventana.open) queueMicrotask(() => visitar(indice));
});
$('pu-antes').addEventListener('click', () => visitar(indice - 1));
$('pu-despues').addEventListener('click', () => visitar(indice + 1));
lugares.forEach((b, i) => b.addEventListener('click', () => visitar(i)));
$('pu-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => paisaje.replaceChildren());

casa.addEventListener('change', () => {
  opciones = validar(Object.fromEntries(new FormData(casa)));
  $('pu-nota').textContent = 'Vista previa. Guarda para aplicar los cambios.';
  ilustrar();
});
function guardar(o) {
  guardada = o;
  const escena = $('montana');
  if (o) mostrar(o, escena);
  else { delete escena.dataset.pared; delete escena.dataset.teja; }
  try {
    if (o) localStorage.setItem(CLAVE, JSON.stringify(o));
    else localStorage.removeItem(CLAVE);
    $('pu-nota').textContent = o ? 'Casa guardada en este dispositivo.' : 'El pueblo recuperó sus colores originales.';
  } catch { $('pu-nota').textContent = 'El cambio solo se conservará durante esta visita.'; }
}
casa.addEventListener('submit', (e) => { e.preventDefault(); guardar(opciones); });
$('pu-restablecer').addEventListener('click', () => {
  opciones = validar(null);
  elegir();
  ilustrar();
  guardar(null);
});
