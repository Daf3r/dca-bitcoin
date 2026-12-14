// 256 · En el puesto de la cima. Se carga al acercarse desde Equipo.
// Son las tres figuras de la montaña, también aquí sin cifras del libro.
import { K_OSO, osos } from './arte-osos.js';

const dias={
  turno:['Puesto de señales','Saludar a los tres','Toca un oso para ver su señal al guía.'],
  sol:['Guardia de mediodía','Saludar a los tres','El mayor se ha puesto el sombrero de palma para vigilar el sendero.'],
  navidad:['Navidad en la cima','Encender la Navidad','Toca un vigía para descubrir su señal.'],
  fiesta:['Fiesta en la cima','Dar la señal','La primera bandera del día se ve hasta la plaza.'],
  lluvia:['Bajo la lona','Llamar entre la lluvia','Los tres se resguardan mientras pasa el aguacero.'],
  espaldas:['La hora dorada','Encender los faroles','Los vigías miran el último sol del valle.'],
  estrellas:['Noche de Gemínidas','Pedir un deseo','Están contando estrellas fugaces.'],
  duermen:['Buenas noches','Encender los faroles','Los tres duermen juntos, bien arropados.'],
  doce:['Las doce en la cima','Lanzar luces','La fiesta de medianoche ya llegó a la cima.'],
};

function momento(d) {
  if (['duermen','espaldas','estrellas'].includes(d.cumbre)) return d.cumbre;
  if (['nb-doce','f31-doce','n25-polvora','e1-polvora'].includes(d.turno)) return 'doce';
  if (d.tu?.includes('capote')) return 'lluvia';
  if (d.navidad!==undefined) return 'navidad';
  if (d.fiesta) return 'fiesta';
  return d.cumbre==='sol'?'sol':'turno';
}

const silencios = [
  'Se enciende una lucecita junto al pequeño.',
  'La luz del farol grande alcanza el sendero.',
  'El último farol ilumina el pinar.',
];
const voces=[
  'El pequeño te manda un corazón.',
  'El mayor te ha visto por el catalejo.',
  'El del mameluco te saluda con la bandera.',
];
const juntas={
  duermen:'Tres luces en la nieve. Los ositos siguen soñando.',
  espaldas:'Las tres luces marcan el camino de vuelta.',
  estrellas:'Tres estrellas cruzan el cielo del valle.',
  doce:'La cima responde con tres flores de luz.',
  navidad:'Las luces se encienden desde la cima hasta el pinar.',
};

