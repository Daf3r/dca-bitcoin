// Un grabado local, con borde de papel y el trío del valle. Las únicas
// cadenas que acepta son la etapa y la fecha opcionales. Sin leer la página,
// descargar fuentes ni cargar imágenes en el lienzo.
import { panoramaBosque } from './arte-postal.js';
import { planosDelSaludo } from './arte-osos-poses.js';

const paletas = [
  ['#43a9bc', '#f9e8af', '#789e9f', '#426f79', '#fabf79', '#164857', '#357864', '#9ab651', '#e66e43'],
  ['#90609a', '#ffa977', '#c47970', '#714d70', '#f89657', '#293f5a', '#316464', '#bd954c', '#b23738'],
  ['#0c2149', '#3e90ae', '#455188', '#25436a', '#9bade3', '#162d48', '#1c4c59', '#548685', '#df7150'],
];
const pelaje = {
  sombra: '#bc9579', luz: '#fff7e9', medio: '#ebd9c6', hocico: '#efb48a',
  marino: '#204a68', parche: '#ffbf56', cinta: '#d55a3d', celeste: '#76ccdb', bufanda: '#d64930',
  rasgos: '#382522', ojos: '#30221c', 'ojos-cerrados': '#30221c',
};

export function dibujarPostal(lienzo, edicion, meta = '', fecha = '', lugar = null) {
  pintarGrabado(lienzo, edicion, meta, fecha, -1, lugar);
}

