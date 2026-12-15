// Campamento 89. El mando se limita a la tele del libro. El modo de visitas
// usa un documento independiente, sin acceso a las compras o a este módulo.
import { celebracionesDe, diasDelValle } from './dias-del-valle.js';
import { ilustracionDia } from './arte-almanaque.js';
import { aniosTronco, entero, fechaCorta, hoyISO } from './lib.js';
import { postal } from './arte-postal.js';
import { luna } from './montana.js';
import { cronista } from './arte-osos-poses.js';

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
  lista.push({ escena:'fiesta' }, { escena:'lago' });
  lista.push({ nombre:'La hora azul', kiosco:true, texto:'La familia recoge el puesto de la plaza. Quedan encendidos los faroles junto al lago.' });
  return lista;
}

// La luz y la fiesta se resuelven al pasar la página, también después de dormir la tele.
export function escenaDeSala(tipo, cielo = window.libroCielo, h = cielo.hora()) {
  const dia = cielo.dia(), franja = cielo.franja(h);
  if (tipo === 'lago') {
    const [nombre,texto] = {
      amanecer:['Primeras luces','La familia llega al mirador. El sol asoma por detrás de la sierra.'],
      dia:['El embarcadero','Una vela cruza el lago. En la otra orilla se asoman los techos del pueblo.'],
      atardecer:['Última travesía','Se encienden las casas junto al agua. La barca vuelve al pueblo.'],
      noche:['La bahía dormida','La luna deja un camino de plata entre el muelle y el bosque.'],
    }[franja];
    return {nombre,texto,h,franja,navidad:cielo.navidad(dia),rotulo:'Mirador del lago',colores:cielo.colores(h)};
  }
  const a = Number(dia.slice(0,4));
  const calendario = (anio) => diasDelValle(anio,cielo.pascua(anio));
  const fiestas = calendario(a), ahora = celebracionesDe(fiestas,dia)[0];
  const e = ahora ?? fiestas.find(f=>f.desde>dia) ?? calendario(a+1)[0];
  return {nombre:e.titulo,texto:e.relato,fiesta:e.id,rotulo:ahora?'Hoy en el valle':'Próxima fiesta · '+fechaCorta(e.desde)};
}

// Las cuatro luces se resuelven en la fecha de apertura. Solo se genera
// el SVG a la vista. Ninguna de estas horas se aplica al reloj de la app.
export function lucesDeSala(pagina, dia, cielo = window.libroCielo) {
  const lista = [6,12,17.7,21].map(h => escenaDeSala('lago',cielo,h));
  return {
    tipo:'lago', lista, inicio:lista.findIndex(p=>p.franja===pagina.franja),
    origen:pagina, desc:pagina.texto, svg:laminaSala(pagina),
    dibujar:i=>paisajeDeFecha(dia,lista[i].h,cielo).html,
  };
}

export function laminaSala(pagina,quien) {
  if (pagina.franja) return mirador(pagina);
  if (pagina.fiesta) return ilustracionDia(pagina.fiesta)
    .replace('<svg ', '<svg class="sl-fiesta" ').replaceAll('ca-cielo','sl-cielo-fiesta');
  // Separar los colores de la postal de los de Historia cuando está montada detrás.
  if (pagina.anio) return postal(pagina.anio,pagina.mes,quien)
    .replaceAll('id="po-', 'id="sala-po-').replaceAll('url(#po-', 'url(#sala-po-');
  const cielo = window.libroCielo;
  return kiosco(cielo.navidad(pagina.dia ?? cielo.dia()));
}

