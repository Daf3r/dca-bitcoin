// Campamento 89. El mando se limita a la tele del libro. El modo de visitas
// usa un documento independiente, sin acceso a las compras o a este módulo.
import { aniosTronco, entero, hoyISO } from './lib.js';
import { postal } from './arte-postal.js';
import { pose } from './arte-osos-poses.js';

export function paginasSala(items, dibujos) {
  const anios = aniosTronco(items,hoyISO());
  const meses = new Map();
  for (const m of items) if (m.tipo !== 'venta') meses.set(Number(m.fecha.slice(0,4)), Number(m.fecha.slice(5,7)));
  const paginas = anios.reverse().filter(a=>a.nCompras).map(a=>({
    nombre:`El valle en ${a.anio}`, anio:a.anio, mes:meses.get(a.anio),
    texto:`${entero(a.nCompras)} ${a.nCompras === 1 ? 'compra' : 'compras'} en el libro. ${entero(a.comprados)} sats de entrada.${a.nVentas ? ` Salieron ${entero(a.vendidos)} sats.` : ''}`,
  }));
  // Alternar vistas da acceso a los dos tipos de página desde la primera vuelta.
  const lista = [];
  for (let i=0; i<Math.max(paginas.length,dibujos.length); i++) {
    if (paginas[i]) lista.push(paginas[i]);
    if (dibujos[i]) lista.push(dibujos[i]);
  }
  lista.push({ nombre:'La hora azul', kiosco:true, texto:'La familia recoge el puesto de la plaza. Quedan encendidos los faroles junto al lago.' });
  return lista;
}

export function laminaSala(pagina,quien) {
  // Separar los colores de la postal de los de Historia cuando está montada detrás.
  if (pagina.anio) return postal(pagina.anio,pagina.mes,quien)
    .replaceAll('id="po-', 'id="sala-po-').replaceAll('url(#po-', 'url(#sala-po-');
  return kiosco();
}

