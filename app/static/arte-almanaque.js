// 82 · Ilustraciones de las fiestas. El motivo de cada celebración
// se posa también en el primer plano de la plaza durante su fecha.
import { aHombros, pose } from './arte-osos-poses.js';

const veces = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const color = (i) => ['#fc7a62','#ffe779','#53dfbd','#ffa0b8','#62cbf8'][i%5];
const trazo = (c, d) => `<path fill="${c}" d="${d}"/>`;
const linea = (c, ancho, d) => `<path fill="none" stroke="${c}" stroke-width="${ancho}" stroke-linejoin="round" stroke-linecap="round" d="${d}"/>`;
const disco = (c, cx, cy, r) => `<circle fill="${c}" cx="${cx}" cy="${cy}" r="${r}"/>`;
const en = (x,y,k,svg) => `<g transform="translate(${x} ${y}) scale(${k})">${svg}</g>`;
const volver = (n, svg) => veces(n, (i) => `<g transform="rotate(${i*360/n})">${svg(i)}</g>`);
const estrella = (c) => trazo(c, 'M0-16 5-5 17-5 8 3 10 15 0 9-10 15-8 3-17-5-5-5Z');
const flor = (x,y,k,c) => en(x,y,k,volver(5,()=>disco(c,0,-6,5)) + disco('#ffd574',0,0,4));
const petalos = (n) => veces(n,i=>flor((i*43+12)%395,157+(i*23)%49,.22+i%4*.09,i%2?'#ffaba3':'#fff3c2'));
const corazon = (c) => trazo(c,'M0 13C-29-4-9-22 0-10C10-22 28-4 0 13Z');
const miel = '#ffcb54', rojo = '#de4844', azul = '#215fba', crema = '#fff1bf', nogal = '#793f33';
const sobre = () => trazo('#df9050','M-35-17H35V29H-35Z') + trazo(crema,'M-34-20H34V24H-34Z') +
  trazo('#f9c78e','M-34-14 0 11 34-14V-20H-34Z') + trazo('#fff9e8','M-35-20 0 3 35-20Z') + en(0,3,.7,corazon(rojo));
const candela = (x,y,k) => en(x,y,k,trazo('#ffb540','M-6 1H6V-30H-6Z') + trazo(crema,'M-6 0H2V-30H-6Z') +
  `<g class="ca-llama">${disco('#ffdc753b',0,-38,17)}${trazo('#ff9742','M0-53Q-12-31 0-32Q12-32 0-53Z')}${disco('#fff6ac',0,-37,4)}</g>`);
const rueda = () => `<g class="ca-rueda">
  <circle fill="none" stroke="${crema}" stroke-width="3" r="39"/>
  ${volver(10,i=>linea('#854332',1.6,'M0 0V-40') + en(0,-40,1,
    `<g transform="rotate(${-36*i})"><g class="ca-cabina">${trazo(color(i),'M-8 0H8L6 10H-6Z')}${linea('#58392f',1.8,'M-6 0V-4H6V0')}</g></g>`))}
  ${disco(rojo,0,0,10)}${en(0,0,.49,estrella(miel))}</g>`;
const pizza = (x,y,k) => en(x,y,k,disco('#aa5532',0,3,30)+disco('#ffad47',0,0,30)+disco('#ffe385',0,0,25)
  + volver(6,i=>linea('#dc8b2e',1.5,'M0 0V-28')+disco('#df523a',8,-15,4)+disco(i%2?'#658447':'#8c3928',2,-8,2)));
const pino = (x,y,k) => en(x,y,k,trazo('#144e43','M0-69 21-37 13-37 30-14 18-14 37 8H-37L-18-14H-30L-13-37H-21Z')
  + trazo('#0a7866','M0-69-4-40-11-38-6-36-19-18-5-19-18 4-37 8-18-14-30-14-13-37-21-37Z')
  +en(0,-66,.66,estrella('#ffdd73')) + veces(10, i=>disco(color(i), (i%4-1.5)*(6+i), -34+4*i,3)));
const estallido = () => `<g class="ca-fuego">${volver(12, i => linea(color(i),3,'M0-12V-27M0-34V-37'))}</g>`;

