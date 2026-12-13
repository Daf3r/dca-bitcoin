// 233 · El reparto de la vista a pie de calle. El reloj y las costumbres
// se leen del valle. La clave solo cambia si entra alguien distinto.
export function oficioDeCalle(calle, turno, hora, lluvia, fase = '') {
  if (['duerme','ss-silencio','d-vacio','d-velitas'].includes(turno)) return '';
  if (lluvia) return calle === 1 && hora >= 6 && hora < 20 ? 'comal' : '';
  if (calle === 0) {
    if (fase && fase !== 'mercado' && (fase !== 'reyes' || hora >= 6)) return fase;
    if (turno === 'desfile') return 'banda';
    if (['ag-plaza','ag-elotes','n1-plaza','n1-pinata'].includes(turno)) return 'musica';
    if (['misa','ag-misa','d-flores'].includes(turno)) return 'ramo';
    if (hora < 6 || hora >= 20) return '';
    if (hora < 12) return 'flores';
    if (hora < 15) return 'pintor';
    return hora < 18 ? 'pompas' : 'musica';
  }
  if (calle === 1) {
    if (hora < 6 || hora >= 20) return '';
    return hora >= 11.5 || turno === 'tortillas' ? 'comal' : 'fruta';
  }
  if (calle === 2) {
    if (turno === 'tp-cuentos') return 'cuentos';
    if (hora < 7 || hora >= 18) return '';
    return turno === 'desfile' ? 'banda' : hora < 13 && !['mananaLibre','mercado','misa'].includes(turno) ? 'maestra' : 'cuentos';
  }
  return hora < 7 || hora >= 18 ? '' : hora < 13 ? 'correo' : 'riego';
}

const relatos = {
  flores:'La florista prepara un ramo.',
  ramo:'La florista lleva un ramo al atrio.',
  pintor:'Un pintor retrata el volcán.',
  pompas:'Un osezno sopla burbujas junto al agua.',
  banda:'Redobla el tambor de la banda.',
  musica:'Un guitarrista toca en la plaza.',
  fruta:'La vendedora acomoda los mangos de la tienda.',
  comal:'La pupusera le da vuelta a la masa sobre el comal.',
  maestra:'La maestra ayuda al pequeño a leer bajo el molino.',
  cuentos:'La abuela comparte un cuento en el patio.',
  correo:'El cartero recoge la carta del buzón.',
  riego:'La jardinera riega las plantas junto al buzón.',
};
export const relatoDeOficio = (oficio) => relatos[oficio] || '';

// De cerca se ven las costuras, el reflejo en las pupilas y las manos
// por delante de lo que llevan. El origen de cada actor es el suelo.
const uniforme = {
  verde:['#168276','#114e51','#ffbe50'], azul:['#3678bd','#23416c','#f8f3d9'],
  barro:['#c8473d','#7f2936','#ffc764'], uva:['#9c5180','#5a375c','#ffcd7b'],
  miel:['#e99937','#a84936','#fff0a4'],
};
const sombra = '<ellipse cy=".5" rx="23" ry="3.7" fill="#2e1f38" opacity=".26"/>';
const patita = (x,y,giro=0) => `<path transform="translate(${x} ${y}) rotate(${giro})" fill="#fff5e3" stroke="#dcab90" stroke-width=".8" d="M-4 2q-2-5 2-6 5-2 7 3 1 4-3 5-4 1-6-2Z"/>`;
const lentes = '<path d="M-2-40a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM16-40a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM-2-40Q0-42 2-40" stroke="#6b3934" fill="none" stroke-width="1.8"/>';
const boina = (color) => `<path fill="${color}" d="M-19-51q-5-6 7-9 4-2 11-2l-2-3 4-1 1 4q12 0 13 6l-8 3q-9-1-17 4Z"/>
  <path fill="#743632" d="M-15-51q12-6 24-4l-3 2q-10-1-18 4Z"/>`;
const panuelo = (color) => `<path fill="${color}" d="M-16-51q14-12 27-2 0-5 8-6l-1 5q8 2 6 7l-10-3q-15-6-30 1Z"/><path d="M-9-53h.2m7-1h.2m7 .5h.2m8 .5h.2" stroke="#fff0c5" stroke-linecap="round" stroke-width="2.4"/>`;