function pintarGrabado(lienzo, edicion, meta, fecha, estacion = -1, lugar = null) {
  // La misma resolución en móvil y escritorio. El PNG es exactamente
  // el lienzo que se ve antes de pulsar Guardar.
  lienzo.width = 1600;
  lienzo.height = 1000;
  const c = lienzo.getContext('2d');
  c.scale(2, 2);
  const [alto, bajo, bruma, base, filo, noche, bosque, prado, tela] = estacion === 1
    ? ['#34577e','#9fdcbf','#637fa5','#345968','#add6be','#14344a','#306461','#60a45c','#eb7658']
    : paletas[edicion % 3];
  const forma = (color, d) => { c.fillStyle = color; c.fill(new Path2D(d)); };
  const punto = (color, x, y, r) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const texto = (t, x, y, fuente, color, ancho) => {
    c.fillStyle = color;
    c.font = fuente;
    c.fillText(t, x, y, ancho);
  };
  const papel = '#fff0cf';
  c.fillStyle = papel;
  c.fillRect(0, 0, 800, 500);
  const cielo = c.createLinearGradient(0, 14, 0, 300);
  cielo.addColorStop(0, alto);
  cielo.addColorStop(1, bajo);
  c.save();
  c.beginPath();
  c.rect(14, 14, 772, 394);
  c.clip();
  c.fillStyle = cielo;
  c.fillRect(0, 0, 800, 430);

  punto('#ffe1a535', 320, 137, 104);
  punto('#ffdf904d', 320, 137, 81);
  punto(edicion % 3 === 2 ? '#eefbfb' : '#ffedb3', 320, 137, 63);
  if (edicion % 3 === 2) {
    for (let i = 0; i < 72; i++) {
      const x = i * 199 % 791, y = 23 + (i * i * 7 % 139);
      if (Math.abs(x - 320) > 69) punto('#ffeda8', x, y, 1 + i % 3 * .5);
    }
  } else {
    forma('#fff6dcba', 'M-10 98Q52 75 97 85Q135 41 193 79Q240 71 280 98ZM344 103Q395 81 427 97Q472 66 501 90Q550 74 599 103Z');
    forma(noche, 'M107 118q14-2 23 7q8-12 26-11q-18 5-25 19q-10-13-24-15M161 103q10-1 16 6q7-10 19-10q-14 6-18 17q-7-11-17-13');
  }
  forma(bruma, 'M0 131L66 151 132 123 247 190 322 143 386 162 479 108 539 165 677 123 800 191V289H0Z');
  forma(base, 'M0 208L112 163 139 177 232 127 312 199 393 141 419 148 507 52 579 128 603 114 707 185 800 149V276H0Z');
  forma(filo, 'M75 223L232 127 188 195 221 181 205 240ZM269 233L393 141 419 148 507 52 472 135 460 127 409 209 389 178 357 225Z');
  forma(noche, 'M369 251L475 151 507 52 524 167 532 129 564 160 603 114 616 177 655 155 705 194 800 164V283H366Z');
  forma('#fff2d1', 'M165 164L232 127 259 151 236 143 219 165 223 152 196 172 203 157ZM417 152L507 52 566 115 542 103 551 124 515 94 522 117 502 91 470 154 478 120 456 139 459 126Z');
  forma('#543338', 'M504 56V23H508V56Z');
  forma(tela, 'M508 24Q524 15 540 24T576 23L566 34 573 46Q558 55 542 46T508 44Z');
  forma(papel, 'M524 26L528 31 535 33 529 36 526 41 522 36 516 33 522 31Z');

  const pinos = (x0, x1, paso, h, color, suelo) => {
    for (let x = x0; x < x1; x += paso) {
      const y = suelo(x), a = h * (.63 + Math.sin(x * 6 + edicion) ** 2 * .36);
      forma(color, `M${x} ${y - a}l${a * .2} ${a * .55}h-${a * .09}l${a * .19} ${a * .5}h-${a * .6}l${a * .19}-${a * .5}h-${a * .09}Z`);
    }
  };
  pinos(0, 800, 8, 45, bosque, (x) => 248 - 28 * Math.cos(x / 118));
  forma(bosque, 'M0 207Q266 286 395 256Q563 220 800 207V320H0Z');
  forma('#499d9c', 'M0 258Q300 282 800 256V380H0Z');
  forma('#fcd695', 'M269 276H405L280 279ZM229 285H335L301 288H271ZM289 296H465L368 299H285ZM294 307H355L349 312H279ZM322 321H412L310 325Z');
  // Una vela y tres reflejos pequeños en el claro del lago.
  forma('#173844', 'M219 286Q251 292 285 285L277 294H231ZM252 238H254V288H252Z');
  forma('#ffe3a1', 'M250 242V284L222 280Z');
  forma('#ff9a64', 'M256 248L280 282H256ZM254 238L269 241 254 244Z');
  forma('#f6d38e', 'M222 297H280L231 299ZM239 302H260L255 304ZM259 309H275L266 311Z');
  forma(noche, 'M0 215Q144 262 261 311L0 339ZM800 169Q613 253 402 280L800 329Z');
  pinos(0, 156, 16, 80, noche, (x) => 233 + x * .34);
  pinos(568, 801, 15, 72, noche, (x) => 265 - (x - 568) * .32);
  forma(prado, 'M0 293Q319 371 485 309Q700 261 800 306V427H0Z');
  forma(bosque, 'M0 309Q242 355 475 335Q656 313 800 337V411H0Z');
  forma(noche, 'M0 337Q191 272 429 383Q615 417 800 350V440H0Z');
  pinos(0, 94, 36, 192, noche, () => 346);
  pinos(756, 826, 42, 241, noche, () => 355);
  for (let i = 0; i < 95; i++) {
    const x = (i * 293) % 801 + 7 * Math.sin(i), y = 357 + (i * 89) % 56 + 4 * Math.cos(i);
    const flor = [filo, '#ffc36b', '#fe9879', '#fff2c8'][i % 4];
    if (i % 3 || y < 371) punto(flor, x, y, 1.4 + i % 4 * .53);
    else {
      forma('#7daf65', `M${x} ${y + 1}l-1 14-8-7 7 2 2-10 2 9 7-5-8 11Z`);
      forma(flor, `M${x} ${y}q-14-7-6 0q-3 9 5 3q8 6 5-2q8-9-3-3q1-10-5-4Z`);
      punto('#f7ce70', x, y, 2);
    }
  }
  if (estacion >= 0) {
    // De la floración al cielo de diciembre. Los mismos tres viajeros.
    if (estacion === 0) {
      forma('#643e38','M151 361L162 291L120 247L171 272L203 198L191 287L244 254L191 313L193 362Z');
      for (let i = 0; i < 116; i++) {
        const radio = Math.sqrt(i / 116);
        punto(['#ee827a','#ffaba2','#ffcfaa'][i % 3], 167 + 106 * radio * Math.cos(i * 2.4), 228 + 53 * radio * Math.sin(i * 2.4), 8 + i % 11);
      }
    } else if (estacion === 1) {
      for (let i=0;i<154;i++) {
        const x = i * 137 % 800, y = i * i * 3 % 333;
        forma('#d8fafd96', `M${x} ${y}l-4 12h2l4-12Z`);
      }
      forma('#f2ca7b','M522 192v-39h4v39Z');
      forma('#ff9155','M387 167C425 55 626 55 668 167Q631 146 596 167Q521 145 452 167Q421 148 387 167Z');
      forma('#fff1af','M452 167Q460 93 524 83Q577 104 596 167Q521 145 452 167Z');
    } else if (estacion === 2) {
      for (let i=0;i<38;i++) {
        const x=85+i*87%650, y=185+i*53%190;
        forma(i%2?'#f5cf5d':'#ff9578', `M${x} ${y}q-5-12 13-10q1 7-13 10Z`);
      }
    } else {
      c.strokeStyle='#422b3e';
      c.lineWidth=3;
      c.beginPath(); c.moveTo(0,42); c.quadraticCurveTo(200,166,405,16); c.stroke();
      for (let i=1; i<15; i++) {
        const t=i/15, x=400*t, y=42+248*t-274*t*t;
        punto('#ffb5493d',x,y+9,17);
        punto(i%2?'#ffef96':'#ffa450',x,y+7,6);
      }
    }
  }
  // En las llegadas personales, la orilla queda al lado del trío.
  // La figura se traza con las mismas curvas que se ven en el mapa.
  if (lugar) {
    forma('#183c47','M26 343Q145 265 286 317L330 345 236 390 114 365Z');
    forma('#598951','M38 338Q131 288 289 315L326 339 247 359 126 343Z');
    forma('#efb661','M138 328Q321 303 232 349T261 409H342Q174 384 268 353T138 328Z');
    c.save();
    c.translate(34,143);
    c.scale(2.46,2.46);
    estampar(c,lugar.figura);
    c.restore();
    // Flores del borde y huellas que continúan hasta el pie de la postal.
    forma('#1d5754','M19 352Q36 330 65 348Q72 322 95 333Q120 312 126 341Q174 325 183 361L101 353 125 366Z');
    for (let i=0;i<22;i++) {
      const x=32+(i*19)%136, y=329+Math.abs(93-x)*.26+6*Math.sin(i*3.7);
      forma('#83ad62',`M${x} ${y}l-5 12-5-6 2 9 8 3 10-15-6 3 2-7Z`);
      if (i%3) {
        forma(i%2?'#fa8c60':'#ffda71',`M${x} ${y}q-9-2-6 4q0 5 6 3q7 4 5-2q8-5 0-6q-3-5-5 1Z`);
        punto('#fff4ad',x,y+2,1.9);
      }
    }
    for (const [x,y] of [[243,399],[225,394],[221,377],[204,372],[225,357]]) {
      punto('#bc7a48',x,y,3.4);
      for (let j=-1;j<=1;j++) punto('#bc7a48',x+j*3.4,y-5+Math.abs(j),1.4);
    }
  }
  trio(c, estacion === 2 ? 280 : estacion === 1 ? 525 : 557, 335, 9);
  if (estacion >= 0) { c.restore(); return; }
  sello(c, papel);
  c.restore();

  texto('EXPEDICIÓN    /    VALLE BITCOIN', 28, 440, '680 17px Bricolage, sans-serif', '#79543c', 362);
  texto(lugar?.nombre ?? 'Un paso más', 26, 479, '620 39px Fraunces, serif', '#153e40', 350);
  c.textAlign = 'right';
  texto(meta || 'Recuerdo de la sierra', 772, 450, '680 28px Bricolage, sans-serif', '#153e40', 356);
  texto(fecha || 'El Salvador', 772, 479, '530 20px Bricolage, sans-serif', '#79543c', 356);
}

