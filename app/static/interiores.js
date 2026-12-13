// 164 y 186 · Cada refugio tiene una ventana a la misma hora para ambas
// fechas. La visita solo cambia el contenido del diálogo, nunca el reloj.
import { $ } from './estado.js';
import { fechaLarga, hoyISO, nombreHito, nombreRefugio, refugioDeHito } from './lib.js';
import { paisajeDeFecha } from './sala.js';
import { guiaDeAltura, pose } from './arte-osos-poses.js';

const refugios = {
  cabana: {hora: 7, guia:'lee', detalle:'Un oso lee junto a la chimenea.'},
  mirador: {hora: 17.5, guia:'mochila', detalle:'Un oso con mochila descansa junto a las plantas.'},
  observatorio: {hora: 21, guia:'sobre', detalle:'Un oso con una carta espera junto al telescopio.'},
  faro: {hora:18.75, tabla:'#30384d', detalle:'El farero lleva un salvavidas junto a la linterna del faro.', dibujar:linterna},
  estacion: {hora:8.5, tabla:'#753d3c', detalle:'Una cabina roja cuelga del cable. El guía ofrece el billete de viaje.', dibujar:terminal},
  jardin: {hora:9, tabla:'#23595a', detalle:'Un brote nuevo junto al cristal. El jardinero trae otra planta.', dibujar:macetas},
  biblioteca: {hora:16, tabla:'#713d38', detalle:'Un estante de libros y el guardián de los relatos del valle.', dibujar:estante},
  molino: {hora:10.5, tabla:'#6f4840', detalle:'El molinero trae una espiga mientras giran las aspas.', dibujar:aspas},
  reloj: {hora:6.25, tabla:'#3d4860', detalle:'El relojero lleva un reloj de bolsillo. Detrás, el péndulo marca el compás.', dibujar:pendulo},
  puente: {hora:17, tabla:'#2d4a61', detalle:'Un puente colgante une dos montañas. El guía trae la brújula.', dibujar:viaducto},
  planetario: {hora:22, tabla:'#272d58', detalle:'El guía lleva un planeta entre las órbitas del planetario.', dibujar:planetas},
  sol: {hora:6.5, tabla:'#814033', detalle:'Un sol de latón recibe el primer rayo de la mañana.', dibujar:girasol},
};
const casa = $('d-refugio');
let entrada;

// 239 · Delante de la ventana queda libre el centro para el lago y el
// guía. Cada oficio ocupa el rincón derecho del cuarto de madera.
function linterna() {
  return `<ellipse fill="#291f39" cx="604" cy="346" rx="93" ry="13" opacity=".65"/>
    <path fill="#56334a" d="M574 222h65l29 121H538Z"/><path fill="#943e31" d="M578 210h49l-14 133h-61Z"/>
    <path fill="#fef0d0" d="M571 245l73-2 7 32-89 17Z"/><path fill="#ffcd6a" d="M544 330h120l5 13H540ZM543 205h126v19H543Z"/>
    <path fill="#382536" d="M550 201v-91h109v91Zm-14-93 68-56 71 56Z"/>
    <path fill="#cd5637" d="M550 101l54-49 22 49Z"/><path fill="#ffdb81" d="M600 30h9v24h-9ZM532 103h146v10H532ZM540 197h132v11H540Z"/>
    <g class="rf-baliza">
      <path d="M589 140 213 53V251l376-83Z" fill="#ffec9b" opacity=".24"/>
      <path d="M567 121h74v68h-74Z" fill="#ffbd57"/>
      <circle cx="604" cy="155" r="96" fill="url(#rf-fuego)"/>
      <path fill="#fffada" d="M604 124l7 22 23 9-23 8-7 24-9-24-23-8 23-9Z"/>
    </g>
    <path fill="#33243c" d="M553 114h9v84h-9Zm94 0h9v84h-9ZM582 317v-11a13 13 0 0 1 26 0v11Z"/>
    <path fill="#ffe8a6" d="M588 315v-9a7 7 0 0 1 14 0v9Z"/>`;
}