function vecino(ropa, manos, adorno='', mirada='', delantal=false) {
  const [color, borde, vivo] = uniforme[ropa];
  const ojos = mirada === 'feliz' || mirada === 'canta'
    ? '<path d="M-12-39q3-5 6 0M6-39q3-5 6 0" stroke-width="2.4" stroke="#45272d" fill="none" stroke-linecap="round"/>'
    : '<path fill="#37232a" d="M-12-40a3.1 3.6 0 1 0 6.2 0 3.1 3.6 0 1 0-6.2 0M6-40a3.1 3.6 0 1 0 6.2 0 3.1 3.6 0 1 0-6.2 0"/><path d="M-10-41h.2m17.9 0h.2" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
  return `<g class="pu-oficio">
    <path fill="#e7b795" d="M-14-3a7 5 0 1 0 14 0 7 5 0 1 0-14 0m15 0a7 5 0 1 0 14 0 7 5 0 1 0-14 0"/>
    <path fill="#fff0dc" d="M-13-4a6.5 4 0 1 0 13 0 6.5 4 0 1 0-13 0m15 0a6.5 4 0 1 0 13 0 6.5 4 0 1 0-13 0"/>
    <path fill="${borde}" d="M-15-7q0-12 6-19H9q6 7 6 19Q0-3-15-7Z"/>
    <path fill="${color}" d="M-14-10q0-12 6-17H8q6 4 6 17Q2-6-14-10Z"/>
    <path fill="${vivo}" d="M-12-24Q1-21 12-24l-3 4-6 2 2 2-4 3-3-5-7-1Z"/>
    ${delantal?'<path fill="#fff1be" d="M-10-22h3l1 5H6l1-5h3l-2 7 4 7Q-1-4-12-8l4-7Z"/><path fill="#cf7947" d="M-5-13H5q-1 9-10 0Z"/>':''}
    <path fill="${color}" stroke="${borde}" stroke-width="1" d="M-11-23Q-21-21-17-13l8-2Zm22 0q11 2 6 10l-8-2Z"/>
    <g class="pu-cabeza">
      <path fill="#fff5e3" stroke="#bb8067" stroke-width="1.2" d="M-19-48c-5-9 6-14 11-7Q0-58 8-55c6-7 17-1 11 7C32-13-31-13-19-48Z"/>
      <path fill="#e4a077" d="M-18-49q-3-6 4-7l3 2q-4 2-7 5ZM18-49q3-6-4-7l-3 2q4 2 7 5Z"/>
      <path fill="#efc39f" d="M-20-45q-2 14 12 17 14 5 26-6-4 11-20 10-21-2-18-21Z"/>
      <path d="M-15-35h3m24 0h3" stroke="#ff936a" stroke-linecap="round" stroke-width="3"/>
      <path fill="#ffe2bc" d="M-8-34q1-6 8-6t8 6q0 6-8 6t-8-6Z"/>
      ${ojos}
      <path fill="#41262c" d="M-4-36q0-3 4-3t4 3q0 2-4 3-4-1-4-3Z"/>
      ${mirada==='canta'||mirada==='sopla'?'<ellipse cy="-31.5" rx="2" ry="1.9" fill="#562734"/>':'<path d="M-4-32q2 2 4-1 2 3 4 1" stroke="#49262d" stroke-width="1.5" fill="none" stroke-linecap="round"/>'}
      ${adorno}
    </g>${manos}
  </g>`;
}

const en = (x,y,k,obra,reflejo=1) => `<g transform="translate(${x} ${y}) scale(${k*reflejo} ${k})">${sombra}${obra}</g>`;
const ramo = `<path fill="#126552" d="M-8-8q-14-4-13-18l6 2q0-6 4-8 6 4 5 13 3-8 11-7-2 13-13 18Z"/>
  <path fill="#ff7364" d="M-17-23q-6 0-4-6t7-3q5 3 1 7t-4 2Z"/>
  <path fill="#ffc34c" d="M-10-22a5 5 0 1 1 10 0 5 5 0 1 1-10 0"/>
  <path fill="#ffedae" d="M-14-8l-7-16 11 5 9-2-9 15Z"/>
  <path fill="#e45842" d="M-15-14l5 1 4-3-1 5-4 1-4-1Z"/>`;