// Coordenadas locales del objeto, de −50 a 50 y apoyado a y=40.
export function motivo(id) {
  switch (id) {
    case 'nuevo': return estallido()+en(0,0,.8,estrella(crema));
    case 'amistad': return sobre()+en(-26,-29,.49,corazon('#ff8694'))+en(13,-38,.62,corazon('#ff6178'));
    case 'flor': case 'madre': return trazo('#307967','M0 38Q-48 7-38-19L0 1 34-28Q42 6 0 38Z')+
      veces(7,i=>flor(-26+i%4*17+(i>3?9:0),i>3?-6:-21+(i%2)*7,1.24,i%2?'#ffd1a8':id==='flor'?'#fe8f9b':'#ef5256'))+
      trazo('#fc9b47','M-18 5 0 13 18 5 12 29 0 19-17 27Z');
    case 'santa': return trazo('#614180','M-31-32H31L50 38H-50Z')+trazo('#fc6856','M-26-25H26L39 28H-39Z')+
      trazo('#ffd676','M0-21 30 2 0 24-30 2Z')+flor(0,1,1.43,'#8c4682')+veces(7,i=>disco('#ffe991',i*14-42,33,2));
    case 'pizza': return pizza(-15,-6,1.1) + pizza(19,10,.93);
    case 'padre': return linea(nogal,3,'M-1-28V22')+trazo('#b96b2c','M-22-22Q0-34 22-22L18 6Q0 17-18 6Z')+
      trazo(miel,'M-26-27Q0-46 26-27V-20H-26ZM-18 2H18V8H-18Z')+disco('#ffe086',0,11,5);
    case 'feria': return linea(nogal,5,'M-22 43 0 0 22 43')+rueda();
    case 'patria': return linea('#634337',4,'M-28-40V40')+disco(miel,-28,-42,5)+
      `<g class="ca-tela">${veces(3,i=>trazo(i===1?'white':azul,`M-26 ${-39+i*14}q15-6 32 0t33 0v14q-16 6-33 0t-32 0Z`))}
      ${trazo('#4ca266','M6-24 12-14H0Z')}${disco(miel,6,-21,2)}</g>`;
    case 'nino': return linea(nogal,2,'M0-60V-12')+`<g class="ca-pinata">${volver(7,i=>trazo(color(i),'M-10-12 0-42 10-12Z')+
      linea(color(i),2.5,'M0-42l-4-4M0-42l4-4'))}${disco(rojo,0,0,18)}${estrella(miel)}</g>`;
    case 'difuntos': return candela(0,33,1.46)+candela(25,36,1)+candela(-25,36,.9)+flor(-12,35,.76,'#fc8731')+flor(14,39,.85,crema);
    case 'mercado': return pino(0,24,1)+trazo(rojo,'M-41 9H-10V38H-41Z')+trazo(miel,'M-30 9H-24V38H-30ZM-43 9H-8V15H-43Z');
    case 'cumple': return trazo('#ad5145','M-38-2H38V35H-38Z')+trazo('#fff4cd','M-38 15H38V22H-38ZM-40-7H40V4Q30 16 25 4T5 4T-19 4T-40 4Z')+
      candela(0,-7,.76)+candela(-20,-7,.56)+candela(20,-7,.56);
    case 'libro': return trazo(nogal,'M-38-20H38V32L0 38-38 32Z')+
      trazo(crema,'M-36-26Q-16-32 0-21Q17-32 36-26V25Q16 22 0 32Q-17 21-36 25Z')+
      linea('#ad6e45',2,'M0-21V29M-30-14l20 3m-20 6 20 3m-20 6 10 2')+en(17,2,.8,corazon(rojo));
    case 'halving': return trazo('#185475','M-37-16 0-36 37-16V20L0 40-37 20Z')+
      trazo(miel,'M-37-16 0-36 37-16 0 4Z')+trazo('#e88630','M-37-16 0 4V40L-37 20Z')+
      linea(crema,2.4,'M-37 1 0 21 37 1M-15-26 20-7V29');
    default: return '';
  }
}

const luces = () => linea('#453031',2,'M-10 0Q170 82 410 0')+
  veces(17,i=>disco(color(i), -10+22.5*i+.235*i*i, 164*(i/16)*(1-i/16),4));
const mesa = trazo('#674037','M-58 2H60V11H52V31H44V11H-43V31H-52V11H-58Z')+
  trazo('#d78144','M-63-4H66V4H-63Z');
const oferta = (id) => en(303,161,1,mesa + en(0,-37,1,motivo(id)));
function carpa(id) {
  return trazo('#8d5133','M242 90H249V188H242ZM356 90H363V188H356Z')+
    trazo(id==='mercado'?'#14775c':rojo,'M220 98 242 63H362L382 98Z')+
    veces(6,i=>trazo('#ffe29e',`M${242+i*20} 63h10L${233+i*27} 98h-13Z`))+
    veces(12,i=>disco(i%2?'#ffefbb':'#ffb348',228+i*13.3,98,5))+
    (id==='mercado'?en(300,58,.94,estrella(miel)):'')+oferta(id);
}
const casas = veces(10,i=>en(i*46-19,137-(i*29)%10,.83,
  trazo(i%2?'#e2a065':'#cc8f66','M0-22H50V15H0Z')+trazo('#a44934','M-6-18 2-34H41L55-18Z')+
  trazo('#ffdf96','M7-10H19V1H7ZM25-10H34V1H25Z')));
