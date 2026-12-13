// Campamento 89. El mando se limita a la tele del libro. El modo de visitas
// usa un documento independiente, sin acceso a las compras o a este módulo.
import { celebracionesDe, diasDelValle } from './dias-del-valle.js';
import { ilustracionDia } from './arte-almanaque.js';
import { aniosTronco, entero, fechaCorta, hoyISO } from './lib.js';
import { postal } from './arte-postal.js';
import { luna } from './montana.js';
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
    return {nombre,texto,h,franja,rotulo:'Mirador del lago',colores:cielo.colores(h)};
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

// Panorámica del muelle. El astro recorre el arco según la hora del valle.
// Las texturas del pinar, las estrellas y las ondas usan un solo trazado por plano.
// La hora es de El Salvador. La lámina no cambia el reloj, el clima o el saldo del libro.
export function paisajeDeFecha(dia, h, cielo = window.libroCielo, conGuia = true) {
  const epoca = cielo.epoca(dia), franja = cielo.franja(h);
  const fase = cielo.faseLunar(new Date(Date.parse(`${dia}T06:00:00Z`) + h * 36e5));
  const tintas = cielo.colores(h);
  const html = mirador({h,franja,colores:tintas,conGuia,recuerdo:{epoca, fase, mes:dia.slice(5,7)}});
  return {epoca, html};
}

// En verano, los maquilíshuats en flor. En invierno, los brotes y la niebla
// de la serranía. En diciembre, guirnaldas de luces sobre el embarcadero.
function ribera({epoca,mes},noche) {
  const lluvia = epoca === 'lluviosa', fiesta = mes === '12';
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

function mirador({h,franja,colores:v,recuerdo=null,conGuia=true}) {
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
      <path fill="#ffedc9" d="M453 278H411L453 235ZM457 278H479L457 248Z"/>
      <path fill="#9c4a3d" d="M407 281H486L472 290H420Z"/>
      <path fill="#ffe6b1" d="M398 291H487L420 294Z"/>
    </g>
    <path fill="${v['--pino0']}" d="M0 285Q112 313 260 322L389 381 602 326 720 305V408H0Z"/>
    <path fill="#603c36" d="M56 316H344L406 361H0V338ZM340 315H353V380H340Z"/>
    <path fill="#b8754c" d="M55 316H344L362 329H28ZM23 332H366L382 344H0ZM0 347H386L405 359H0Z"/>
    ${conGuia ? `<g transform="translate(145 216)">${pose(noche?'lee':'mochila',{tam:126,plantar:false})}</g>` : ''}
    <path fill="${v['--pino1']}" d="M0 129 49 215 30 209 77 282 51 269 108 347 78 335 96 371 160 364 292 408H0ZM313 408Q482 356 501 375L531 337 550 367 613 291 589 301 652 222 626 235 720 74V408Z"/>
    ${recuerdo ? ribera(recuerdo,noche) : ''}
    <path fill="#ffc36e" d="${repetir(23,i=>`M${(i*131)%716} ${381+i*23%26}l-5-9 6 4 6-5 -4 10Z`)}"/>
  </svg>`;
}