const tambor = `<path fill="#17447b" d="M-14-18h28V-6q-12 6-28 0Z"/>
  <path stroke="#ffe5a1" stroke-width="1.3" fill="none" d="M-14-17l4 12 5-10 5 11 5-11 5 10 4-12"/>
  <path fill="#fff2ce" stroke="#f2ad36" stroke-width="1.8" d="M-14-17a14 4 0 1 0 28 0 14 4 0 1 0-28 0Z"/>
  ${[-1,1].map(f=>`<g transform="scale(${f} 1)"><g class="pu-redoble${f===1?' pu-contra':''}">
    <path stroke="#54271e" stroke-linecap="round" stroke-width="2" d="M-15-19l10 2m0 0h1"/>
    <circle fill="#c07833" cx="-4" cy="-17" r="2"/>${patita(-16,-18)}
  </g></g>`).join('')}`;
const gorra = '<path fill="#17447b" d="M-14-52l-3-12h34l-3 12Z"/><path fill="#ffce67" d="M-15-58H15v3H-15ZM0-68l4 5-4 4-4-4Z"/>';
const guitarra = `<path d="M-21-24l18 8" stroke="#713825" stroke-width="4.5"/>
  <path fill="#ed9541" stroke="#874122" stroke-width="1.4" d="M0-21q4 1 8-2 9-3 10 9-1 12-9 10l-9-6q-10 0-9-7 2-7 9-4Z"/>
  <path fill="#472737" stroke="#ffdb7f" stroke-width="1.5" d="M0-16a4 4 0 1 0 8 0 4 4 0 1 0-8 0Z"/>
  <path stroke="#f6d376" stroke-width="1" d="M-22-25l34 14m-34-12 34 14"/>
  ${patita(-13,-21)}<g class="pu-rasgueo">${patita(9,-16,-34)}</g>`;
const pincel = `<path fill="#8b4b2b" d="M9-15l5-11 2 1-5 11Z"/>
  <path fill="#e95540" d="M14-25q-1-4 3-6l-1 6Z"/>${patita(11,-15)}
  <path fill="#ffd78c" d="M-22-13q6-10 16-5 6 6-3 9l-4-2q-10 4-9-2Z"/>
  <circle cx="-12" cy="-15" r="2.3" fill="#db4339"/><circle cx="-18" cy="-13" r="2" fill="#067376"/>${patita(-8,-11)}`;
const lienzo = `<path fill="#753938" d="M-16 0l13-50h5l13 50h-4L0-41-12 0Z"/>
  <path fill="#fff3dc" d="M-15-43h30v27h-30Z"/><path fill="#66c4ca" d="M-13-41h26v21h-26Z"/>
  <circle fill="#fff5b3" cx="6" cy="-36" r="3"/><path fill="#28655c" d="M-13-26l5-3 4-7 14 12 3-2v8h-26Z"/>
  <path fill="#fff2bc" d="M-8-30l4-6 7 6-6-2-2 3-1-2Z"/>
  <path fill="#dd7c36" d="M-18-18h36v3h-36Z"/>`;
const burbujas = `<path d="M10-15l5-12m0-5a3 3 0 1 0 1 0Z" stroke="#d65c41" fill="none" stroke-width="2"/>
  ${patita(11,-15)}<path fill="#3cc7bb" d="M-15-18h9v12h-9Z"/><path fill="#fff0a1" d="M-16-20h11v4h-11Z"/>${patita(-14,-11)}
  <g class="pu-pompas" stroke="#fff6ee" stroke-width="1.3" fill-opacity=".41" fill="#b4f7ff">
    <circle cx="26" cy="-37" r="5.5"/><circle cx="36" cy="-50" r="8.5"/><circle cx="50" cy="-43" r="4"/>
    <path d="M23-38l1-2m7-10 2-4m15 11 1-2" stroke-width="2.3"/>
  </g>`;