const palmas = () => veces(6,i=>`<g transform="rotate(${17*i-43})">${trazo(i%2?'#719747':'#216552','M0 0Q-14-47 0-77Q15-44 0 0Z')}</g>`);
const escenario = {
  nuevo: () => en(82,62,.94,estallido()) + en(301,46,.68,estallido()) +
    en(336,121,1.12,estallido())+trazo('#7bdde1','M0 150H400V192H0Z')+
    veces(21,i=>linea(color(i),3,`M${i%2?23+(i*23)%101:267+(i*31)%109} ${151+(i*13)%35}h${6+(i*7)%29}`))+
    trazo('#9b5436','M66 165H183L238 206H26ZM56 148H66V185H56ZM181 148H191V185H181Z')+
    linea('#edb467',4,'M54 175H192M42 186H206M34 198H222M55 149H64M181 149H191'),
  flor: () => en(296,176,1,trazo(nogal,'M-27 0-9-19-11-68-43-103-7-79 18-104 6-63 10-15 35 0Z')+
    veces(27,i=>flor((i*7)%117-55,-80-((i*29)%46),1.85,['#ff9181','#d85864','#ffb29a'][i%3])))+petalos(66),
  santa: () => en(288,138,1.4,motivo('santa'))+en(355,175,.86,palmas())+en(27,163,.78,palmas()),
  feria: () => en(284,98,1.64,motivo('feria'))+luces(),
  padre: () => en(293,88,.99,motivo('padre'))+trazo('#e6aa64','M256 137V94Q292 13 330 94V137H313V91Q293 57 273 91V137Z')+petalos(12),
  amistad: () => oferta('amistad') + veces(6,i=>en(215+i*32,24+((i*37)%44),.7,corazon(i%2?'#ff8d96':rojo))),
  madre: () => oferta('madre') + petalos(37),
  patria: () => en(310,112,1.6,motivo('patria'))+veces(13,i=>trazo(i%2?'white':azul,`M${i*34} 0h31l-16 20Z`)),
  nino: () => en(293,73,1.35,motivo('nino')) + luces()+petalos(23),
  difuntos: () => en(294,134,1.53,motivo('difuntos'))+petalos(25),
  cumple: () => luces()+oferta('cumple'),
  libro: () => oferta('libro')+en(308,56,.83,corazon(rojo))+petalos(17),
  mercado: () => en(39,152,1.9,pino(0,0,1)) + luces()+carpa('mercado'),
  pizza: () => carpa('pizza'),
  halving: () => luces() + oferta('halving'),
};

export function ilustracionDia(id) {
  const noche = ['nuevo','difuntos','mercado','halving'].includes(id);
  const tarde = ['libro','nino','pizza','feria','amistad'].includes(id);
  const suelo = noche ? '#4f485b' : tarde ? '#d4865b' : '#edbc78';
  const duo = id === 'padre';
  const uno = ({ libro: 'lee', amistad: 'sobre', cumple: 'celebra', santa: 'mochila', flor: 'mochila', nuevo: 'celebra', halving:'celebra' })[id];
  const oso = duo ? en(131,179,1,aHombros()) : en(uno?69:44,uno?76:91,1,pose(uno||'saludan', { tam: uno?109:94, plantar: false }));
  return `<svg viewBox="0 0 400 206" aria-hidden="true" focusable="false">
    <defs><linearGradient id="ca-cielo" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="${noche?'#13204a':tarde?'#77528a':'#67d6e1'}"/>
      <stop offset=".7" stop-color="${noche?'#935c82':tarde?'#ffb364':'#fff5b5'}"/></linearGradient></defs>
    ${trazo('url(#ca-cielo)','M0 0H400V206H0Z')}
    ${noche ? veces(38,i=>disco(crema,((i+9)*29)%389,(i*i+17)%91,i%3===1?1.7:1)) : ''}
    ${disco('#ffeaa243',56,49,41)}${disco('#fff2bf',56,49,noche?16:26)}
    ${trazo(noche?'#544d77':'#618d99','M0 99 71 70 99 81 188 39 251 91 293 69 400 90V160H0Z')}
    ${trazo(noche?'#9487b4':'#ffe2bb','M134 65 188 39 229 74 193 57 181 64 168 54Z')}
    ${trazo(noche?'#212948':'#275b5c','M0 98Q35 74 161 116L244 89 300 76 400 101V160H0Z')}
    ${casas}
    ${trazo(suelo,'M0 145Q171 126 400 150V206H0Z')}
    ${escenario[id]()}
    <ellipse fill="#371f394d" cx="122" cy="180" rx="76" ry="9"/>
    <g class="ca-familia">${oso}</g>
    ${trazo('#144539','M0 206V166L18 191 19 173 33 189 51 181 47 201 93 206ZM316 206 335 188 358 197 366 175 375 187 395 171 400 169V206Z')}
    ${flor(43,194,.8,'#f9776b')}${flor(357,193,.9,'#ffcb62')}
  </svg>`;
}
