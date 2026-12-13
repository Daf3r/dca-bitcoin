// 164 y 186 · Cada refugio tiene una ventana a la misma hora para ambas
// fechas. La visita solo cambia el contenido del diálogo, nunca el reloj.
import { $ } from './estado.js';
import { fechaLarga, hoyISO, nombreHito } from './lib.js';
import { paisajeDeFecha } from './sala.js';
import { pose } from './arte-osos-poses.js';

const refugios = {
  cabana: {titulo:'La cabaña del bosque', hora: 7, guia:'lee', detalle:'Un oso lee junto a la chimenea.'},
  mirador: {titulo:'El mirador del lago', hora: 17.5, guia:'mochila', detalle:'Un oso con mochila descansa junto a las plantas.'},
  observatorio: {titulo:'El observatorio', hora: 21, guia:'sobre', detalle:'Un oso con una carta espera junto al telescopio.'},
};
const casa = $('d-refugio');
let entrada;

function rincon(tipo) {
  if (tipo === 'observatorio') return `<g>
    <path d="M552 233 512 319M552 233 594 319M552 234 546 316" fill="none" stroke="#c88c4d" stroke-width="9"/>
    <circle cx="552" cy="227" r="17" fill="#253453" stroke="#dca952" stroke-width="5"/>
    <g class="rf-tubo"><g transform="translate(552 220) rotate(-30)">
      <path fill="#162241" d="M-76-9H-18V10H-76Z"/>
      <path fill="#f2ac5f" d="M-54-16 72-25V25L-54 16Z"/>
      <path fill="#8f553e" d="M-54 4 72 5V21L-54 16Z"/>
      <path fill="#fff2ae" d="M-54-13 72-21V-13L-54-8Z"/>
      <path fill="#21304b" d="M-56-18H-45V18H-56ZM-5-21H8V21H-5ZM54-27H72V27H54Z"/>
      <ellipse fill="#44abc1" stroke="#f9e5a3" stroke-width="4" cx="74" rx="9" ry="26"/>
      <path fill="#cefbff" d="M71-1q-2-15 4-20l2 5Z"/>
    </g></g>
  </g>`;
  if (tipo === 'mirador') return `<g>
    <g class="rf-hojas">
      <path fill="#2d6854" d="M550 267Q466 171 516 154Q547 170 550 240Q577 142 612 179Q615 236 550 267"/>
      <path fill="#609f66" d="M550 267Q456 245 462 206Q500 188 541 245Q519 155 557 145Q581 165 550 246Q626 187 638 227Q640 262 550 267Z"/>
      <path stroke="#b4d574" stroke-width="4" fill="none" d="M548 264 489 222M548 264 553 167M548 264 608 232"/>
    </g>
    <path fill="#a44b36" d="M502 255H602L591 318H515Z"/>
    <path fill="#ec8851" d="M510 257H562V318H517ZM496 249H607V267H496Z"/>
    <path fill="none" stroke="#ffe392" stroke-width="5" d="M518 281l14 11 14-11 14 11 14-11 14 11"/>
  </g>`;
  return `<g>
    <path fill="#45303c" d="M548 0H610V199H548Z"/>
    <path fill="#79504a" d="M554 0H565V200H554Z"/>
    <rect x="501" y="161" width="149" height="163" rx="18" fill="#392433" stroke="#a66849" stroke-width="7"/>
    <rect x="515" y="184" width="121" height="109" rx="25" fill="#702c26" stroke="#ec9c52" stroke-width="5"/>
    <circle cx="574" cy="249" r="113" fill="url(#rf-fuego)"/>
    <path class="rf-llama" fill="#ff8f22" d="M525 281Q505 237 548 221Q537 245 553 239L576 192Q600 214 591 249L615 228Q634 252 612 281Z"/>
    <path class="rf-llama" fill="#fff3a1" d="M545 284Q531 267 563 246L580 222Q574 259 601 259L593 285Z"/>
    <path stroke="#60352d" fill="none" stroke-linecap="round" stroke-width="12" d="m539 276 69 11m-61 2 47-12"/>
    <path fill="#a56b51" d="M483 151H661V170H483Z"/>
    <path fill="#fdc277" d="M483 150H661V156H483Z"/>
  </g>`;
}

