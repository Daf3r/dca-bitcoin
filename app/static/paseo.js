import { $, S } from './estado.js';
import { alCambiarVoces, callar, leer, vozEspanol } from './escuchar.js';
import { mesesDelLibro } from './lib.js';
import { puebloEnPrimerPlano, trenEnPlaza } from './motor.js';
import { dibujarLunaDelValle } from './montana.js';
import { abrirLente, conAmbiente } from './movimiento.js';
import { detalleNavideno, escenaNavidena } from './arte-navidad.js';
import { oficioDeCalle, relatoDeOficio } from './arte-oficios.js';
import { calle, repartoDelDia, vecinoDeCalle } from './arte-paseo.js';
import { resumenTiempo } from './tiempo.js';
import { fiestaDePlaza } from './almanaque.js';
import { fiestasConfirmadas } from './dias-del-valle.js';

const temas = {
  pared: ['Fachada', { mango: 'Mango', jade: 'Jade', coral: 'Coral', lago: 'Lago' }],
  teja: ['Tejado', { barro: 'Barro', cafe: 'Café', pino: 'Pino' }],
  jardin: ['Patio', { flores: 'Flores', huerto: 'Huerto' }],
  amigo: ['Mascota', { gato: 'Gato', perro: 'Perro' }],
};
const paradas = [
  ['La plaza de la ceiba', 'Los osos te saludan junto a la fuente.'],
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

let escenaActual, oficioActual, lucesElegidas;
// El modo automático comparte el reloj del pueblo. Una elección manual
// dura hasta el siguiente turno de luz o hasta salir de la sesión.
function lucesDePlaza() {
  if (lucesElegidas != null) return lucesElegidas ? 'todas' : 'ninguna';
  if (html.dataset.luces) return html.dataset.luces;
  return ['noche','atardecer','amanecer'].includes(html.dataset.cielo) ? 'todas' : 'ninguna';
}
function iluminar(boton) {
  const turno = lucesDePlaza();
  const encendidas = ['iglesia','todas','templo'].includes(turno);
  paisaje.dataset.luces = encendidas ? 'si' : 'no';
  paisaje.dataset.alumbrado = turno;
  boton.setAttribute('aria-pressed',String(encendidas));
}
let turnoElegido;
const luzAhora = () => [html.dataset.luces,html.dataset.cielo,window.libroCielo.dia()].join('|');
const relevo = new MutationObserver(()=>{
  if (!html.hasAttribute('data-discreto') && turnoElegido === luzAhora()) return;
  relevo.disconnect();
  lucesElegidas = undefined;
  delete $('montana').dataset.plaza;
  if ($('pu-luces')) iluminar($('pu-luces'));
});
const cambiosLuz = ['data-luces','data-cielo','data-discreto'];
function cargaDelDia(dia, hora, lluvia, turno) {
  if (['ss-silencio','d-velitas'].includes(html.dataset.turno)) return '';
  if (!lluvia && (hora < 6 || hora >= 19 || turno === 'entrega')) return '';
  if (html.hasAttribute('data-navidad')) return 'regalos';
  if (html.dataset.flor) return 'flor';
  return window.libroCielo.epoca(dia) === 'lluviosa' ? 'milpa' : 'cafe';
}

// La parada es la misma si se sale un momento a otra calle o cambia el
// tiempo. El reloj de la estación avanza con el de las luces, sin intervalos.
let viaje;
function prepararEstacion(carga, dia, hora) {
  const avance = trenEnPlaza(Boolean(carga));
  if (!carga) return;
  const clave = [dia, Math.floor(hora * 2), carga].join('|');
  const ahora = performance.now();
  if (viaje?.clave !== clave || (avance != null && avance < 1)) {
    const espera = conAmbiente() ? Math.round(360 * (1 - (avance ?? 1))) : -6000;
    viaje = { clave, llega:ahora + espera };
  }
  // Las pausas negativas retoman el mismo saludo y terminan en el andén.
  paisaje.style.setProperty('--pu-espera', `${Math.max(-6000, Math.round(viaje.llega - ahora))}ms`);
}

window.addEventListener('efectos', () => {
  // Con los efectos reducidos ya se ha presentado la parada completa.
  // Recuperar el ambiente no debe mandar el tren otra vez al principio.
  if (!ventana.open || !viaje || !paisaje.querySelector('.pu-linea')) return;
  viaje.llega = performance.now() - 6000;
  paisaje.style.setProperty('--pu-espera', '-6000ms');
});

function ilustrar(conservar = false) {
  resumenTiempo();
  const dia = window.libroCielo.dia();
  const llueve = html.matches('[data-lluvia][data-tarde]');
  const noche = html.dataset.cielo === 'noche';
  const hora = window.libroCielo.hora();
  const geminidas = noche && !llueve && window.libroCielo.geminidas(dia, hora);
  const turno = indice < 2 ? repartoDelDia(dia, hora, llueve) : '';
  // La plaza solo ve al panadero en la entrega. Conservar el SVG mantiene
  // la caminata en curso y evita mover el texto que la familia está leyendo.
  const reparto = indice === 0 ? turno === 'entrega' : turno;
  const carga = indice === 0 ? cargaDelDia(dia,hora,llueve,turno) : '';
  if (indice === 0) {
    paisaje.style.setProperty('--pu-hora', `${hora%12*30}deg`);
    paisaje.style.setProperty('--pu-minuto', `${hora%1*360}deg`);
  }
  const hito = indice === 0 ? fiestasConfirmadas(S.red).find(f => f.dia === dia)?.id : '';
  const fase = escenaNavidena(html.dataset.turno,dia.slice(5),html.hasAttribute('data-navidad'));
  const oficio = oficioDeCalle(indice, html.dataset.turno, hora, llueve, fase);
  // En el mercado la cocinera levanta una pupusa del mostrador. En la
  // plaza, solo durante la entrega, la posición del puesto deja paso al vecino.
  const sitio = indice===1 ? oficio==='comal' : indice===0 && reparto && Boolean(oficio);
  const escena = [dia, indice, carga, reparto, hito, sitio, fase, indice === 0 && noche, geminidas, llueve, html.dataset.suelo === 'saltos', html.dataset.flor].join('|');
  const mismaCalle = conservar && escenaActual === escena;
  if (mismaCalle) {
    // Otra media hora puede cambiar la fase sin reiniciar el tren ni los gestos.
    if (noche) dibujarLunaDelValle($('pu-fase'));
    if ($('pu-luces')) iluminar($('pu-luces'));
    if (oficioActual === oficio) return;
  }
  escenaActual = escena;
  oficioActual = oficio;
  if (!mismaCalle) prepararEstacion(carga, dia, hora);
  const acto = indice === 0 ? fiestaDePlaza() : null;
  const relato = detalleNavideno(fase,indice,acto) || relatoDeOficio(oficio);
  let texto = paradas[indice][1];
  if (indice === 0) {
    if (llueve) texto = 'La lluvia salpica la fuente. La abuela y los pequeños se reúnen bajo el alero rojo.';
    else {
      if (turno === 'entrega') texto = 'La familia recibe el pan junto a la fuente.';
      else if (noche) texto = 'Los tres osos te dan las buenas noches.';
      if (relato) texto = fase && turno !== 'entrega' ? relato : texto + ' ' + relato;
      if (turno !== 'entrega') texto += ' Toca la torre para cambiar las luces.';
    }
  } else if (indice === 1 && turno === 'horno') texto = 'El panadero enciende el horno y carga la bicicleta.';
  else if (indice === 1 && turno === 'reparto') texto = 'El pan de la mañana sale rumbo a la plaza.';
  else if (relato) texto = indice === 3 ? relato + ' ' + texto : relato;
  if (hito === 'millon') texto += ' El globo del millón sobrevuela la plaza.';
  if (hito === 'halving') texto += ' Ocho faroles rodean la luna del halving.';
  if (geminidas) texto += ' Las Gemínidas cruzan el cielo.';
  if ($('pu-texto').textContent !== texto) $('pu-texto').textContent = texto;
  if (mismaCalle) {
    paisaje.querySelector('.pu-relevo').innerHTML = vecinoDeCalle(indice,oficio,fase);
    return;
  }
  mostrar(opciones, paisaje);
  $('pu-fiestas').hidden = indice !== 0;
  $('pu-retrato').hidden = indice !== 0 || !$('m-retrato').hidden;
  $('pu-fiestas').textContent = acto ? `Hoy · ${acto.titulo}` : 'Almanaque del valle';
  const enfocado = document.activeElement?.id === 'pu-luces';
  delete paisaje.dataset.luces;
  delete paisaje.dataset.alumbrado;
  paisaje.toggleAttribute('data-geminidas', geminidas);
  paisaje.innerHTML = calle(indice, {o:opciones, crece, familia, acto:acto?.id, turno, carga, hito, oficio, fase});
  if (noche) dibujarLunaDelValle($('pu-fase'));
  if (indice === 0) {
    const boton = document.createElement('button');
    boton.id = 'pu-luces';
    boton.type = 'button';
    boton.title = 'Luces de la plaza';
    boton.setAttribute('aria-label',boton.title);
    iluminar(boton);
    boton.addEventListener('click',()=>{
      lucesElegidas = boton.getAttribute('aria-pressed') !== 'true';
      iluminar(boton);
      $('montana').dataset.plaza = paisaje.dataset.luces;
      turnoElegido = luzAhora();
      relevo.observe(html,{attributeFilter:cambiosLuz});
    });
    paisaje.append(boton);
    if (enfocado) boton.focus({preventScroll:true});
  }
}

// 109 · Leer una foto del momento. El cambio de turno nunca inicia la voz.
const guia = $('pu-escuchar');
let narrando = false;
function disponible() { guia.hidden = !vozEspanol(); }
function detenerGuia() { if (narrando) callar(); }
function silencio() {
  narrando = false;
  guia.textContent = 'Escuchar';
  guia.setAttribute('aria-pressed', 'false');
}
guia.addEventListener('click', () => {
  if (narrando) { detenerGuia(); return; }
  if (!ventana.open || document.hidden) return;
  const relato = [$('pu-titulo').textContent, $('pu-texto').textContent];
  if (indice === 0) {
    const carga = paisaje.querySelector('.pu-linea')?.dataset.carga;
    if (carga) {
      const bultos = {flor:'flores', cafe:'sacos de café', milpa:'maíz', regalos:'regalos'};
      relato.push(`El tren trae ${bultos[carga]}. Un osezno saluda desde la ventanilla y la familia le devuelve el saludo.`);
    }
    const fiesta = fiestaDePlaza();
    if (fiesta) relato.push('En la plaza se celebra ' + fiesta.titulo + '.');
  }
  if (indice === 3) relato[1] = 'La familia recibe el correo en casa. En el patio espera ' + (opciones.amigo === 'perro' ? 'el perro.' : 'el gato.');
  narrando = leer(relato, { alTerminar: silencio });
  if (narrando) {
    guia.textContent = 'Detener';
    guia.setAttribute('aria-pressed', 'true');
  }
});
alCambiarVoces(disponible);
disponible();
ventana.addEventListener('click', e => {
  if (e.target.closest('button[aria-haspopup="dialog"]')) detenerGuia();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) detenerGuia(); });