export function oficioPlaza(oficio, fase) {
  if (oficio && oficio === fase) return vecinoDeFiesta(fase);
  if (oficio === 'banda') return en(42,201,.94,vecino('azul',tambor,gorra,'feliz'));
  if (oficio === 'musica') return en(45,204,.98,vecino('barro',guitarra,boina('#e5902f'),'canta'));
  if (oficio === 'pintor') return en(41,203,.88,vecino('verde',pincel,boina('#b74036'))) + en(76,205,.92,lienzo);
  if (oficio === 'pompas') return en(43,205,.79,vecino('miel',burbujas,'','sopla'));
  if (oficio === 'flores' || oficio === 'ramo') return en(41,206,.92,
    vecino('uva',ramo+patita(-12,-13)+patita(8,-16,-38),panuelo('#fd7854'),'feliz',true));
  return '';
}

// La masa gira alrededor de su propio centro. La espátula sigue abajo.
// Cada puesto mantiene espacio para la bicicleta del panadero.
const aComal = `${patita(-11,-13)}
  <g class="pu-espatula"><path fill="#673436" d="M13-11h17v3H13Z"/><path fill="#ebccb1" d="M20-13h24l3 3-3 2H20Z"/>${patita(16,-10)}</g>
  <g transform="translate(32 -14)"><g class="pu-pupusa">
    <ellipse rx="11" ry="4.2" fill="#ffce83" stroke="#bd6838" stroke-width="1"/>
    <path fill="#aa572c" d="M-9-1l6-2 1 3-5 2Zm12 0 5-1-2 3H3Z"/>
  </g></g>`;
const mangos = `${patita(-10,-18)}
  <g class="pu-mango">
    <path fill="#ffad28" stroke="#d35c28" stroke-width="1.3" d="M13-22q12-7 13 5-3 9-10 6-6-3-3-11Z"/>
    <path fill="#188569" d="M19-22q-1-4 7-5-2 5-7 5Z"/>${patita(13,-14)}
  </g>`;
export function puesto(oficio) {
  if (oficio === 'comal') return en(32,147,.84,vecino('barro',aComal,panuelo('#3b9f88'),'feliz',true));
  if (oficio === 'fruta') return en(326,151,.91,vecino('verde',mangos,panuelo('#f94e42'),'',true));
  return '';
}

const libro = `<path fill="#b74033" d="M-12-21L0-17l12-4v14L0-4l-12-3Z"/>
  <path fill="#fff5ce" d="M-11-22L0-18l11-4v13L0-6l-11-3Z"/>
  <path stroke="#cb8c69" stroke-width="1.6" d="M0-18v12m3-9 6-2m-6 6 6-2"/>
  <path fill="#3c8e84" d="M-10-11l3-6 5 8Z"/>
  ${patita(-12,-14)}${patita(12,-14)}`;
export function patio(oficio) {
  if (oficio === 'banda') return en(87,198,1,vecino('azul',tambor,gorra));
  if (oficio === 'maestra') return en(89,195,1.14,vecino('verde',libro,lentes));
  if (oficio === 'cuentos') return en(88,198,1.04,vecino('uva',libro,lentes+panuelo('#af4e65'),'feliz'));
  return '';
}

const correspondencia = `<path fill="#764135" d="M-14-23l3-1 23 14-1 3Z"/>
  <path fill="#ae5738" stroke="#67362d" stroke-width="1.2" d="M1-17h19v13H1Z"/>
  <path fill="#e3a160" d="M0-17h21l-3 6H3Z"/><path fill="#fff0bd" d="M9-13h3v4H9Z"/>
  ${patita(16,-16)}<g class="pu-carta">
    <path fill="#fff4da" stroke="#c6834b" stroke-width="1.1" d="M-24-26h19v13h-19Z"/>
    <path stroke="#cc8c65" fill="none" stroke-width="1.4" d="M-24-26l10 8 9-8"/>
    <path fill="#cc3440" d="M-17-18l1-3 2 1 2-1 1 3-3 3Z"/>${patita(-14,-14)}
  </g>`;