function terminal(){
  return `<path stroke="#271d36" stroke-width="8" d="M464 94 720 23"/>
    <path d="M444 83h39v26h-39Z" fill="#462738"/>
    <path d="M450 88h27v6h-27Zm2 11h5v5h-5Zm16 0h5v5h-5Z" fill="#ffc65f"/>
    <g class="rf-cabina">
      <path d="M554 68l69-19m-36 10 9 27-7 27" fill="none" stroke="#13253d" stroke-width="14" stroke-linejoin="round"/>
      <path d="M554 63l69-19m-35 17 8 25-6 20" fill="none" stroke="#ffc466" stroke-width="5"/>
      <circle cx="565" cy="64" r="7" fill="#ffeab2"/><circle cx="613" cy="51" r="7" fill="#ffeab2"/>
      <path fill="#d64432" d="M500 138q0-36 30-36h114q27 0 33 36l9 75q2 39-31 39H524q-35 0-33-38Z"/>
      <path fill="#f8844c" d="M507 136q-1-27 26-27h77v116h-99l-10-15Z"/>
      <path fill="#172c43" d="M512 139h160l6 66H503Z"/>
      <path fill="#5faeb2" d="M521 147h36v49h-41Zm45 0h36v49h-36Zm48 0h38l7 49h-45Z"/>
      <path fill="#a6e0df" d="M536 147h15l-23 49h-12ZM589 147h13l-27 49h-9v-8ZM635 147h13l-22 49h-12Z"/>
      <path fill="#ffe69f" d="M506 126h165v8H506ZM493 210h191v7H493ZM573 222l10 15 8-10 15 17h-51Z"/>
      <path fill="#6f333a" d="M525 252h132v8H525Z"/>
    </g>
    <path fill="#412438" d="M526 345v-56h123v56h-9v-46H536v46Z"/>
    <path fill="#ffe189" d="M511 277h152v21H511Z"/><path fill="#98523d" d="M542 282h90v5h-90Z"/>`;
}

function macetas(){
  const hoja=(x,y,k,clara)=>`<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#164b49" d="M-8 0q-55-12-61-87 38-10 63 27-23-37 15-100 29 60 0 105 34-60 65-41Q66-15 6 0Z"/>
    <path fill="${clara}" d="M-8-19Q-65-47-69-87ZM10-159Q31-95 0-44ZM8-32Q34-103 74-96Z"/>
    <path fill="#9f4935" d="M-49-9h97L35 59H-37Z"/><path fill="#ed8848" d="M-45-5h58L6 59h-43Z"/>
    <path fill="#ffe084" d="M-54-14H51V-1H-54ZM-38 23h79v6h-79Z"/>
    <path fill="#ff886c" d="M-19-82q-33-11-7-24-4-25 16-13 23-10 19 11 19 24-12 27Z"/>
    <circle cx="-11" cy="-101" r="9" fill="#ffed83"/></g>`;
  return `<path fill="#42283a" d="M552 183h132v164H552Z"/><path fill="#e9a065" d="M538 174h156v14H538Z"/>
    ${hoja(620,129,.76,'#72db88')}${hoja(630,293,.9,'#7abe56')}${hoja(528,310,.67,'#86d29a')}`;
}
function estante(){
  const libros = [70,54,65,73,48,66,69,50,70,62,64,53,68,70];
  return `<path fill="#402337" d="M506 97h180v247H506Z"/>
    <path fill="#b46541" d="M493 94h206v14H493ZM508 108h11v237h-11ZM674 108h11v237h-11ZM516 192h164v10H516Zm0 93h164v10H516Z"/>
    <path fill="#ffc978" d="M497 90h199v7H497ZM519 191h154v4H519Zm0 92h154v4H519ZM516 336h161v7H516Z"/>
    ${libros.map((alto,i)=>{
      const tinta=['#328988','#b8544c','#efab49','#496895','#7e4858'][i%5];
      return `<g transform="translate(${524+(i%7)*21} ${(i<7?191:283)-alto})"><rect width="18" height="${alto}" rx="2" fill="${tinta}"/>
        <path fill="#ffe8a7" d="M3 6h12v3H3Zm0 ${alto-16}h12v3H3Zm4-14h4v9H7Z"/></g>`;
    }).join('')}
    <path fill="#d5a955" d="M595 42q-23-13-46-9v39q21 0 46 11 23-11 44-11V33q-24-2-44 9Z"/>
    <path fill="#fff0be" d="M591 44q-16-11-37-10v29l37 10Zm7 0 37-10v29l-37 10Z"/>`;
}

