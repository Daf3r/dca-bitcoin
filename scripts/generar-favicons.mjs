// 245 · Dos tamaños de dibujo. A 16 px mandan la cara, el pañuelo y
// la luna. El icono instalado deja más espacio al paisaje y al bordado.
// Desde la raíz, con Chromium de tests/: node scripts/generar-favicons.mjs
import {writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(new URL('../tests/package.json',import.meta.url));
const {chromium}=require('playwright');
const {PNG}=require('pngjs');
const destino = nombre=>new URL('../app/static/'+nombre,import.meta.url);
const compacto = svg=>svg.trim().replace(/>\s+</g,'><')+'\n';

const CX = 25, CY = 6.5, R = 3.5;
function luminosa(k) {
  const f = k / 8; // 0 nueva · 0.25 cuarto creciente · 0.5 llena · 0.75 cuarto menguante
  if (k === 0) return '';
  if (k === 4) return `<circle class="l" cx="${CX}" cy="${CY}" r="${R}"/>`;
  const rx = (R * Math.abs(Math.cos(2 * Math.PI * f))).toFixed(2);
  const crece = f < 0.5;
  const gibosa = k === 3 || k === 5;
  const lado = crece ? 1 : 0; // 1 = ilumina la derecha
  // Del polo norte al sur por el borde iluminado y de vuelta por el terminador.
  const sweepTerminador = crece ? (gibosa ? 1 : 0) : (gibosa ? 0 : 1);
  return `<path class="l" d="M${CX} ${CY - R}A${R} ${R} 0 0 ${lado} ${CX} ${CY + R}A${rx} ${R} 0 0 ${sweepTerminador} ${CX} ${CY - R}Z"/>`;
}

// El sol y la cara de la roca cambian con el tema del navegador.
// Un reflejo dorado en la cumbre conserva la señal de la pestaña.
function icono(fase,oro=false) {
  return compacto(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
    <style>.f{fill:#0e1a2e}.l{fill:#fff0c2}.m{fill:#2b666f}.o{fill:#2d495e}.b{stroke:#462b2c}@media (prefers-color-scheme:light){.f{fill:#fbe8cc}.l{fill:#ff972a}.m{fill:#245065}.o{fill:#a6bed0}.b{stroke:#542a21}.e{fill:#bd5f18}.n{fill:#519fa6}}</style>
    <rect class="f" width="32" height="32" rx="7"/>
    <circle class="o" cx="${CX}" cy="${CY}" r="${R}"/>
    ${luminosa(fase)}
    <path class="m" d="M2 21 14 2l8 11 3-2 6 10-2 6H5Z"/>
    <path class="${oro?'':'n'}" fill="${oro?'#ffbd18':'#d3f6f4'}" d="M6 14.7 14 2l7 9.5-4.6-2-2.1 2L12 8Z"/>
    <path fill="#ff9024" d="m11 24 13-1 6 5-3 2-5-3q-6 7-14 1Z"/>
    <path fill="#bf6c34" d="M6 17a4 4 0 1 1 5-5h9a4 4 0 1 1 6 5v6H6Z"/>
    <path fill="#fff0ce" stroke="#392c2c" stroke-width="1.2" d="M6.5 18Q3 13 7 11q3-1 5 2a13 13 0 0 1 8 0q3-4 6-1t-.5 6q3 9-9.5 9T6.5 18Z"/>
    <path fill="#3d2a29" d="M8.5 19a1.95 1.95 0 1 1 3.9 0 1.95 1.95 0 1 1-3.9 0m11.1 0a1.95 1.95 0 1 1 3.9 0 1.95 1.95 0 1 1-3.9 0M13.3 20q2.7-1.6 5.4 0 0 2-2.7 3-2.7-1-2.7-3"/>
    <path class="b" d="M16 22q-1 3-3 1m3-1q1 3 3 1" stroke-linecap="round" stroke-width="1.4" fill="none"/>
    <path d="M8 25q8 5 16 0" fill="none" stroke="${oro?'#fbb41f':'#ff7e1f'}" stroke-width="3.8" stroke-linecap="round"/>
    <path class="${oro?'':'e'}" fill="${oro?'#ffc024':'#fff1ce'}" d="m5.5 2 1 2.5L9 5.6 6.5 6.7l-1 2-1-2L2 5.6l2.5-1.1Z"/>
  </svg>`);
}

// El dibujo decorativo llega a las cuatro esquinas. La identidad va
// dentro del círculo seguro de Android, sin un segundo borde redondeado.
const paisaje=`<defs>
  <linearGradient id="n" x2="0" y2="1">
    <stop stop-color="#091f33"/><stop offset=".56" stop-color="#176072"/><stop offset="1" stop-color="#428c93"/>
  </linearGradient>
  <linearGradient id="nieve" x2=".35" y2="1">
    <stop stop-color="#fff8e3"/><stop offset="1" stop-color="#ffdfa9"/>
  </linearGradient>
  <linearGradient id="hilo" x2=".07" y2="1">
    <stop stop-color="#ffc143"/><stop offset=".65" stop-color="#ff8b22"/><stop offset="1" stop-color="#ee5928"/>
  </linearGradient>
</defs>
<path fill="url(#n)" d="M0 0h128v128H0Z"/>
<path fill="#329a97" opacity=".46" d="M0 10Q62 17 66 49 84 22 128 6V0Q75 9 60 34 41 12 0 10"/>
<path fill="#3bb5a5" opacity=".25" d="M0 12Q46 19 76 69 82 29 128 11V0Q98 2 65 40 21 12 0 12"/>
<circle cx="99" cy="23" r="12.5" fill="#ffe9a5" opacity=".15"/>
<circle cx="99" cy="23" r="10" fill="#ffdc83"/>
<circle cx="97.5" cy="21.5" r="7.7" fill="#ffefb1"/>
<path fill="#fff1bf" d="m24 9 1.5 4.5L30 15l-4.5 1.5L24 21l-1.5-4.5L18 15l4.5-1.5ZM78 16l1 3 3 1-3 1-1 3-1-3-3-1 3-1Zm-41 5h2v2h-2Zm75 15h2v2h-2ZM14 36h2v2h-2Zm64-28h1v1h-1Z"/>
<path fill="#40818b" d="m0 58 27-29 6 6L54 9l25 30 5-5 15 18 10-13 19 23v53H0Z"/>
<path fill="#659aa0" d="M0 75 27 29 12 74 54 9l-6 54 30-24 6-5 11 25 14-20-4 34Z"/>
<path fill="#255464" d="M0 71 14 50 11 67 54 9l5 23 9 2 14 27 16 6 11-28 6 21 13 8v47H0Z"/>
<path fill="#9cdbd5" d="M9 49 27 29l10 13-9-4-3 4-4-2Zm90 3 10-13 13 16-12-8-6 5ZM33 35 54 9l25 30-15-8-6 4-5-9-7 4-4-1Z"/>
<path fill="#fff1d5" d="m37 30 7-9L54 9l14 17-8-4-1 4-6-5-5 4-2-1Zm61 24 11-15 6 7-6-2-5 5 1-3Z"/>
<path fill="#123949" d="m0 53 11 9 11 18L66 62l39 15 23-22v73H0Z"/>
<path fill="#092b38" d="M0 76h4L1 69l6 2L4 63l7-11 7 15-4-1 8 13 14 17 56-5 20-13h-3l6-10h-3l7-14 8 16-4-1 5 9v50H0Z"/>`;

const guia=`<path fill="#07232e" d="M23 148Q21 107 37 96l-1-10Q19 70 28 56 15 42 28 31q11-8 23 1a49 49 0 0 1 26 0q12-10 24 0 12 11-1 24 11 20-5 32l6 7q15 8 21 20l-19 4 3 9 1 20H23Z"/>
<path fill="#e8aa69" d="M28 148Q27 99 52 97h24q24 2 24 51Z"/>
<path fill="url(#nieve)" d="M36 148Q34 104 54 102h18q21 3 20 46Z"/>
<path fill="#ffddaa" d="M29 55Q17 43 30 33 40 26 50 37H78Q89 26 99 34q12 10-1 22Z"/>
<path fill="#bc6b51" d="M33 52q-9-10 0-15 8-4 13 3l-3 11Zm49-13q7-8 14-2 9 8-2 15L83 51Z"/>
<path fill="#ecad71" d="M24 70Q25 30 64 31q39 1 40 39t-42 31Q25 101 24 70Z"/>
<path fill="url(#nieve)" d="M25 68Q26 31 64 31t39 37Q105 95 65 95T25 68"/>
<path fill="#fffbee" d="M43 77Q43 59 64 59t21 18q-1 17-21 17T43 77"/>
<path fill="#ffefcc" d="M56 32q4-6 12-4l-2 4q8-3 11 1l-2 3Z"/>
<g fill="#fb9063">
  <ellipse cx="36" cy="75" rx="6" ry="3.35"/><ellipse cx="92" cy="75" rx="6" ry="3.35"/>
</g>
<g fill="#39262e">
  <circle cx="43" cy="63" r="6.65"/><circle cx="85" cy="63" r="6.65"/>
  <path d="M56 69q0-4 8-4t8 4q0 3-8 7-8-3-8-7Z"/>
</g>
<g fill="#fffae5"><circle cx="41.3" cy="60.7" r="2"/><circle cx="83.3" cy="60.7" r="2"/></g>
<path stroke="#3c2527" stroke-width="3.7" stroke-linecap="round" fill="none" d="M64 73v5q-5.2 7-10 1m10-1q5.2 7 10 1"/>
<path fill="#ba4228" d="M31 96q14 22 57 11l30 10-3-7 6-4q-7-14-27-15Z"/>
<path fill="url(#hilo)" d="M84 98q25 10 32 23l-10-1-1 6q-4-13-24-19ZM35 86q27 13 58 0 10 7 3 15-38 16-65 0-6-11 4-15Z"/>
<path fill="#ffd369" d="M35 86q28 12 58 0l2 3q-32 11-63 0Z"/>
<path fill="#fff0c2" d="m44 103 10-11 7 8 4-5 8 10-10-5-2 3-7-5Zm55 2 3 2-4 5-3-2Zm6 4 3 2-4 5-3-2Z"/>
<circle fill="#74302a" cx="85" cy="99" r="8.3"/>
<circle fill="#133b47" cx="85" cy="99" r="6.8"/>
<path fill="#fff0af" d="m88 94-2 6-5 4 2.5-6Z"/>`;

const accesos={
  anotar:'<path d="M93 107 109 91l5 5-16 16-7 2Z" fill="#ffefb7"/><path d="m108 92 3-3q2-2 6 2l-3 5Z" fill="#ff993f"/><path d="M95 91v10m-5-5h10" stroke="#ff9b3d" stroke-width="3" stroke-linecap="round"/>',
  historia:'<path d="M87 92q8-2 14 2 7-4 14-2v20q-7-2-14 2-7-4-14-2Z" fill="#ffefcf"/><path stroke="#bb743b" stroke-width="2" d="M101 94v19m-11-15h8m-8 5h8m6-5h8m-8 5h8"/><path d="M105 90h6v11l-3-3-3 3Z" fill="#ff8b24"/>',
  red:'<path d="m87 101 14-13 14 13-14 13Z" stroke="#ffeed4" fill="none" stroke-width="3"/><g fill="#ffac37"><circle cx="87" cy="101" r="4"/><circle cx="115" cy="101" r="4"/><circle cx="101" cy="88" r="4"/><circle cx="101" cy="114" r="4"/></g><circle cx="101" cy="101" r="4.5" fill="#fff1bc"/>',
};
function grande(tipo) {
  const suave=tipo==='apple' || tipo==='maskable' ? 0 : 28;
  const k=tipo==='maskable' ? .87 : 1.12;
  const y=tipo==='maskable' ? 6 : -5;
  const etiqueta=accesos[tipo];
  return compacto(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">
    <clipPath id="b"><rect width="128" height="128" rx="${suave}"/></clipPath>
    <g clip-path="url(#b)">
      ${paisaje}
      <g transform="translate(64 ${y}) scale(${k}) translate(-64)">${guia}</g>
      ${etiqueta ? `<circle cx="101" cy="101" r="23" fill="#09263c" stroke="#fff2ca" stroke-width="3"/>${etiqueta}` : ''}
    </g>
  </svg>`);
}
// Android colorea por transparencia la silueta del aviso.
const insignia=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <path fill="white" fill-rule="evenodd" d="M5 12C-1 5 7-1 12 5Q16 4 20 5C25-1 33 5 27 12Q34 25 16 25T5 12
  M8 14a2 2 0 1 0 4 0 2 2 0 1 0-4 0m12 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0
  M12 17q4-2 8 0-1 4-4 4t-4-4M6 25q10 4 20 0l-1 3q-9 4-18 0Z"/>
</svg>`;

const archivos = new Map([['icon.svg',icono(4)]]);
for(const oro of [false,true]) for(let k=0;k<8;k++) {
  archivos.set(`icon-${oro?'oro':'luna'}-${k}.svg`,icono(k,oro));
}
const pngs=[
  ['icon-192.png',192,'app'],
  ['icon-512.png',512,'app'],
  ['icon-maskable-512.png',512,'maskable'],
  ['apple-touch-icon.png',180,'apple'],
  ['icon-insignia.png',96,'insignia'],
  ...Object.keys(accesos).map(accion=>[`icon-${accion}.png`,192,accion]),
];

// El lienzo y la imagen se crean en una página vacía, sin servidor ni
// recursos externos. Esperar a tener todos los tamaños antes de escribir.
const browser=await chromium.launch();
try {
  const p=await browser.newPage();
  for(const [nombre,lado,tipo] of pngs) {
    const svg=tipo==='insignia' ? insignia : grande(tipo);
    const datos=await p.evaluate(async({svg,lado})=>{
      const icono=new Image();
      icono.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
      await icono.decode();
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=lado;
      canvas.getContext('2d').drawImage(icono,0,0,lado,lado);
      return canvas.toDataURL().split(',')[1];
    },{svg,lado});
    const pixeles=PNG.sync.read(Buffer.from(datos,'base64'));
    const opaco=tipo==='maskable'||tipo==='apple';
    archivos.set(nombre,PNG.sync.write(pixeles,{deflateLevel:9,deflateStrategy:0,colorType:opaco?2:6}));
  }
} finally {await browser.close()}
for(const [nombre,bytes] of archivos)writeFileSync(destino(nombre),bytes);
console.log(archivos.size,'iconos generados');