// Cielo, contraluz en las aristas, nubes, pinar y vereda de nieve.
// Cada hora mantiene su propia paleta al abrir el observatorio.
const tintas={
  dia:['#2d9fc8','#9de0da','#ffe7ad','#8abcc5','#497a9f','#33617a','#195564','#13404c','#effffd','#b9e2e9','#829ec1'],
  tarde:['#514987','#e78581','#ffd987','#b6768f','#795674','#56446b','#48365a','#2d264b','#fff0cf','#e5abc0','#977899'],
  noche:['#0b153d','#253679','#4c91a2','#455e94','#354471','#223056','#162a4c','#0f203e','#dbeeff','#80a0d0','#546aa2'],
  lluvia:['#345675','#73a2af','#bed7dc','#7897b9','#5b749c','#365570','#264767','#1b3551','#effffd','#accada','#6e89a6'],
};
const brillo=(x,y,s,tono='#fff2b1')=>`<path fill="${tono}" transform="translate(${x} ${y}) scale(${s})" d="M0 -10 2 -2 8 0 2 2 0 10 -2 2 -8 0 -2 -2Z"/>`;
function pinar(x,y,t,color,luz) {
  return `<g transform="translate(${x} ${y}) scale(${t})">
    <path fill="${color}" d="M0 0 13 31 8 29 20 53 11 49 26 74 3 69 2 82H-2L-4 69 -25 75 -10 50 -20 54 -8 30 -13 32Z"/>
    <path fill="${luz}" opacity=".58" d="M0 2 3 22 12 31 1 27 6 41 19 53 1 47 10 65 25 73 1 67Z"/>
    <path fill="#dcf8f6" opacity=".83" d="M0 0 7 17 1 14 -6 18ZM-7 29 -14 42 -8 39 -9 43 -4 39 -1 31ZM7 49 16 63 11 60 9 62 3 54Z"/>
  </g>`;
}
function panorama(hora,escena) {
  const [cenit,medio,base,nube,roca,fondo,pino,bosque,nieve,hielo,sombra]=tintas[hora];
  const noche=hora==='noche', tarde=hora==='tarde';
  const sol=tarde?316:126;
  return `<defs>
    <linearGradient id="vg-cielo" x2="0" y2="1"><stop stop-color="${cenit}"/><stop offset=".55" stop-color="${medio}"/><stop offset="1" stop-color="${base}"/></linearGradient>
    <radialGradient id="vg-halo"><stop stop-color="#ffea88" stop-opacity=".88"/><stop offset="1" stop-color="#ffbd4b" stop-opacity="0"/></radialGradient>
    <linearGradient id="vg-aurora" x2=".1" y2="1"><stop stop-color="#46faca" stop-opacity="0"/><stop offset=".85" stop-color="#73ffc4" stop-opacity=".48"/><stop offset="1" stop-color="#d0fded" stop-opacity=".05"/></linearGradient>
    <linearGradient id="vg-laton" x2="0" y2="1"><stop stop-color="#bf662d"/><stop offset=".2" stop-color="#ffdc82"/><stop offset=".47" stop-color="#ffeeb2"/><stop offset=".5" stop-color="#eba43f"/><stop offset="1" stop-color="#a34d27"/></linearGradient>
  </defs>
  <path fill="url(#vg-cielo)" d="M0 0H520V194H0Z"/>
  ${noche ? `<path fill="url(#vg-aurora)" d="M-20 -72 546 -20 497 40Q432 113 346 56T159 71Q75 118 -40 105Z"/>
    <path fill="url(#vg-aurora)" d="M124 -68H510L478 43Q422 89 360 57T208 43L112 95Z"/>
    ${Array.from({length:41},(_,i)=>`<circle cx="${(53*i+113)%515}" cy="${(i*23+37)%98}" r="${.55+(i%4)*.29}" fill="#fff8db"/>`).join('')}
    <circle cx="118" cy="56" r="43" opacity=".34" fill="url(#vg-halo)"/>
    <path d="M124 35A21 21 0 1 0 140 64A23 23 0 0 1 124 35Z" fill="#fff2b9"/>
    ${brillo(172,40,.7)}${brillo(338,25,.55)}${brillo(400,46,.9)}${brillo(64,62,.4)}`
  : escena==='lluvia'?'':`<circle cx="${sol}" cy="64" r="106" fill="url(#vg-halo)"/><circle cx="${sol}" cy="64" r="${tarde?37:24}" fill="#fff5bf"/>`}
  <path fill="${nieve}" opacity="${noche ? .14 : .56}" d="M0 68H82L65 65 61 59 50 59 41 54 32 55 24 61 11 58 0 61ZM300 46H497L467 43 440 44 430 39 421 39 408 32 399 32 390 38 382 38 376 42 329 43ZM94 76H211L200 73 152 72 135 74Z"/>
  <path fill="${nube}" d="M0 103 31 68 59 92 78 86 115 112 182 48 195 59 206 70 242 96 265 80 276 84 314 53 367 97 403 76 411 80 453 51 524 95V196H0Z"/>
  <path fill="${roca}" d="M0 104 31 68 21 95 71 129 128 133 182 48 174 75 187 112 206 114 245 93 269 107 314 53 300 94 314 87 332 130 381 129 453 51 431 102 468 119 494 87 521 121V185H0Z"/>
  <path fill="${nieve}" d="M4 97 31 68 53 87 33 78 24 88 25 83ZM146 83 182 48 207 71 187 63 191 76 179 66 164 83 167 71ZM285 77 314 53 345 79 319 66 317 75 310 68 292 89 300 71ZM412 80 453 51 491 75 454 60 460 72 450 65 432 82 440 66Z"/>
  <path fill="${fondo}" d="M0 83 62 113 100 107 129 140 165 112 245 146 322 112 374 127 446 93 463 110 510 83 520 84V202H0Z"/>
  <path fill="${nube}" opacity=".8" d="M0 128Q86 116 182 140T361 130Q421 115 520 130V172H0Z"/>
  <path fill="${pino}" d="M0 123 98 159 210 176 379 157 520 116V198H0Z"/>
  ${[[22,73,1.58],[54,112,1],[144,131,.66],[178,99,1],[313,128,.84],[338,103,1.06],[443,124,.92],[502,80,1.44],[481,113,1.12]].map(([x,y,s])=>pinar(x,y,s,bosque,pino)).join('')}
  <path fill="${hielo}" d="M0 176 47 159 96 171 127 168 200 180 341 165 438 176 503 161 520 166V276H0Z"/>
  <path fill="${nieve}" d="M0 186 64 168 121 175 98 185 273 176 194 195 336 184 406 191 520 171V276H0Z"/>
  <path fill="${hielo}" d="M0 217 53 219 16 224 117 229 142 237 80 245 226 251 105 259 79 276H0ZM520 204 430 216 457 220 351 236 482 229 450 237 520 235Z"/>
  <path fill="${sombra}" opacity=".6" d="M0 246 51 251 0 264ZM405 245 520 229 520 276H470L500 258ZM80 264 194 257 121 271Z"/>
  <path fill="${hielo}" d="M233 258 244 255 254 259 245 262ZM263 266 276 262 288 267 275 271ZM198 269 214 264 221 268 206 274ZM323 248 364 245 337 252Z"/>
  ${brillo(169,226,.56,'white')}${brillo(318,213,.6,'white')}${brillo(141,247,.74,'white')}`;
}