const repetir = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
// 360 · El encuadre comparte la cara del cronista. En la plaza el pequeño
// lleva una carta y en el embarcadero el mayor lee su libro al anochecer.
function vecinoDeSala(x, y, escala, oficio, navidad) {
  const carta = oficio === 'carta', lee = oficio === 'libro';
  const quien = carta ? 'chico' : lee ? 'grande' : 'mameluco';
  const bulto = carta
    ? `<rect x="104" y="160" width="88" height="49" rx="6" fill="#fff0be" stroke="#c0744c" stroke-width="3"/>
       <path stroke="#c48451" fill="none" stroke-width="3" d="M106 164l42 26 41-26m-82 41 27-24m29 1 26 24"/>
       <circle cx="148" cy="187" r="10" fill="#b9342c"/>
       <path fill="#ffe18a" d="M141 191l5-10 3 6 2-3 4 7Z"/>`
    : lee
      ? `<path fill="#a94136" d="M94 158l54 14 54-14v50l-54 10-54-10Z"/>
         <path fill="#ffdda0" d="M99 154q26 1 49 13 20-13 49-13v45l-49 12-49-12Z"/>
         <path stroke="#93634e" stroke-width="3" d="M148 167v41m-36-41 25 6m-25 3 21 5m26-8 26-7m-22 14 22-5"/>`
      : `<path stroke="#744332" stroke-width="9" fill="none" stroke-linecap="round" d="M104 152l16 53m71-53-15 53"/>
         <path fill="#ffc772" d="M144 169h8v29h-8zm-36-4h13v8h-13zm68 0h13v8h-13z"/>
         <path stroke="#694335" stroke-width="6" stroke-linecap="round" d="M205 151v79"/>
         <path stroke="#ffdb89" stroke-width="7" stroke-linecap="round" d="M205 155v12"/>`;
  return `<g class="sl-vecino oso-ilu" transform="translate(${x} ${y}) scale(${escala}) translate(-148 -232)">
    <ellipse cx="148" cy="231" rx="69" ry="11" fill="#152733" opacity=".45"/>
    <path fill="#5d3428" d="M111 204h26v28h-25q-23-1-11-12l10-2Zm48 0h26v14q20 4 9 13h-35Z"/>
    <path fill="#b56743" d="M108 211h29v8h-29zm51 0h29v8h-29Z"/>
    ${carta||lee?'':'<rect x="75" y="134" width="58" height="73" rx="16" fill="#a14234" stroke="#762f29" stroke-width="4"/><path stroke="#ffdb85" stroke-width="6" d="M76 153h29m-23 23h14"/>'}
    ${cronista(navidad,quien)}
    <path fill="#19475d" d="M114 149Q98 138 86 163T99 193l19-25Zm68 0q20-12 32 13t-17 30l-18-23Z"/>
    ${bulto}
    <path fill="#ffeac5" stroke="#d2966c" stroke-width="2.7" d="M91 181a14 14 0 1 0 28 0 14 14 0 1 0-28 0M${lee||carta?177:191} 181a14 14 0 1 0 28 0 14 14 0 1 0-28 0"/>
  </g>`;
}