function trio(c, x, y, tam) {
  for (const oso of planosDelSaludo()) {
    c.save();
    c.translate(x + oso.x * tam, y + oso.y * tam);
    c.scale(tam / 9, tam / 9);
    c.fillStyle = '#0a2e36a0';
    c.beginPath();
    c.ellipse(0, 4, 61, 10, 0, 0, 2 * Math.PI);
    c.fill();
    c.scale(9 * oso.escala, 9 * oso.escala);
    for (const [tono, d] of oso.planos) { c.fillStyle = pelaje[tono]; c.fill(new Path2D(d)); }
    c.restore();
  }
}

// Matasellos con una huella. No codifica la fecha ni el saldo.
function sello(c, papel) {
  const forma = (color, d) => { c.fillStyle = color; c.fill(new Path2D(d)); };
  const punto = (color,x,y,r) => { c.fillStyle = color; c.beginPath(); c.arc(x,y,r,0,Math.PI*2); c.fill(); };
  c.translate(716, 78);
  c.rotate(.2);
  c.strokeStyle = papel;
  c.lineWidth = 3;
  for (const r of [39, 47]) {
    c.beginPath();
    c.arc(0, 0, r, 0, 2 * Math.PI);
    c.stroke();
  }
  forma(papel, 'M-17 15Q-20 8-10 3Q0-13 10 3Q25 13 14 20L0 17Q-14 24-17 15Z');
  for (const [x, y] of [[-21,-4],[-8,-17],[8,-17],[21,-4]]) punto(papel, x, y, 6);
}