const regadera = `<g class="pu-riega">
    <path fill="#176563" d="M-17-23h14v14h-14l-8-10h-4v-4l6 1 7 6Z"/>
    <path fill="#52c5bf" d="M-16-22h12v11h-12Z"/><path fill="none" stroke="#176563" stroke-width="2" d="M-5-20a6 5 0 1 1 0 9"/>
    ${patita(-5,-17)}
  </g>${patita(14,-13)}
  <path class="pu-gotas" d="M-31-20l-4 4m-3-5-4 3m16 2-3 6" stroke="#a8faff" stroke-linecap="round" stroke-width="2.2"/>`;
export function juntoAlBuzon(oficio) {
  if (oficio === 'correo') return en(141,189,.93,vecino('azul',correspondencia,boina('#205491')));
  if (oficio === 'riego') return en(144,191,.94,vecino('verde',regadera,panuelo('#e85c40'),'feliz',true));
  return '';
}

// La muñeca se apoya en el asa, el paquete o las manos de quien recibe
// el abrazo. Las luces usan el mismo interruptor de la torre.
function vecinoDeFiesta(fase) {
  const gorro = `<path fill="#b22238" stroke="#9f3042" d="M-15-53Q-5-76 9-65l12 9-8-1 3 4Z"/>
    <path fill="#fff5dc" stroke="#d9a87f" d="M-16-54q12-5 30 0 4 3 0 5-14-4-29 0-4-1-1-5Z"/>
    <circle fill="#fff6d9" cx="20" cy="-54" r="4.2"/>`;
  const manos = patita(-8,-13)+patita(8,-13);
  if (fase==='posada'||fase==='misa') {
    const farol = `<path stroke="#613035" stroke-width="1.6" fill="none" d="M-7-23q7-11 14 0"/>
      <path fill="#aa3935" d="M-9-23H9L6-5H-6Z"/><path fill="#ffbd41" d="M-6-21H6L4-8H-4Z"/>
      <path fill="#fff4ba" d="M0-19q7 10 0 10t0-10Z"/>
      <circle class="pu-destello" cy="-15" r="20" fill="url(#pu-oro)" opacity=".69"/>`;
    return en(44,205,.95,vecino('verde',farol+manos,fase==='posada'?gorro:panuelo('#c33140'),'feliz'));
  }
  if (fase==='abrazo'||fase==='nuevo') {
    return en(35,205,.96,vecino('barro',patita(-11,-12),gorro,'feliz'))
      + en(61,210,.7,vecino('verde',patita(14,-15)+patita(-10,-14),panuelo('#e89949'),'feliz'),-1)
      + `<path stroke="#dcad90" stroke-width="1" fill="#fff3de" d="M43 191q6 5 13 1 5 1 1 6-11 4-16-2-2-4 2-5Z"/>`;
  }
  if (fase==='cena'||fase==='tamales') return en(41,205,.98,
    vecino('barro',`<path fill="#36764b" d="M-12-12l2-7 20-2 3 8Z"/><path d="M-5-19l1 7m8-7 1 6" stroke="#ffdf79" stroke-width="2"/>${manos}`,panuelo('#228060'),'feliz',true));
  if (fase==='fiesta'||fase==='espera') return en(42,204,.94,vecino('uva',guitarra,gorro,'canta'));
  const regalo = `<path fill="#cb3240" d="M-10-20h20V-6h-20Z"/>
    <path fill="#ffdb75" d="M-2-20h4V-6h-4ZM-11-19h22v3h-22ZM0-21q-7 1-5-4 2-1 5 4 4-6 6-2 1 3-6 2Z"/>`;
  const corona = '<path fill="#f6b538" stroke="#b46430" d="M-11-63l6 4 5-8 5 8 6-4-2 11H-9Z"/><path fill="#cc393f" d="M0-61l3 3-3 4-3-4Z"/>';
  return en(42,205,.94,vecino('verde',regalo+manos,fase==='reyes'?corona:gorro,'feliz'));
}