const repetir = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
function kiosco() {
  const bosque = repetir(49,i=>`M${i*15-9} 205v-18l-11 4 7-14 -5 1 9-19 -6 2 8-${10+(i*197)%20} 9 ${10+(i*197)%20} -6-2 9 19 -5-1 7 14 -11 -4Z`);
  const estrellas = repetir(49,i=>`<circle cx="${(i*97+153)%720}" cy="${(i*i*7)%132}" r="${.8+i%3*.54}"/>`);
  const farol = (x,y) => `<g transform="translate(${x} ${y})">
    <path fill="#67372f" d="M-11 -4H11L7 22H-7Z"/>
    <path class="sl-vela" fill="#ffe78a" d="M-8 -1H8L5 18H-5Z"/>
    <path fill="#452836" d="M-14 -2 0-12 14-2ZM-8 20H8V24H-8Z"/>
    <circle class="sl-vela" cy="7" r="45" fill="url(#sl-luz)"/>
  </g>`;
  return `<svg class="oso-ilu sl-kiosco" viewBox="0 0 720 420" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sl-cielo" x2="0" y2="1">
        <stop stop-color="#142358"/><stop offset=".34" stop-color="#675c9f"/><stop offset=".52" stop-color="#ffb372"/><stop offset=".84" stop-color="#195785"/>
      </linearGradient>
      <radialGradient id="sl-luz"><stop stop-color="#fff588" stop-opacity=".57"/><stop offset="1" stop-color="#ffad45" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="url(#sl-cielo)" d="M0 0H720V420H0Z"/>
    <g fill="#fff9c4">${estrellas}</g>
    <path fill="#ffefb9" d="M615 32A36 36 0 1 0 656 81A36 36 0 0 1 615 32Z"/>
    <path fill="#9786bf" d="M0 76 134 150 222 118 318 165 440 123 526 155 601 111 720 172V222H0Z"/>
    <path fill="#695b98" d="M0 141 120 89 205 161 287 149 369 197 544 102 597 155 720 92V221H0Z"/>
    <path fill="#ffc5ad" d="M66 112 120 89 162 125 120 102 103 111 98 104ZM501 126 544 102 567 125 544 114 538 121 533 116Z"/>
    <path fill="#25325b" d="${bosque}M0 188H720V212H0Z"/>
    <path fill="#353756" d="M0 192 224 208 128 225 476 213 725 198V217L506 236 693 224 720 222V312H0Z"/>
    <path fill="#648cbb" d="M471 214 720 204V268H377L538 251 462 246 652 232 423 230 512 223Z"/>
    <path fill="#ffd580" d="M580 214h56l-39 4ZM571 222h90l-52 3ZM580 235h72l-38 4ZM564 245h107l-75 5Z"/>
    <path fill="#1c3d49" d="M0 176Q186 252 448 269L720 242V420H0Z"/>
    <path fill="#775653" d="M0 276 386 251 720 273V412H0Z"/>
    <path fill="#aa7762" d="M0 290 304 267 604 277 443 284 380 308 189 306 156 338 344 344 710 317 426 372 0 346Z"/>
    <ellipse fill="#3e3741" cx="296" cy="301" rx="248" ry="26"/>
    <path fill="#8e5643" d="M94 273H421L450 287 419 304H100L65 288Z"/>
    <path fill="#d18e63" d="M65 278 94 263H421L450 278 420 290H98Z"/>
    <path fill="#54374a" d="M94 130H418V265H94Z"/>
    <g class="sl-puerta"><path fill="#c2784d" d="M142 143H366V251H142Z"/>
      <path stroke="#8d4c40" fill="none" stroke-width="4" d="${repetir(6,i=>`M142 ${155+i*17}H366`)}"/>
      <path fill="#754036" d="M142 247H366V256H142Z"/>
      <path fill="#eea653" d="M237 236H274V244H237Z"/>
    </g>
    <path fill="#f4c98e" d="M99 137H111V269H99ZM140 137H154V279H140ZM357 137H371V279H357ZM401 137H413V269H401Z"/>
    <path fill="#134a56" d="M42 149 241 62V43H271V62L474 149 364 165H145Z"/>
    <path fill="#358781" d="M89 134 242 63 156 146ZM264 64 354 146 445 136Z"/>
    <path fill="#61a599" d="M156 146 242 63 262 63 354 146Z"/>
    <path fill="#ffb257" d="M221 46 256 19 291 46ZM247 48H263V60H247Z"/>
    <path fill="none" stroke="#ecac75" stroke-width="6" d="M44 147 143 160H365L472 147"/>
    <g stroke="#603848" stroke-width="3" fill="none"><path d="M473 146Q552 221 685 149V273"/><path d="M167 164Q260 211 350 164"/></g>
    <path stroke="#ffdb80" class="sl-vela" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 24" d="M474 149Q552 224 685 152M167 167Q260 214 350 167"/>
    ${farol(104,169)}${farol(405,169)}${farol(679,155)}
    <g transform="translate(269 185)">${pose('mochila',{tam:119,plantar:false})}</g>
    <g transform="translate(426 191)">${pose('sobre',{tam:145,plantar:false})}</g>
    <path fill="#252138" d="M0 351H720V420H0Z"/>
    <path stroke="#79504d" stroke-width="10" fill="none" d="M0 349H720M0 400H720"/>
    <path fill="#173541" d="M0 349Q77 387 255 386Q556 430 720 343V420H0Z"/>
    <g fill="#ffa349">${repetir(25,i=>`<path d="M${(i*113)%720} ${372+(i*33)%40}l-5-12 7 5 6-8 -3 14Z"/>`)}</g>
    <g transform="translate(44 272)"><path fill="#543445" d="M-4 12H4V96H-4Z"/>${farol(0,0)}</g>
  </svg>`;
}