// 110 · Una sola tira de cuatro escenas. No necesita datos del libro.
export function cuatroEstaciones(lienzo) {
  lienzo.width = 1600;
  lienzo.height = 2 * (14 + 408 * 4);
  const c = lienzo.getContext('2d');
  c.fillStyle = '#fff0cf';
  c.fillRect(0,0,lienzo.width,lienzo.height);
  const panel = document.createElement('canvas');
  [0,0,1,2].forEach((tinta,i) => {
    pintarGrabado(panel, tinta, '', '', i);
    c.drawImage(panel,28,28,1544,788,28,28+816*i,1544,788);
  });
  panel.width = panel.height = 0;
}

// 127 y 262 · Solo la geometría propia de bosques y paradas. Ni capturas del
// documento ni imágenes remotas. Los dos bosques usan la misma escala.
function estampar(c, dibujo) {
  const molde = document.createElement('template');
  molde.innerHTML = dibujo;
  const svg = molde.content.firstElementChild;
  const cielo = c.createLinearGradient(0,0,0,171);
  for (const stop of svg.querySelectorAll('stop')) cielo.addColorStop(Number(stop.getAttribute('offset')),stop.getAttribute('stop-color'));
  function trazar(padre, trazo=null) {
    for (const n of padre.children) {
      if (n.tagName === 'defs') continue;
      c.save();
      if (n.hasAttribute('transform')) {
        const m = n.transform.baseVal.consolidate().matrix;
        c.transform(m.a,m.b,m.c,m.d,m.e,m.f);
      }
      if (n.hasAttribute('opacity')) c.globalAlpha *= Number(n.getAttribute('opacity'));
      const color=n.getAttribute('stroke') || trazo;
      if (color) {
        c.strokeStyle=color;
        if (n.hasAttribute('stroke-width')) c.lineWidth=Number(n.getAttribute('stroke-width'));
        if (n.hasAttribute('stroke-dasharray')) c.setLineDash(n.getAttribute('stroke-dasharray').split(' ').map(Number));
        if (n.hasAttribute('stroke-dashoffset')) c.lineDashOffset=Number(n.getAttribute('stroke-dashoffset'));
        if (n.getAttribute('stroke-linecap')==='round') c.lineCap='round';
      }
      if (n.tagName === 'g') trazar(n,color);
      else {
        const valor = k => Number(n.getAttribute(k));
        const d = new Path2D(n.getAttribute('d') ?? '');
        if (n.tagName === 'circle' || n.tagName === 'ellipse') {
          d.ellipse(valor('cx'),valor('cy'),valor('r')||valor('rx'),valor('r')||valor('ry'),0,0,Math.PI*2);
        }
        const tinta = n.getAttribute('fill');
        if (tinta && tinta !== 'none') {
          c.fillStyle = tinta.startsWith('url(') ? cielo : tinta;
          c.fill(d);
        }
        if (color && color!=='none') c.stroke(d);
      }
      c.restore();
    }
  }
  trazar(svg);
}

export function dosBosques(lienzo, fichas, tope) {
  lienzo.width = 1504;
  lienzo.height = 1416;
  const c = lienzo.getContext('2d');
  c.scale(2,2);
  c.fillStyle = '#fff0cf';
  c.fillRect(0,0,752,708);
  for (const [i,f] of fichas.entries()) {
    c.save();
    c.translate(16,16 + i * 346);
    c.beginPath(); c.rect(0,0,720,330); c.clip();
    estampar(c, panoramaBosque(f.meses, tope, f.fase, i === 1));
    // La pasarela queda por encima de la copa del pino más alto.
    trio(c,66,136,3.2);
    c.restore();
  }
}