function kiosco(navidad) {
  const bosque = repetir(49,i=>`M${i*15-9} 205v-18l-11 4 7-14 -5 1 9-19 -6 2 8-${10+(i*197)%20} 9 ${10+(i*197)%20} -6-2 9 19 -5-1 7 14 -11 -4Z`);
  const estrellas = repetir(49,i=>`M${(i*97+153)%720} ${(i*i*7)%132}h.2`);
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
    <path stroke="#fff9c4" fill="none" stroke-linecap="round" stroke-width="2.8" d="${estrellas}"/>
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
    <path fill="#52354a" d="M94 130H418V265H94Z"/>
    <path fill="#c37a51" d="M110 152h31v112h-31zm263 0h28v112h-28Z"/>
    <path fill="#f7a055" d="M145 158h220v87H145Z"/>
    <path fill="#fff0a6" d="M148 161h214v20H148Zm0 23h214v27H148Zm0 31h214v20H148Z"/>
    <path fill="#aa4c37" d="M146 212h216v5H146Zm0 24h216v8H146Z"/>
    <path fill="#ce682e" d="${repetir(8,i=>`M${157+i*25} 205q1-14 12-10 10 1 9 14-11 6-21 1Z`)}"/>
    <path stroke="#ffe6a0" stroke-width="3" d="${repetir(8,i=>`M${164+i*25} 196l6 8m0-8 5 6`)}"/>
    <path fill="#73413a" d="M166 222h22v14h-22ZM277 218h20v18h-20Zm-29 2h22v16h-22Z"/>
    <path fill="#2c716b" d="M183 220h21v16h-21ZM215 222h21v14h-21Zm89-5h22v19h-22Z"/>
    <g class="sl-puerta">
      <path fill="#c2784d" d="M142 143H366V251H142Z"/>
      <path stroke="#87483f" fill="none" stroke-width="4" d="${repetir(6,i=>`M142 ${155+i*17}H366`)}"/>
      <path stroke="#eda46a" fill="none" stroke-width="2" d="${repetir(6,i=>`M142 ${158+i*17}H366`)}"/>
      <path fill="#754036" d="M142 247H366V256H142Z"/>
      <rect x="232" y="235" width="45" height="10" rx="4" fill="#754036" stroke="#ffbe65" stroke-width="3"/>
    </g>
    <path fill="#ffdd98" d="M99 137H111V269H99ZM140 137H154V279H140ZM357 137H371V279H357ZM401 137H413V269H401Z"/>
    <path fill="#418785" d="M94 229h22v39H94Zm41 10h24v39h-24Zm217 0h24v39h-24zm44-10h22v39h-22Z"/>
    <path fill="#ffe69f" d="M94 234h22v4H94Zm41 10h24v4h-24Zm217 0h24v4h-24zm44-10h22v4h-22Z"/>
    <path fill="#174959" d="M42 149 241 62V43H271V62L474 149 364 165H145Z"/>
    <path fill="#318884" d="M55 145 242 63 145 152ZM264 64 359 152 459 146Z"/>
    <path fill="#62aca1" d="M156 151 242 63 265 63 351 151Z"/>
    <path fill="#13676e" d="M251 62l-5 89h15l-3-89Zm-14 0-100 90h6l97-86Zm32 2 94 88h14Z"/>
    <path fill="#fdc571" d="M221 46 256 19 291 46ZM247 48H263V60H247Z"/>
    <path fill="#6f3a3a" d="M222 46h69v5h-69zm-11 24h89l-8-7h-73Z"/>
    <path fill="none" stroke="#ecac75" stroke-width="6" d="M44 147 143 160H365L472 147"/>
    <path stroke="#ffc567" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 13" d="M150 156h207"/>
    <circle cx="255" cy="135" r="25" fill="#2f4c50" stroke="#ffce78" stroke-width="4"/>
    <path fill="#ffdd8f" d="M236 146l14-25 8 14 6-8 11 19Z"/>
    <path fill="#fff4d7" d="M244 132l6-11 6 11-7-4Z"/>
    <path stroke="#623e41" stroke-width="5" fill="none" d="M473 146Q552 207 678 146V273M167 164Q260 211 350 164"/>
    <path stroke="#ffdb80" class="sl-vela" fill="none" stroke-width="8" stroke-linecap="round" stroke-dasharray="1 24" d="M474 149Q552 210 678 149M167 167Q260 214 350 167"/>
    ${farol(104,169)}${farol(405,169)}${farol(679,155)}
    <path fill="#703a38" d="M182 226h68l-6 44h-55Z"/>
    <path fill="#e89b4d" d="M183 226h66v8h-66Zm5 33h57v6h-57Z"/>
    <path fill="#f5c469" d="M186 244h62v6h-62Z"/>
    <path fill="#3c865b" d="M214 227q-33-4-40-21 22 0 36 11-10-15-7-24 17 6 18 26 9-18 33-13-12 19-40 21Z"/>
    <path fill="#f97954" d="M176 208l-6-11 8 3 3-7 5 14Zm24-5-7-12 8 3 2-7 8 14Zm40 7-2-14 7 5 6-7 1 13Z"/>
    ${vecinoDeSala(326,287,.49,'viaje',navidad)}
    ${vecinoDeSala(487,323,.66,'carta',navidad)}
    <path fill="#252138" d="M0 351H720V420H0Z"/>
    <path stroke="#79504d" stroke-width="10" fill="none" d="M0 349H720M0 400H720"/>
    <path fill="#173541" d="M0 349Q77 387 255 386Q556 430 720 343V420H0Z"/>
    <g fill="#ffa349">${repetir(25,i=>`<path d="M${(i*113)%720} ${372+(i*33)%40}l-5-12 7 5 6-8 -3 14Z"/>`)}</g>
    <g transform="translate(44 272)"><path fill="#543445" d="M-4 12H4V96H-4Z"/>${farol(0,0)}</g>
  </svg>`;
}

// Panorámica del muelle. El astro recorre el arco según la hora del valle.
// Las texturas del pinar, las estrellas y las ondas usan un solo trazado por plano.
// La hora es de El Salvador. La lámina no cambia el reloj, el clima o el saldo del libro.
export function paisajeDeFecha(dia, h, cielo = window.libroCielo, conGuia = true) {
  const epoca = cielo.epoca(dia), franja = cielo.franja(h);
  const fase = cielo.faseLunar(new Date(Date.parse(`${dia}T06:00:00Z`) + h * 36e5));
  const tintas = cielo.colores(h);
  const html = mirador({h,franja,colores:tintas,conGuia,recuerdo:{epoca, fase, navidad:cielo.navidad(dia)}});
  return {epoca, html};
}

// En verano, los maquilíshuats en flor. En invierno, los brotes y la niebla
// de la serranía. En diciembre, guirnaldas de luces sobre el embarcadero.
function ribera({epoca,navidad:fiesta},noche) {
  const lluvia = epoca === 'lluviosa';
  const copa = lluvia ? ['#164c48','#408868','#9ccb78'] : fiesta ? ['#184043','#30705e','#ebaa56'] : ['#792f4b','#d45469','#ff9d92'];
  const rama = `<path fill="#412f3a" d="M0 30Q85 0 164 64L100 39L142 99L81 36L15 65L0 196Z"/>
    ${repetir(3,j=>`<path fill="${copa[j]}" d="${repetir(27,i=>{
      const x=(i*53+17*j)%182-16,y=19+(i*i*13+19*j)%45-x*.13-j*14;
      const r=35-j*8-(i*7)%10;
      return `M${x-r} ${Math.round(y)}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`;
    })}"/>`)}`;
  const luces = fiesta ? `<path fill="none" stroke="#542e35" stroke-width="3" d="M-5 76Q98 161 190 34"/>
    <path fill="#ffe7a3" class="dr-luces" d="${repetir(9,i=>{
      const t=(i+1)/10;
      return `M${Math.round(-5+206*t-11*t*t)} ${Math.round(77+170*t-212*t*t)}l4 7-5 5-5-6Z`;
    })}"/>` : '';
  const hojas = `<path class="dr-hojas" fill="${noche?'#ffe8a7':copa[2]}" d="${repetir(12,i=>`M${i*61+8} ${98+(i*43)%207}q2-8 10-6-3 7-10 6Z`)}"/>`;
  return `<g opacity="${noche?.7:1}">${rama}<g transform="translate(720 0) scale(-.71 .71)">${rama}</g></g>${luces}${hojas}`;
}