function interior(tipo) {
  const noche = tipo === 'observatorio';
  const tabla = noche ? '#30344e' : tipo === 'mirador' ? '#225754' : '#814033';
  const madera = Array.from({length:14},(_,i)=>`M${i*52} 0v345`).join('');
  return `<div class="rf-ventana"></div>
    <svg class="rf-marco" viewBox="0 0 720 400" aria-hidden="true">
      <defs>
        <radialGradient id="rf-fuego"><stop stop-color="#ffd47e" stop-opacity=".84"/><stop offset="1" stop-color="#ff872f" stop-opacity="0"/></radialGradient>
        <pattern id="rf-tabla" width="720" height="400" patternUnits="userSpaceOnUse">
          <path d="M0 0H720V400H0Z" fill="${tabla}"/>
          <path d="${madera}" stroke="#110f24" stroke-width="4" opacity=".42"/>
          <path d="${madera}" transform="translate(4 0)" stroke="#fff4c7" stroke-width="2" opacity=".18"/>
        </pattern>
      </defs>
      <path fill="url(#rf-tabla)" fill-rule="evenodd" d="M0 0H720V400H0ZM64 289V114Q64 34 185 34H478Q594 34 594 114V289Z"/>
      <path fill="none" stroke="#382235" stroke-width="16" d="M64 289V114Q64 34 185 34H478Q594 34 594 114V289ZM170 37V287M464 34V287"/>
      <path fill="none" stroke="#d09860" stroke-width="5" d="M69 289V114Q69 40 185 40H478Q588 40 588 114V289ZM175 43V287M469 40V287"/>
      <path fill="#ffedc1" opacity=".13" d="M187 45H238L181 278H180ZM420 46H443L358 277H336Z"/>
      <path fill="#512438" d="M29 280H623V304H29Z"/>
      <path fill="#e9a265" d="M26 277H626V287H26Z"/>
      <path fill="#392336" d="M0 0H720V16H0ZM0 315H720V400H0Z"/>
      <path fill="#af6747" d="M0 320H720V400H0Z"/>
      <path fill="#713843" d="M0 336H720V339H0ZM0 372H720V376H0ZM236 320 155 400H169L240 320ZM610 320 720 390V400L601 320Z"/>
      <ellipse cx="292" cy="350" rx="218" ry="35" fill="#723642"/>
      <ellipse cx="292" cy="346" rx="210" ry="32" fill="#277076" stroke="#ffd478" stroke-width="6" stroke-dasharray="14 5"/>
      ${rincon(tipo)}
      <g class="rf-farol">
        <path d="M109 0V66" stroke="#302339" stroke-width="5"/>
        <circle cx="109" cy="86" r="94" fill="url(#rf-fuego)"/>
        <path fill="#312233" d="M82 75 109 48 136 75 127 114H91Z"/>
        <path fill="#ffe08d" d="M91 79H127L121 108H96Z"/>
        <path fill="#fff6c7" d="M104 82H114V108H104Z"/>
      </g>
      <path fill="#4d3042" d="M6 314H165V346H6Z M37 336H53V400H37ZM123 336H139V400H123Z"/>
      <path fill="#ffbe7a" d="M3 312H169V323H3Z"/>
      <path fill="none" stroke="#ffc98c" stroke-width="7" d="M100 286h20q10 12-10 15H99"/>
      <path fill="#ee944f" d="M53 275H110V297Q110 313 83 313T53 297Z"/>
      <ellipse cx="81.5" cy="275" rx="28.5" ry="6" fill="#ffe39c"/>
      <ellipse cx="81.5" cy="276" rx="23" ry="4" fill="#632f25"/>
      <path class="rf-vapor" fill="none" stroke="#fff6ce" stroke-width="5" stroke-linecap="round" opacity=".7" d="M74 261q15-11 4-21t3-23m12 41q9-9 4-18"/>
    </svg>
    <div class="rf-oso">${pose(refugios[tipo].guia,{tam:200,plantar:false})}</div>`;
}

function mirar(primera) {
  const { tipo, fecha } = entrada;
  const dia = primera ? fecha : hoyISO(), info = refugios[tipo];
  const {html, epoca} = paisajeDeFecha(dia,info.hora);
  casa.querySelector('.rf-ventana').innerHTML = html.replaceAll('sl-hora','rf-hora');
  $('rf-llegada').setAttribute('aria-pressed',String(primera));
  $('rf-hoy').setAttribute('aria-pressed',String(!primera));
  $('rf-fecha').textContent = `${fechaLarga(dia)} · Época ${epoca}`;
  $('rf-lamina').setAttribute('aria-label', `${info.detalle} Al fondo, el lago en época ${epoca}.`);
}
document.addEventListener('libro:refugio', ({ detail:{m,fecha} }) => {
  const tipo = m < 1e6 ? 'cabana' : m < 1e7 ? 'mirador' : 'observatorio';
  entrada = { tipo, fecha };
  casa.dataset.estancia = tipo;
  $('rf-cota').textContent = `Campamento · ${nombreHito(m)}${m < 1e8 ? ' sats' : ''}`;
  $('rf-t').textContent = refugios[tipo].titulo;
  $('rf-lamina').innerHTML = interior(tipo);
  $('rf-dias').hidden = !fecha || fecha === hoyISO();
  mirar(false);
  casa.showModal();
  casa.scrollTop = 0;
});
$('rf-llegada').onclick = () => mirar(true);
$('rf-hoy').onclick = () => mirar(false);
$('rf-cerrar').onclick = () => casa.close();
casa.addEventListener('close', () => {
  if (casa.open) return;
  entrada = null;
  $('rf-lamina').replaceChildren();
  $('rf-cota').textContent = $('rf-fecha').textContent = '';
});