window.addEventListener('pagehide', detenerGuia);

function visitar(i) {
  detenerGuia();
  indice = (i + lugares.length) % lugares.length;
  const enCasa = indice === 3;
  if (enCasa && $('pu-recorrido').contains(document.activeElement)) lugares[indice].focus({ preventScroll: true });
  casa.hidden = !enCasa;
  $('pu-recorrido').hidden = enCasa;
  lugares.forEach((b, n) => b.setAttribute('aria-pressed', String(n === indice)));
  $('pu-titulo').textContent = paradas[indice][0];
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
  puebloEnPrimerPlano(true);
  reloj.observe(html, { attributeFilter: ['data-media-hora', 'data-cielo', 'data-suelo', 'data-lluvia', 'data-tarde', 'data-flor', 'data-luces', 'data-turno', 'data-navidad'] });
}

$('m-pueblo').addEventListener('click', abrirPueblo);
$('pu-lente').addEventListener('click',e=>{
  detenerGuia();
  abrirLente(e.currentTarget,{zona:'plaza'});
});
function retomar() {
  if (!document.hidden && ventana.open) ilustrar(true);
}
const reloj = new MutationObserver(retomar);
document.addEventListener('visibilitychange', retomar);
window.addEventListener('libro:clima', retomar);
document.addEventListener('libro:fiesta-red', retomar);
window.addEventListener('libro:dia', () => {
  if (ventana.open) queueMicrotask(retomar);
});
$('pu-antes').addEventListener('click', () => visitar(indice - 1));
$('pu-despues').addEventListener('click', () => visitar(indice + 1));
lugares.forEach((b, i) => b.addEventListener('click', () => visitar(i)));
$('pu-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  if (ventana.open) return;
  detenerGuia();
  reloj.disconnect();
  document.querySelector('#d-lente[open]')?.close();
  trenEnPlaza(false);
  puebloEnPrimerPlano(false);
  delete paisaje.dataset.luces;
  delete paisaje.dataset.alumbrado;
  paisaje.replaceChildren();
});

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