const grupo=[
  {quien:'chico',x:95,y:208,s:6.24/K_OSO},
  {quien:'grande',x:247,y:224,s:8.26/K_OSO},
  {quien:'mameluco',x:395,y:209,s:7.04/K_OSO},
];

function catalejo(estrellas) {
  // Codo fijo al hombro. La mano descansa debajo del ocular y lo
  // acompaña unos pocos grados, incluso al mirar hacia las Gemínidas.
  const alto=estrellas?91:121;
  return `<path fill="#b99880" d="M278 174Q315 179 322 144L326 ${alto}H304L293 145 274 151Z"/>
    <path fill="#fff7e7" d="M278 166Q308 175 317 143L322 ${alto}H305L293 144 274 152Z"/>
    <path class="oso-grande" fill="var(--oso-marino)" d="M269 171 278 158 303 144 311 168 285 188Z"/>
    <path fill="#ffca55" d="M298 147 302 145 311 168 307 171Z"/>
    <g transform="translate(274 ${estrellas?102:116}) rotate(${estrellas?-32:-11})">
    <g class="vg-catalejo" transform="scale(.89 1)">
      <path d="M0 -8H25V8H0Z" fill="#153242" stroke="#3c2a36" stroke-width="2"/>
      <path d="M12 -8H36V8H12ZM33 -12H64V12H33Z" fill="url(#vg-laton)" stroke="#593333" stroke-width="1.6"/>
      <path d="M37 -11H59V11H37ZM0 -10H7V10H0Z" fill="#243748"/>
      <path d="M37 -8H59V-3H37Z" fill="#547386"/>
      <ellipse cx="64" rx="9" ry="15" fill="#edab53" stroke="#9b4c34" stroke-width="2"/>
      <ellipse cx="65" rx="6.7" ry="12" fill="#103955"/>
      <path d="M59 2Q64 4 71 -2Q69 -14 64 -11Q60 -9 59 2Z" fill="#55c7d5"/>
      <ellipse cx="65" cy="-6" rx="2.5" ry="3" fill="white"/>
      <circle cx="43" cy="13" r="12" fill="#dfba93"/><circle cx="43" cy="11" r="11" fill="#fff1d1"/>
      <path fill="none" stroke="#dfb68a" stroke-width="1.6" stroke-linecap="round" d="M38 4 37 9M42 3 41 8"/>
      ${brillo(67,-13,.82)}
    </g>
  </g>`;
}
function estandarte(patrias,navidad) {
  const tono=patrias?'#1c62c6':navidad?'#d4343b':'#fb642a';
  return `<g transform="translate(423 180) rotate(12)">
    <path d="M-4 -11Q23 -35 4 -61L-2 -58 -12 -19Z" fill="#e4c9aa"/>
    <g class="vg-bandera">
      <path fill="#6a3632" d="M-3 -116H3V9Q0 14 -3 9Z"/>
      <path fill="#ffbc6b" d="M-1 -115H2V8H-1Z"/>
      <circle cy="-117" r="5.2" fill="#824430"/><circle cy="-119" r="4.6" fill="#ffce59"/>
      <path fill="#9e3a2b" d="M3 -110Q20 -117 37 -110L31 -70Q23 -72 3 -66Z"/>
      <path fill="${tono}" d="M2 -112Q17 -118 32 -114T65 -115L54 -94 65 -78Q47 -72 32 -76T2 -71Z"/>
      <path fill="#fff" opacity=".22" d="M24 -115 34 -113 35 -75 22 -77Z"/>
      ${patrias?'<path fill="#fff" d="M2 -99Q20 -105 34 -101T58 -101L54 -94 58 -88Q45 -85 30 -89T2 -85Z"/>'
        :navidad?'<path fill="#fff4c9" d="M27 -109 36 -96 33 -96 42 -85 30 -85 30 -81 24 -81 24 -85 12 -85 21 -96 18 -96Z"/>'
        :'<path fill="#fff4da" d="M10 -86 23 -100 29 -93 37 -105 51 -85 35 -94 29 -88 22 -94Z"/>'}
    </g>
    <circle cy="-3" r="11" fill="#c69979"/><circle cy="-5" r="10" fill="#fff0d1"/>
    <path d="M3 -12 7 -11M3 -8 8 -7" stroke="#deb798" stroke-width="1.6" stroke-linecap="round"/>
  </g>`;
}
function corazon() {
  return `<g transform="translate(95 182)">
    <g class="vg-corazon">
      <path fill="#a72941" d="M0 -11C-17 -36 -40 -10 0 18C40 -10 17 -36 0 -11Z"/>
      <path fill="#fc5458" d="M0 -12C-16 -34 -35 -12 0 13C35 -12 16 -34 0 -12Z"/>
      <path stroke="#ffdfbb" stroke-width="3" d="M-13 -9Q-13 -15 -7 -14" stroke-linecap="round" fill="none"/>
    </g>
    ${[-1,1].map(l=>`<g transform="scale(${l} 1)"><circle cx="18" cy="2" r="9.6" fill="#c99376"/><circle cx="18" r="9" fill="#fff1cc"/><ellipse cx="17" cy="2" rx="4.1" ry="3.6" fill="#fba28e"/></g>`).join('')}
  </g>`;
}
function farol(x,y,s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="3" cy="0" rx="20" ry="4" fill="#24315c" opacity=".48"/>
    <ellipse cy="-15" rx="33" ry="34" fill="url(#vg-halo)" opacity=".43"/>
    <circle cy="-37" r="5.5" fill="none" stroke="#6c3434" stroke-width="2.5"/>
    <path fill="#582c3d" d="M-6 -37H6L15 -26 11 -24 10 -6 14 -4V0H-14V-4L-10 -6 -11 -24 -15 -26Z"/>
    <path fill="#e18343" d="M-4 -35H4L11 -27H-11ZM-11 -4H11V-2H-11Z"/>
    <path fill="#ffcd57" d="M-9 -24H9L8 -6H-8Z"/>
    <path fill="#fff5cd" d="M0 -22Q11 -9 0 -7Q-8 -9 0 -22Z"/>
    <circle class="vg-encendida" cy="-15" r="58" fill="url(#vg-halo)"/>
  </g>`;
}
function manta(i,{x,y,s}) {
  return `<g transform="translate(${x} ${y}) scale(${(s*K_OSO/7).toFixed(2)})">
    <path fill="${['#a53a45','#235181','#176c6d'][i]}" d="M-48 -19Q-42 -56 -21 -49T21 -48Q41 -53 51 -16V1Q0 10 -51 -2Z"/>
    <path fill="#fff3cd" d="M-42 -38Q-14 -32 0 -39T41 -39L45 -32Q8 -40 3 -32T-46 -32ZM-48 -10Q0 0 49 -8V-3Q0 4 -49 -6Z"/>
    <path fill="#ffbc62" d="M-42 -22 -36 -28 -30 -22 -36 -16ZM-24 -21 -18 -27 -12 -21 -18 -15ZM-6 -20 0 -26 6 -20 0 -14ZM12 -21 18 -27 24 -21 18 -15ZM30 -22 36 -28 42 -22 36 -16Z"/>
  </g>`;
}

function mochila(i,{x,y,s}) {
  const [fondo,solapa]=[['#803648','#e9524d'],['#8c442d','#ee8b3b'],['#1d3767','#478abc']][i];
  return `<g transform="translate(${x} ${y}) scale(${(s*K_OSO/7).toFixed(2)})">
    <path fill="none" d="M-16 -27Q-21 -53 -32 -48M16 -27Q21 -53 32 -48" stroke="#542e39" stroke-width="6"/>
    <circle cy="1" r="9" fill="#fff5dc"/>
    <path fill="${fondo}" d="M-19 -42Q0 -54 19 -42L23 -12Q0 -4 -23 -12Z"/>
    <path fill="${solapa}" d="M-16 -37H16L18 -16Q0 -10 -18 -16Z"/>
    <path fill="#563043" d="M-18 -42H18L16 -28H-16Z"/>
    <path fill="${solapa}" d="M-21 -44Q0 -49 21 -44L17 -32H-17Z"/>
    <path fill="#fff2bf" d="M-4 -35H4V-28H-4ZM-10 -18L-4 -24 0 -21 3 -26 10 -18Z"/>
    <rect x="-28" y="-54" width="56" height="10" rx="5" fill="#eec586"/>
    <path fill="#754139" d="M-17 -54H-12V-43H-17ZM12 -54H17V-43H12Z"/>
  </g>`;
}

function marco(navidad,lluvia,fiesta) {
  if (lluvia) return `<path stroke="#483145" stroke-width="7" d="M12 193V9M510 192V9"/>
    <path fill="#a43d3c" d="M0 0H520V41Q497 61 468 39Q449 56 416 37Q389 57 364 36Q340 54 312 34Q283 51 260 34Q238 52 208 34Q187 53 156 36Q132 54 104 37Q81 57 52 39Q26 60 0 41Z"/>
    <path fill="#f9ce73" d="M94 0 53 39Q81 57 104 37L140 0ZM178 0 156 36Q187 53 208 34L220 0ZM260 0V34Q283 51 312 34L299 0ZM353 0 364 36Q389 57 416 37L389 0ZM433 0 468 39Q497 61 520 41L471 0Z"/>
    <path fill="#fff" opacity=".22" d="M0 0H520V34Q244 19 0 34Z"/>`;
  if (navidad || fiesta) {
    const guia=x=>+((28-Math.abs((x%170)-85)**2/294)).toFixed(1);
    const colores=navidad?['#ffce56','#f7554c','#ffecab','#64e2c5']:['#ffb543','#ff5235','#ffef96','#17baad'];
    return `<g class="${navidad?'vg-ramas':'vg-festivo'}">
      <path fill="none" d="M-2 0Q85 54 170 0Q255 54 340 0Q425 54 510 0L530 10" stroke="${navidad?'#124738':'#582b35'}" stroke-width="${navidad?6:2}"/>
      ${Array.from({length:24},(_,i)=>{
        const x=12+21*i,y=guia(x),c=colores[i%4];
        return navidad ? `<g transform="translate(${x} ${y}) rotate(${i%2?11:-14})">
          <path fill="#0c332f" d="M-9 -8 -1 -5 0 -11 3 -5 10 -8 3 0V5H-3V0Z"/>
          <circle class="vg-foco" cy="8" r="22" fill="url(#vg-halo)"/>
          <ellipse rx="4.4" ry="5.2" cy="8" fill="${c}"/><circle cx="-1" cy="6.8" fill="#fff" r="1.5"/>
        </g>` : `<path transform="translate(${x} ${y})" fill="${c}" d="M-9 0H9L2 17Z"/>`;
      }).join('')}
    </g>`;
  }
  return '';
}

function respuesta(escena,rol,x,y) {
  if (escena==='estrellas') return `<g transform="translate(${x} 63)"><g class="vg-cometa"><path d="M0 0 75 -40 17 -4Z" fill="#ffedc0"/>${brillo(0,0,.93)}</g></g>`;
  if (escena==='doce') return `<g transform="translate(${x+28} 65)"><g class="vg-flor">
    ${Array.from({length:10},(_,n)=>`<path stroke="${['#ffd762','#99ffee','#ff8f69'][rol]}" stroke-linecap="round" stroke-width="3" d="M0 -9V-18M0 -26V-27" transform="rotate(${36*n})"/>`).join('')}
    ${brillo(0,0,.8)}</g></g>`;
  if (escena==='duermen' || escena==='espaldas') return '';
  return `<g transform="translate(${x-33} ${y-144})"><g class="vg-hola">
    <path d="M-6 -3 -16 -13M-9 4 -21 2M2 -6 -1 -18" fill="none" stroke="#453046" stroke-width="6" stroke-linecap="round"/>
    <path d="M-6 -3 -16 -13M-9 4 -21 2M2 -6 -1 -18" fill="none" stroke="#ffde67" stroke-width="3.6" stroke-linecap="round"/>
  </g></g>`;
}

export function postalCumbre(datos) {
  const escena=momento(datos), navidad=datos.navidad!==undefined;
  const [titulo,accion,frase]=dias[escena];
  const lluvia=escena==='lluvia', fiesta=escena==='fiesta';
  const noche=datos.cielo==='noche', ocaso=escena==='espaldas', sueñan=escena==='duermen';
  const tranquila=ocaso||sueñan, estrellas=escena==='estrellas';
  const hora=lluvia?'lluvia':noche?'noche':ocaso||['atardecer','amanecer'].includes(datos.cielo)?'tarde':'dia';
  const tareas=tranquila?[]:[corazon(),catalejo(estrellas),estandarte(datos.fiesta==='patrias',navidad)];
  const familia=osos(grupo,{k:1,aurora:estrellas,sombrero:escena==='sol',gala:navidad||fiesta,escarcha:navidad&&!sueñan, sujetan:tranquila?{}:{grande:1,mameluco:1,chico:2}});
  const lamina=`<svg aria-hidden="true" class="oso-ilu" viewBox="0 0 520 276" data-escena="${escena}">
    ${panorama(hora,escena)}
    ${marco(navidad,lluvia,fiesta)}
    <g class="vg-familia">${familia}</g>
    ${lluvia?`<path stroke="#a5efff" stroke-width="2.5" stroke-linecap="round" d="M45 79l-3 10M33 132l-4 14M177 81l-4 13M139 66l-3 9M313 51l-3 8M348 114l-3 10M365 61l-3 9M485 61l-3 12M487 120l-4 14M141 170l-3 13M335 197l-3 7"/>`:''}
    ${grupo.map((o,i)=>`<g class="vg-turno vg-${o.quien}">
      ${tareas[i]??''}
      ${sueñan ? manta(i,o) : ''}
      ${ocaso ? mochila(i,o):''}
      ${respuesta(escena,i,o.x,o.y)}
      ${tranquila ? farol(...[[49,225,.86],[167,246,1.18],[448,225,.9]][i]) : ''}
    </g>`).join('')}
    ${tranquila?'':farol(32,235,.96)+farol(486,230,1.04)}
    <path fill="#855044" d="M0 250 19 247 23 276H0ZM495 244 518 240 520 276H499Z"/>
    <path fill="#cf8251" d="M0 252 9 250 13 276H0ZM495 247 506 245 510 276H498Z"/>
    <path fill="#fdf3dd" d="M0 245 7 241 21 245 23 252 15 251 11 256 6 253 0 254ZM492 249 496 240 514 235 520 238V244L510 242 506 248Z"/>
    <path fill="none" d="M11 264Q121 302 188 293M377 296Q470 283 506 258" stroke="#64373d" stroke-width="9"/>
    <path fill="none" d="M11 263Q121 301 188 292M377 295Q470 282 506 257" stroke="#f1ac57" stroke-width="5" stroke-dasharray="7 3"/>
  </svg>`;
  const avisos=tranquila?silencios:estrellas?['Una estrella sobre el pequeño.','Una estrella roza el catalejo.','Una estrella atraviesa el pinar.']:voces;
  return {escena,titulo,accion,frase,avisos,juntos:juntas[escena]??'El guía recibe las tres señales desde la cima.',lamina};
}