function aspas(){
  const pala='<path fill="#efaf59" d="M-5 3v-94h30v63L5-17V3Z"/><path fill="#ffedbf" d="M3-85h15v49H3Z"/><path stroke="#b67043" stroke-width="4" d="M3-70h17M3-53h17"/>';
  return `<path fill="#e3a865" d="M562 193h71l31 144H537Z"/><path fill="#9d5038" d="M562 193h49l-31 144h-43Z"/>
    <path fill="#40273b" d="M526 330h152v15H526ZM596 330v-40a17 17 0 0 1 34 0v40Z"/>
    <path fill="#be4b3a" d="M539 196q17-28 60-57 39 28 60 57Z"/>
    <path fill="#ffe4a4" d="M545 239h98v13h-98ZM605 326v-33a8 8 0 0 1 16 0v33Z"/>
    <g transform="translate(600 162)"><g class="rf-aspas">
      ${[25,115,205,295].map(g=>`<g transform="rotate(${g})">${pala}</g>`).join('')}
      <circle r="17" fill="#6e3541"/><circle r="9" fill="#ffb353"/>
    </g></g>`;
}

function pendulo(){
  return `<path fill="#47243a" stroke="#cb793b" stroke-width="11" d="M552 328V123a52 52 0 0 1 104 0v205Z"/>
    <g class="rf-pendulo"><path stroke="#c48642" stroke-width="7" d="M604 115V270"/>
      <circle fill="#ffc459" cx="604" cy="267" r="23"/><circle fill="#ffe997" cx="600" cy="260" r="11"/></g>
    <path fill="#a75638" d="M531 311h149v39H531ZM528 97l76-64 77 64Z"/>
    <path fill="#ffc564" d="M532 320h148v8H532ZM516 94h176v9H516Z"/>
    <g transform="translate(604 140)"><circle r="66" fill="#ffc564"/><circle r="58" fill="#252540"/>
      <circle r="50" stroke="#ffe9ac" stroke-width="6" fill="none" stroke-dasharray="1 25.18" stroke-linecap="round"/>
      <g class="rf-agujas" stroke="#fff5d6" stroke-linecap="round">
        <path stroke-width="9" d="M0 0V-31"/><path stroke-width="6" d="M0 0V-42"/>
      </g>
      <circle r="7" fill="#ff9c56"/>
    </g>`;
}
function viaducto(){
  // Un paso colgante a escala sobre la repisa.
  return `<path fill="#8f533b" d="M486 318h214v28H486Z"/><path fill="#ffe29c" d="M482 313h220v9H482Z"/>
    <path stroke="#ffca73" stroke-width="4" fill="none" d="M487 231 522 126Q590 283 659 126l43 106M540 158v72M565 188v42M590 201v29M615 188v42M640 158v72"/>
    <path fill="#a14538" d="M509 131h25v183h-25ZM647 131h25v183h-25Z"/>
    <path fill="#ff9c56" d="M515 140h8v159h-8ZM653 140h8v159h-8Z"/>
    <path fill="#432438" d="M474 229h238v20H474ZM500 300h42v13H500ZM640 300h42v13H640Z"/>
    <path fill="#ffd17a" d="M475 224h235v8H475ZM502 128l18-24 24 24ZM637 128l22-24 22 24Z"/>
    <g class="rf-barca">
      <path fill="#ff9a54" d="M551 290h71l-16 14h-41Z"/>
      <path fill="#fff1ca" d="M583 284v-31l-28 31Zm5-27v27h24Z"/>
    </g>`;
}