function mirador({h,franja,colores:v,recuerdo=null,conGuia=true,navidad=recuerdo?.navidad}) {
  const noche = franja==='noche', luz = franja==='dia'?'#c8f3de':'#ffe18a';
  const t = noche ? ((h+6)%24)/12 : Math.min(1,Math.max(0,(h-5)/14));
  const x = Math.round(70+t*580), y = noche && recuerdo ? 43 : Math.round(138-88*Math.sin(Math.PI*t));
  const bosque = repetir(68,i=>`M${11*i-8} 225v-12h-8l6-10h-4l8-${10+i*13%17} 8 ${10+i*13%17}h-4l6 10h-8v12Z`);
  const reflejo = repetir(15,i=>`M${x-12+(i*29)%32-i*1.5} ${235+i*6}h${7+i*3}l-8 2h-${8+i*3}Z`);
  const casas = repetir(7,i=>`<g transform="translate(${414+i*39} ${196+i*19%10})">
    <path fill="${i%2?'#bd7759':'#da9b68'}" d="M0 7 13-3 29 7V23H0Z"/>
    <path fill="${v['--monte-sombra']}" d="M-4 9 13-5 34 9Z M9 23V14H16V23Z"/>
    <path fill="${luz}" d="M2 13h5v6H2Z M20 13h6v6h-6Z"/>
  </g>`);
  return `<svg class="sl-lago" viewBox="0 0 720 408" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="sl-hora" x2="0" y2="1">
        <stop stop-color="${v['--c0']}"/><stop offset=".33" stop-color="${v['--c2']}"/><stop offset=".57" stop-color="${v['--c4']}"/>
        <stop offset=".61" stop-color="${v['--lejos']}"/><stop offset="1" stop-color="${v['--monte-sombra']}"/>
      </linearGradient>
    </defs>
    <path fill="url(#sl-hora)" d="M0 0H720V408H0Z"/>
    <path fill="white" opacity="${v['--estrellas']}" d="${repetir(60,i=>`M${(i*199)%720} ${(i*i*3+17*i)%147}l1-2 1 2-1 2Z`)}"/>
    <circle fill="${v['--halo']}" cx="${x}" cy="${y}" r="55"/>
    ${noche && recuerdo ? luna(x,y,31,recuerdo.fase) : `<circle fill="${v['--astro']}" cx="${x}" cy="${y}" r="31"/>`}
    <path class="sl-bruma" fill="${v['--nube']}" d="M45 79q30-8 44-5 23-22 50-2 50-3 68 7ZM390 119q30-8 64-7 34-28 69-2 40-2 85 9Z"/>
    <path fill="${v['--lejos']}" d="M0 76 127 148 202 103 311 160 409 92 493 162 638 93 720 151V223H0Z"/>
    <path fill="${v['--medio']}" d="M0 118 84 149 235 61 377 175 470 139 552 170 720 97V224H0Z"/>
    <path fill="${v['--monte']}" d="M0 85 112 173 235 61 219 124 331 208 484 176 556 198 614 172 720 145V225H0Z"/>
    <path fill="${v['--nieve']}" d="M172 118 235 61 295 109 243 88 233 103 211 95 205 107ZM365 122 409 92 434 113 411 105 404 111 398 107Z"/>
    ${recuerdo?.epoca==='lluviosa' ? '<path fill="#caecef" opacity=".34" d="M0 164Q145 172 236 146T421 162T720 168V201Q606 185 449 203T173 192T0 210Z"/>' : ''}
    <path fill="${v['--pino0']}" d="${bosque}"/>
    ${casas}
    <path fill="${v['--pino1']}" d="M0 206 93 223 180 227 325 214 550 223 720 207V226L583 232 510 226 367 231 290 225 209 232 110 230 0 237Z"/>
    <path fill="${v['--astro']}" opacity=".73" d="${reflejo}"/>
    <path fill="${luz}" opacity=".52" d="${repetir(29,i=>`M${(i*163)%680} ${239+i*89%88}l${9+i%21} 1-17 1Z`)}"/>
    <g class="sl-barca">
      <path fill="${luz}" opacity=".37" d="M405 289h85l-28 6h-35l20 2-10 3h26l-17 3-36-4 6-3h-21Z"/>
      <path fill="none" stroke="#57343c" stroke-width="3" d="M453 231v51m-36-6h64"/>
      <path fill="#fbf2ca" d="M450 273H414Q443 254 449 236ZM457 273H484Q472 254 457 244Z"/>
      <path fill="#e6925e" d="M450 273h-9l8-31Zm7 0h8l-8-23Zm-2-42h-19l5 5-5 4h19Z"/>
      <path fill="#77453d" d="M407 279Q457 284 489 276L472 290H421Z"/>
      <path fill="#ffbc70" d="M407 279Q449 282 489 276L483 282Q451 287 412 283Z"/>
      <path fill="${luz}" d="M391 291H487L420 294ZM380 288h21l-7 1Z"/>
    </g>
    <path fill="${v['--pino0']}" d="M0 285Q112 313 260 322L389 381 602 326 720 305V408H0Z"/>
    <path fill="#603c36" d="M56 316H344L406 361H0V338ZM340 315H353V380H340Z"/>
    <path fill="#b8754c" d="M55 316H344L362 329H28ZM23 332H366L382 344H0ZM0 347H386L405 359H0Z"/>
    <path fill="#df985e" d="M55 316H344l2 3H52Zm-30 16h340l3 3H20Zm-25 15h386l2 3H0Z"/>
    <path fill="#794333" d="M80 319h42l-11 2H89Zm175 20h70l-20 2h-29Zm-37 15h37l32 2h-59Z"/>
    <path fill="#674039" d="M285 295h22v55h-22Z"/>
    <ellipse cx="296" cy="295" rx="11" ry="4" fill="#d19b70"/>
    <path fill="none" stroke="#ffda94" stroke-width="3.5" d="M284 302h23m-23 6h23m0-5q20 28 41 3"/>
    <g fill="${luz}" opacity=".55"><path d="M521 234l13 1-19 1Zm63 4h43l-35 2Zm-14-5h40l-26 2Z"/></g>
    ${conGuia ? vecinoDeSala(187,342,.65,noche?'libro':'viaje',navidad) : ''}
    <path fill="${v['--pino1']}" d="M0 129 49 215 30 209 77 282 51 269 108 347 78 335 96 371 160 364 292 408H0ZM313 408Q482 356 501 375L531 337 550 367 613 291 589 301 652 222 626 235 720 74V408Z"/>
    ${recuerdo ? ribera(recuerdo,noche) : ''}
    <path fill="#ffc36e" d="${repetir(23,i=>`M${(i*131)%716} ${381+i*23%26}l-5-9 6 4 6-5 -4 10Z`)}"/>
  </svg>`;
}
