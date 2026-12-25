// 164 y 186 · Cada refugio tiene una ventana a la misma hora para ambas
// fechas. La visita solo cambia el contenido del diálogo, nunca el reloj.
import { $ } from './estado.js';
import { fechaLarga, hoyISO, nombreHito, nombreRefugio, refugioDeHito } from './lib.js';
import { pintarLago } from './vista-lago.js';
import { alIrse } from './ventanas.js';

const refugios = {
  cabana: {hora: 7, detalle:'Un oso lee junto a la chimenea.'},
  mirador: {hora: 17.5, detalle:'Un oso con mochila y bastón descansa junto a una planta grande.'},
  observatorio: {hora: 21, detalle:'El astrónomo mira su telescopio. En la pared, un mapa de estrellas.'},
  faro: {hora:18.75, detalle:'El farero lleva un salvavidas junto a la linterna del faro.'},
  estacion: {hora:8.5, detalle:'Una cabina roja cuelga del cable. El guía ofrece el billete de viaje.'},
  jardin: {hora:9, detalle:'Dos repisas con macetas en flor. La abuela trae otra planta.'},
  biblioteca: {hora:16, detalle:'La maestra lee junto a un estante de libros con su globo terráqueo.'},
  molino: {hora:10.5, detalle:'La panadera trae unas espigas. Detrás, las aspas y los sacos de harina.'},
  reloj: {hora:6.25, detalle:'El cartero lleva un reloj de bolsillo junto a la torre del reloj y su péndulo.'},
  puente: {hora:17, detalle:'La maqueta de un puente colgante entre dos montañas. El guía trae la brújula.'},
  planetario: {hora:22, detalle:'El astrónomo lleva un planeta. A su lado, el sol y sus órbitas.'},
  sol: {hora:6.5, detalle:'Un sol de latón sonríe sobre unos girasoles. El osito de la camisita celebra la mañana.'},
};
const casa = $('d-refugio');
let entrada;

// (500) El cuarto es una foto del valle en 3D (`foto-cuarto-*.webp`, valle3d/cuartos.json) con la ventana transparente: detrás va el lago a la
// hora que se elija. Encima, solo lo que se mueve: el resplandor del farol, el vaho del café y las agujas de la torre del reloj.
const interior = (tipo) => `<div class="rf-ventana"></div><i class="rf-cuarto rf-${tipo}"></i><i class="rf-farol"></i><i class="rf-vapor"></i>${
  tipo === 'reloj' ? '<span class="rf-agujas"><i></i><i></i></span>' : tipo === 'cabana' ? '<i class="rf-llama"></i>' : ''}`;

const instante = $('rf-instante');
const franjaBreve = {noche:'noche', amanecer:'amanecer', dia:'día', atardecer:'atardecer'};
const dos = n => String(n).padStart(2, '0');
let pendiente = 0;

// Al deslizar mantenemos vivos el oso, el fuego y los mecanismos. Solo
// se vuelve a pintar el paisaje, como mucho una vez por fotograma.
function ventana() {
  cancelAnimationFrame(pendiente);
  pendiente = 0;
  const {tipo, dia} = entrada;
  const h = instante.valueAsNumber / 4, cielo = window.libroCielo;
  const texto = `${dos(Math.floor(h))}:${dos((h%1)*60)}`;
  const epoca = cielo.epoca(dia);
  casa.dataset.franja = cielo.franja(h);
  if (tipo === 'reloj') {
    const [horaria,minutera] = casa.querySelectorAll('.rf-agujas i');
    horaria.style.rotate = `${h%12*30}deg`;
    minutera.style.rotate = `${h%1*360}deg`;
  }
  const cuando = `${texto} · ${franjaBreve[casa.dataset.franja]}`;
  $('rf-reloj').textContent = texto;
  instante.setAttribute('aria-valuetext',cuando);
  // En la época lluviosa la tarde viene nublada; en la seca, limpia.
  pintarLago(casa.querySelector('.rf-ventana'), h, epoca === 'lluviosa' && h >= 13 ? 'nubes' : '');
  $('rf-lamina').setAttribute('aria-label', `${refugios[tipo].detalle} Al fondo, el lago en época ${epoca}. ${cuando}.`);
}

function mirar(primera) {
  entrada.dia = primera ? entrada.fecha : hoyISO();
  const epoca = window.libroCielo.epoca(entrada.dia);
  $('rf-llegada').setAttribute('aria-pressed',String(primera));
  $('rf-hoy').setAttribute('aria-pressed',String(!primera));
  $('rf-fecha').textContent = `${fechaLarga(entrada.dia)} · Época ${epoca}`;
  ventana();
}

instante.oninput = () => { pendiente ||= requestAnimationFrame(ventana); };
$('rf-restablecer').onclick = () => {
  instante.value = String(refugios[entrada.tipo].hora * 4);
  ventana();
};

export function abrirRefugio({m,fecha}) {
  const tipo = refugioDeHito(m);
  entrada = { tipo, fecha };
  instante.value = String(refugios[tipo].hora * 4);
  casa.dataset.estancia = tipo;
  $('rf-cota').textContent = `Campamento · ${nombreHito(m)}${m < 1e8 ? ' sats' : ''}`;
  $('rf-t').textContent = nombreRefugio(tipo);
  $('rf-lamina').innerHTML = interior(tipo);
  $('rf-dias').hidden = !fecha || fecha === hoyISO();
  mirar(false);
  casa.showModal();
  casa.scrollTop = 0;
}
$('rf-llegada').onclick = () => mirar(true);
$('rf-hoy').onclick = () => mirar(false);
$('rf-cerrar').onclick = () => casa.close();
casa.addEventListener('close', () => {
  if (casa.open) return;
  cancelAnimationFrame(pendiente);
  pendiente = 0;
  entrada = null;
  alIrse(casa, () => {
    $('rf-lamina').replaceChildren();
    $('rf-cota').textContent = $('rf-fecha').textContent = '';
  });
});