function planetas(){
  const anillo = '<ellipse rx="86" ry="25" fill="none" stroke="#ffe8ad" stroke-width="4"/>';
  return `<path fill="#985640" d="M505 324h189v21H505ZM595 199h16v125h-16Z"/><path fill="#ffbe70" d="M524 326q67-55 150 0Z"/>
    <g transform="translate(601 207)"><g class="rf-orbitas">
      <g transform="rotate(-30)">${anillo}</g><g transform="rotate(37)">${anillo}</g>
      <circle r="48" fill="#805282"/><path fill="#d78985" d="M-43-21A48 48 0 0 1 47 8Q0-19-43-21"/>
      <path stroke="#ffca82" stroke-width="8" fill="none" d="M-45 0Q0 7 33 33"/>
      <path stroke="#fff0b9" stroke-width="6" fill="none" d="M-84-9C-105 24 77 55 84 7"/>
      <circle cx="-63" cy="-58" r="14" fill="#7ddccd"/><circle cx="-68" cy="-61" r="5" fill="#dbfff3"/>
      <circle cx="79" cy="-33" r="10" fill="#ffac42"/>
    </g></g>
    <path fill="#ffe181" d="M552 93l5 15 15 5-15 4-5 16-4-16-16-4 16-5ZM684 64l2 10 11 4-11 4-2 11-4-11-10-4 10-4Z"/>`;
}

function girasol(){
  return `<path fill="#945033" d="M563 328l33-130h17l31 130Z"/><path fill="#ffd590" d="M524 319h153v16H524Z"/>
    <g transform="translate(602 175)">
      <circle r="130" fill="url(#rf-fuego)"/>
      <g class="rf-sol">
        ${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30})" fill="${i%2?'#ffc866':'#e6833d'}" d="M-14-62 0-106 15-62Z"/>`).join('')}
        <circle r="69" fill="#f89b3c"/><circle r="58" fill="#fff4b5"/>
        <path fill="#b35534" d="M-40 21-8-23 11-1 22-14 42 21H30L22 4 10 16-8-4-26 21Z"/>
      </g>
    </g>`;
}


function rincon(tipo) {
  if (refugios[tipo].dibujar) return refugios[tipo].dibujar();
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
  const info = refugios[tipo];
  const tabla = info.tabla ?? (tipo === 'observatorio' ? '#30344e' : tipo === 'mirador' ? '#225754' : '#814033');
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
    <div class="rf-oso">${info.guia ? pose(info.guia,{tam:200,plantar:false}) : guiaDeAltura('futuro',tipo)}</div>`;
}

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
  const {html, epoca} = paisajeDeFecha(dia,h,cielo,false);
  casa.dataset.franja = cielo.franja(h);
  if (tipo === 'reloj') {
    const [horaria,minutera] = casa.querySelectorAll('.rf-agujas path');
    horaria.setAttribute('transform',`rotate(${h%12*30})`);
    minutera.setAttribute('transform',`rotate(${h%1*360})`);
  }
  const cuando = `${texto} · ${franjaBreve[casa.dataset.franja]}`;
  $('rf-reloj').textContent = texto;
  instante.setAttribute('aria-valuetext',cuando);
  casa.querySelector('.rf-ventana').innerHTML = html.replaceAll('sl-hora','rf-hora');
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

document.addEventListener('libro:refugio', ({ detail:{m,fecha} }) => {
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
});
$('rf-llegada').onclick = () => mirar(true);
$('rf-hoy').onclick = () => mirar(false);
$('rf-cerrar').onclick = () => casa.close();
casa.addEventListener('close', () => {
  if (casa.open) return;
  cancelAnimationFrame(pendiente);
  pendiente = 0;
  entrada = null;
  $('rf-lamina').replaceChildren();
  $('rf-cota').textContent = $('rf-fecha').textContent = '';
});
