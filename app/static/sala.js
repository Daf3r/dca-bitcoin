// Campamento 89. El mando se limita a la tele del libro. El modo de visitas
// usa un documento independiente, sin acceso a las compras o a este módulo.
import { celebracionesDe, diasDelValle } from './dias-del-valle.js';
import { foto } from './foto.js';
import { LAMINAS, LUZ, lamina, valleDeFecha } from './fondos.js';
import { aniosTronco, entero, fechaCorta, hoyISO } from './lib.js';
import { postal } from './arte-postal.js';
import { luna } from './montana.js';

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
  lista.push({ nombre:LAMINAS.azul[0], kiosco:true, texto:LAMINAS.azul[1] });
  return lista;
}

// La luz y la fiesta se resuelven al pasar la página, también después de dormir la tele.
export function escenaDeSala(tipo, cielo = window.libroCielo, h = cielo.hora()) {
  const dia = cielo.dia(), franja = cielo.franja(h);
  if (tipo === 'lago') {
    const [nombre,texto] = LAMINAS[LUZ[franja]];
    return {nombre,texto,h,franja,dia,rotulo:'El valle a esta hora'};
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
    dibujar:i=>valleDeFecha(dia,lista[i].h,cielo,'sl-lago').html,
  };
}

export function laminaSala(pagina,quien) {
  if (pagina.franja) return valleDeFecha(pagina.dia,pagina.h,undefined,'sl-lago').html;
  if (pagina.fiesta) return foto(`fiesta-${pagina.fiesta}`,[960,600],'sl-fiesta');
  // Separar los colores de la postal de los de Historia cuando está montada detrás.
  if (pagina.anio) return postal(pagina.anio,pagina.mes,quien)
    .replaceAll('id="po-', 'id="sala-po-').replaceAll('url(#po-', 'url(#sala-po-');
  return lamina('azul',window.libroCielo.navidad(pagina.dia ?? window.libroCielo.dia()),'sl-kiosco');
}

const repetir = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');

// Lo que se ve por la ventana de un refugio (interiores.js), a cualquier hora del día. El astro recorre el arco según la hora del valle.
// Las texturas del pinar, las estrellas y las ondas usan un solo trazado por plano.
// La hora es de El Salvador. La lámina no cambia el reloj, el clima o el saldo del libro.
export function paisajeDeFecha(dia, h, cielo = window.libroCielo) {
  const epoca = cielo.epoca(dia), franja = cielo.franja(h);
  const fase = cielo.faseLunar(new Date(Date.parse(`${dia}T06:00:00Z`) + h * 36e5));
  const tintas = cielo.colores(h);
  const html = mirador({h,franja,colores:tintas,recuerdo:{epoca, fase, navidad:cielo.navidad(dia)}});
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

function mirador({h,franja,colores:v,recuerdo}) {
  const noche = franja==='noche', luz = franja==='dia'?'#c8f3de':'#ffe18a';
  const t = noche ? ((h+6)%24)/12 : Math.min(1,Math.max(0,(h-5)/14));
  const x = Math.round(70+t*580), y = noche ? 43 : Math.round(138-88*Math.sin(Math.PI*t));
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
    ${noche ? luna(x,y,31,recuerdo.fase) : `<circle fill="${v['--astro']}" cx="${x}" cy="${y}" r="31"/>`}
    <path class="sl-bruma" fill="${v['--nube']}" d="M45 79q30-8 44-5 23-22 50-2 50-3 68 7ZM390 119q30-8 64-7 34-28 69-2 40-2 85 9Z"/>
    <path fill="${v['--lejos']}" d="M0 76 127 148 202 103 311 160 409 92 493 162 638 93 720 151V223H0Z"/>
    <path fill="${v['--medio']}" d="M0 118 84 149 235 61 377 175 470 139 552 170 720 97V224H0Z"/>
    <path fill="${v['--monte']}" d="M0 85 112 173 235 61 219 124 331 208 484 176 556 198 614 172 720 145V225H0Z"/>
    <path fill="${v['--nieve']}" d="M172 118 235 61 295 109 243 88 233 103 211 95 205 107ZM365 122 409 92 434 113 411 105 404 111 398 107Z"/>
    ${recuerdo.epoca==='lluviosa' ? '<path fill="#caecef" opacity=".34" d="M0 164Q145 172 236 146T421 162T720 168V201Q606 185 449 203T173 192T0 210Z"/>' : ''}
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
    <path fill="${v['--pino1']}" d="M0 129 49 215 30 209 77 282 51 269 108 347 78 335 96 371 160 364 292 408H0ZM313 408Q482 356 501 375L531 337 550 367 613 291 589 301 652 222 626 235 720 74V408Z"/>
    ${ribera(recuerdo,noche)}
    <path fill="#ffc36e" d="${repetir(23,i=>`M${(i*131)%716} ${381+i*23%26}l-5-9 6 4 6-5 -4 10Z`)}"/>
  </svg>`;
}
