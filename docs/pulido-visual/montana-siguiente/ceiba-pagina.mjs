// La primera página: solo la ceiba escogida. Escribe pagina/index.html entera. `node ceiba-pagina.mjs [dirección del archivo]`. Lo demás (el reino, el mundo remendado, las islas, el volcán, los tres hermanos, la versión B…) está en pagina/archivo.html, que arman fichas.mjs, primera.mjs, reino.mjs, remiendo-pagina.mjs y cierra.mjs. Las cifras salen de bocetos.mjs (MIDE=1) y en-la-app.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const D = JSON.parse(await readFile(new URL('ceiba-pagina.json', import.meta.url), 'utf8')), ARCHIVO = process.argv[2] ?? D.archivo;
const img = (k, w, h, alt, o = '') => `<img src="img/${k}.webp" width="${w}" height="${h}" ${o || 'loading="lazy"'} alt="${alt}">`;
const foto = (k, w, h, alt, pie = '', c = '') => `<figure${c ? ` class="${c}"` : ''}><button type="button" class="ver" aria-label="Ver en grande: ${alt}">${img(k, w, h, alt)}</button>${pie ? `<figcaption>${pie}</figcaption>` : ''}</figure>`;
const pasa = (k, w, h, n, o) => `<div class="compara" style="aspect-ratio:${w}/${h}">${img(k, w, h, `${n}, de día`, o)}${img(`${k}-noche`, w, h, `${n}, de noche`, o).replace('<img', '<img class="des"')}<i></i><span>Día</span><span>Noche</span><input type="range" min="0" max="100" value="50" aria-label="${n}: mueve para pasar del día a la noche"></div>`;
const clip = (k, q, w = 960, h = 490) => `<video src="img/${k}.mp4" poster="img/${k === 'c-cuerda' ? k : k.replace('-clip', '')}.webp" width="${w}" height="${h}" controls muted playsinline loop preload="none" aria-label="Clip: ${q}."></video>`;
/** Las seis paradas y los dos hitos: [clave, clase, nombre, qué pasa, qué se ve en el clip]. */
const PARADAS = [
  ['cuna', 'Descanso', 'La cuna de algodón', 'Se deja caer de espaldas en una vaina abierta. Saltan los copos y la cuna lo mece hasta que se duerme.', '«Tú» se deja caer en una vaina llena de algodón y se mece'],
  ['pila', 'Oficio', 'La pila que despierta el azul', 'Mete la tela y sale verde. Al darle el aire se vuelve azul, como el añil de verdad.', '«Tú» moja una tela en la pila, la levanta verde y se va poniendo azul'],
  ['semilla', 'Viaje', 'El vuelo de la semilla', 'Sube por la rama, se agarra de una semilla de algodón y baja flotando.', '«Tú» salta de la rama colgado de una semilla y baja flotando'],
  ['zompopos', 'Animales', 'El paso de los zompopos', 'Una fila de zompopos lleva hojas a su nido. Él carga la suya y se forma.', '«Tú» camina en la fila de los zompopos con una hoja al hombro'],
  ['trenza', 'Cruce', 'El puente que se trenza', 'Nadie lo construyó: son raíces, y cada quien que cruza amarra una nueva. De la suya nace una flor.', '«Tú» amarra una raíz al pasamanos del puente y nace una flor'],
  ['hojas', 'Naturaleza', 'La gota que baja las gradas', 'Una gota grande baja de hoja en hoja. La última hoja se dobla y lo moja.', 'Una gota de agua baja por las hojas hasta caerle a «Tú»'],
  ['nidos', 'Hito', 'El árbol de los nidos', 'Sube por los hongos, se mete en un nido vacío y el nido baja hasta el suelo.', '«Tú» sube por el tronco, salta a un nido y baja en él'],
  ['lienzo', 'Hito', 'El gran lienzo', 'Jala la cuerda y sube la tela que tejió todo el pueblo.', '«Tú» jala una cuerda y se levanta una tela enorme de colores'],
];
/** Los once sitios del Modo ambiental: [clave, nombre, lo que es de este mapa]. */
const SITIOS = [
  ['cueva', 'La cueva', 'El hueco que dejan las raíces, con hongos que alumbran y una poza azul de añil.'],
  ['milpa', 'La milpa es un añilar', 'Matas, manojos cortados y los panes de añil secándose. En julio florece.'],
  ['tren', 'El tren', 'Lleva pacas de algodón y rollos de tela azul. Abajo, el añilar en surcos.'],
  ['escuela', 'La escuela', 'Dos raíces la abrazan por encima del tejado.'],
  ['laguna', 'La laguna', 'Una raíz baja a beber. La barca es una vaina con el fondo de algodón.'],
  ['playa', 'La playa', 'Las raíces llegan hasta el lago.'],
  ['maqueta', 'La maqueta', 'Abajo se ven las raíces, hasta la roca.'],
  ['cumbre', 'La cumbre', 'Los tres osos en la punta de su rama, junto a la flor.'],
  ['plaza', 'La plaza', 'Piso de rodajas de tronco y la ceiba joven.'],
  ['tu', '«Tú»', 'En la rampa, frente a la casa de los telares.'],
  ['gira', 'La vuelta entera', 'El árbol se ve entero por todos los lados.'],
];
/** Las fiestas, después de la Navidad: [clave, nombre, lo que se ve]. */
const FIESTAS = [
  ['nuevo', 'La medianoche del 31', 'Con cada campanada se abre una vaina y le sale el algodón encendido.'],
  ['santa', 'Semana Santa', 'Lienzos morados y blancos. Jueves y viernes, la flor de la cumbre no se abre.'],
  ['pascua', 'Pascua', 'El árbol florece de un día para otro.'],
  ['agosto', 'Agosto', 'Cintas de todos los colores. Los telares sacan lo mejor que tienen.'],
  ['patria', 'Septiembre', 'Un telar gigante teje la tela azul y blanca. Crece un poco cada día, del 7 al 15.'],
  ['difuntos', 'Los difuntos', 'La luz de las velas baja por las raíces, entre flores de cempasúchil.'],
  ['meta', 'Una meta cumplida', 'Las vainas revientan y suben semillas de luz.'],
];
/** El día de los tres hermanos: [clave, hora, lo que pasa]. */
const HERMANOS = [
  ['despiertan', '5:45', 'Despiertan en su rama. El chiquitín no se quiere levantar.'],
  ['saludan', '7:30', 'Saludan a «Tú» en la rampa.'],
  ['algodon', '8:30', 'Buscan al chiquitín, y sale de golpe del canasto de algodón.'],
  ['anil', '10:00', 'Cada uno deja su huella en un lienzo.'],
  ['gato', '15:00', 'Buscan al gato, que les pasa por encima en un canasto de la cuerda.'],
  ['atardecer', 'Al atardecer', 'Se sientan en dos hongos a ver el sol sobre el lago.'],
  ['cuento', '19:30', 'El cuento, con el farol.'],
  ['vacia', 'Mientras no están', 'La manta, las tazas y la tablita que dice dónde andan.'],
];
/** Los nueve retoques del lote 7: [foto, lo que cambió, ancho, alto]. La lámina entera es c-hoja-retoques.webp. */
const RETOQUES = [
  ['c-r-estrella', '1. La estrella, dentro de la flor abierta, también de día'],
  ['c-r-asiento', '2. El asiento de los tres es una repisa de hongo del árbol'],
  ['c-r-algodon', '3. El algodón, en copos redondos'],
  ['c-r-cumple', '4. El cumpleaños, con mantel de añil'],
  ['c-r-mercado', '4. El mercado, con canastos tejidos y petate'],
  ['c-r-fogata', '4. La fogata, con dos raíces de asiento'],
  ['c-r-nudo', '5. El nudo tiene puerta, farol y sus tres huellas'],
  ['c-r-entran', '5. Por esa puerta se meten al atajo'],
  ['c-h-atardecer', '6. El atardecer, de cara al sol', 1600, 900],
  ['c-r-puerta', '7. La puerta roja da a unas lajas, no al agua'],
  ['c-r-tina', '8. La tina roja, donde dejan sus huellas'],
];
const ARCH = [['remiendo', 'El mundo remendado', 'en construcción'], ['reino', 'El reino', 'construido'], ['islas', 'Las islas del cielo', 'boceto'], ['volcan', 'El volcán y el pueblo cafetalero', 'aprobado'], ['hermanos', 'Los tres hermanos', 'aprobado'], ['ceiba', 'La ceiba, vuelta anterior y versión B', 'no se escogió'], ['siguen', 'Los mapas que siguen', 'el orden'], ['ritmo', 'El ritmo, las metas y lo decidido', 'cómo se empezó']];
const css = `
@font-face{font-family:Fraunces;src:url(fraunces.woff2) format("woff2");font-weight:300 700;font-display:swap}
@font-face{font-family:Bricolage;src:url(bricolage.woff2) format("woff2");font-weight:300 700;font-display:swap}
:root{color-scheme:light dark;--bg:light-dark(#f7f3e8,#0c1a2e);--ink:light-dark(#1c2a3f,#f4eddd);--mut:light-dark(#4f5c6e,#b4c0d2);--line:light-dark(#d9cfb6,#2b4060);--card:light-dark(#fffdf7,#13253f);--anil:light-dark(#23498f,#9dbcf5);--hoja:light-dark(#e4ecd6,#10243a)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:68px;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 Bricolage,"Segoe UI",Arial,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Fraunces,Georgia,serif;font-weight:560;line-height:1.1;margin:0;text-wrap:balance}
h1{font-size:clamp(34px,4.6vw,64px)}h2{font-size:clamp(28px,3vw,44px)}h3{font-size:clamp(20px,1.5vw,25px);line-height:1.2}
p{margin:0;max-width:66ch}a{color:var(--anil)}.mut,figcaption{color:var(--mut)}figcaption{font-size:15.5px}
img,video{display:block;width:100%;height:auto}video{background:var(--line);border-radius:16px}
.w{width:min(1720px,100% - 40px);margin-inline:auto;display:grid;gap:clamp(22px,2.4vw,40px)}
header{padding:clamp(28px,4vw,64px) 0 clamp(20px,2vw,32px)}.tit{display:grid;gap:14px 48px;grid-template-columns:minmax(0,7fr) minmax(0,5fr);align-items:end}
.aviso{border-left:4px solid #e8b44a;padding-left:16px}
nav{position:sticky;top:0;z-index:5;background:var(--bg);border-block:1px solid var(--line)}nav div{display:flex;gap:4px;overflow-x:auto;width:min(1720px,100% - 24px);margin-inline:auto;padding:6px 0;scrollbar-width:none}
nav a{flex:none;color:var(--ink);text-decoration:none;font-weight:600;font-size:15.5px;padding:11px 13px;border-radius:99px}nav a:hover{background:var(--hoja)}
section{padding:clamp(44px,5vw,88px) 0}.verde{background:var(--hoja)}
.pre{display:grid;gap:10px;align-content:start}figure{margin:0;display:grid;gap:9px;align-content:start}
.ver{display:block;width:100%;padding:0;border:0;background:var(--line);border-radius:16px;overflow:hidden;cursor:zoom-in}
.par{display:grid;gap:20px;grid-template-columns:repeat(2,minmax(0,1fr))}.tri{display:grid;gap:24px 20px;grid-template-columns:repeat(3,minmax(0,1fr))}
.nav{display:grid;gap:20px;grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}.nav article:first-child{grid-column:1/-1}.monitor{display:grid;gap:20px;grid-template-columns:minmax(0,1fr) minmax(0,.257fr);align-items:start}
article{display:grid;gap:9px;align-content:start}.clase{font:600 15px/1.2 Bricolage,sans-serif;color:var(--mut)}
.paradas{display:grid;gap:clamp(36px,3.4vw,60px) 28px;grid-template-columns:repeat(2,minmax(0,1fr))}.paradas p{min-height:3.1em}
.compara{--v:.5;--x:calc(24px + (100% - 48px)*var(--v));position:relative;overflow:hidden;border-radius:16px;background:var(--line)}
.compara img{position:absolute;inset:0;height:100%;object-fit:cover}.compara .des{clip-path:inset(0 0 0 var(--x))}
.compara i{position:absolute;inset-block:0;left:var(--x);width:3px;margin-left:-1.5px;background:#fff4dc;box-shadow:0 0 0 1px rgb(12 26 46/.35);pointer-events:none}.compara i::after{content:"‹ ›";position:absolute;top:50%;left:50%;width:44px;height:44px;margin:-22px;border-radius:50%;box-sizing:border-box;border:3px solid #fff4dc;background:#23498f;color:#fff4dc;font:700 18px/36px system-ui,sans-serif;text-align:center}
.compara span{position:absolute;top:12px;padding:5px 12px;border-radius:99px;background:rgb(12 26 46/.78);color:#fff4dc;font-size:15px;pointer-events:none}.compara span:nth-of-type(1){left:12px}.compara span:nth-of-type(2){right:12px}
.compara input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}.compara:has(input:focus-visible){outline:3px solid #e8892a;outline-offset:3px}
:focus-visible{outline:3px solid #e8892a;outline-offset:3px}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:12px 14px 12px 0;border-top:1px solid var(--line);vertical-align:top}thead th{border:0;color:var(--mut);font-weight:600}.rueda{overflow-x:auto}
.lista{margin:0;padding-left:1.1em;display:grid;gap:9px;max-width:66ch}
.arch{list-style:none;margin:0;padding:0;display:grid;gap:0 28px;grid-template-columns:repeat(2,minmax(0,1fr))}.arch a{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 16px;padding:15px 0;border-top:1px solid var(--line);text-decoration:none;color:var(--ink);font:560 20px/1.25 Fraunces,Georgia,serif}.arch a:hover{color:var(--anil)}.arch span{font:400 15.5px/1.6 Bricolage,sans-serif;color:var(--mut)}
dialog{border:0;padding:0;margin:auto;width:96vw;max-width:none;max-height:none;background:none;color:#fff4dc}dialog::backdrop{background:rgb(6 14 27/.94)}dialog[open]{display:grid;gap:12px;justify-items:center}#caja{overflow:auto;max-width:100%}#caja img{width:auto;max-width:100%;max-height:84vh;margin:auto;border-radius:12px}
dialog button{font:600 16px Bricolage,sans-serif;min-height:48px;padding:8px 24px;border-radius:99px;border:1.5px solid #fff4dc;background:none;color:inherit;cursor:pointer}
footer{padding:28px 0 60px;color:var(--mut);font-size:15px}
@media(max-width:900px){.tit,.nav,.par,.paradas,.arch{grid-template-columns:minmax(0,1fr)}.tri{grid-template-columns:repeat(2,minmax(0,1fr))}.paradas p{min-height:0}.monitor{grid-template-columns:minmax(0,1fr)}.monitor>:nth-child(2){width:min(78%,320px);margin-inline:auto}}
@media(max-width:560px){.w{width:calc(100% - 28px)}.tri{grid-template-columns:minmax(0,1fr)}.alta{aspect-ratio:1/1.05!important}.alta img{object-position:74% 50%}#caja img{max-width:none;max-height:none;height:62vh}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`;
const js = `{for(const c of document.querySelectorAll('.compara')){const r=c.lastElementChild,p=()=>c.style.setProperty('--v',r.value/100);r.oninput=p;p()}
const d=document.querySelector('dialog'),g=d.querySelector('img');for(const b of document.querySelectorAll('.ver'))b.onclick=()=>{const i=b.firstElementChild;g.src=i.src;g.alt=i.alt;d.showModal()};d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver'in window){const o=new IntersectionObserver(l=>{for(const{target:v,isIntersecting:s}of l){if(s){v.preload='auto';v.play().catch(()=>{})}else if(!v.paused)v.pause()}},{threshold:.6});for(const v of document.querySelectorAll('video'))o.observe(v)}}`;
const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>La montaña siguiente</title>
<meta name="claude:search" content="Bocetos en 3D de la ceiba, el quinto mapa del valle de los ositos: el árbol que se sube, el pueblo de los telares y el añil, sus paradas con clip, los once sitios, las fiestas, los tres hermanos, los doce lados, el clima, lo que pesa y lo que falta. Enlaza al archivo con los demás mapas.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>${css}</style></head><body>
<header><div class="w"><div class="tit"><h1>La ceiba y el pueblo de los telares</h1><p class="aviso">Son bocetos del quinto mapa: nada de esto está en la app. El saldo de las fotos es de ejemplo. Los demás mapas están en <a href="${ARCHIVO}">el archivo</a>.</p></div>
<div class="alta-c">${pasa('c-n', 1920, 1080, 'La ceiba y su pueblo en un monitor', 'fetchpriority="high"').replace('class="compara"', 'class="compara alta"')}</div>
<p>Aquí no hay cerro: la montaña es el árbol. Se sube por una raíz, por dentro del tronco y por las ramas, hasta la flor.</p></div></header>
<nav aria-label="Secciones"><div><a href="#app">En la app</a><a href="#arbol">El árbol</a><a href="#pueblo">El pueblo</a><a href="#paradas">Las paradas</a><a href="#sitios">Los once sitios</a><a href="#fiestas">Las fiestas</a><a href="#hermanos">Los tres hermanos</a><a href="#lados">Los doce lados</a><a href="#clima">El clima</a><a href="#retoques">Los retoques</a><a href="#falta">Lo que falta</a><a href="#archivo">El archivo</a></div></nav>
<main>
<section id="app"><div class="w"><div class="pre"><h2>En la app</h2></div>
<div class="monitor">${foto('c-n-app', 1920, 1080, 'La ceiba dentro de la app, en un monitor de 1920, con un saldo de ejemplo', 'En el monitor')}${foto('c-n-app-tel', 780, 1688, 'La ceiba dentro de la app, en un teléfono, con un saldo de ejemplo', 'En el teléfono')}</div></div></section>
<section id="arbol" class="verde"><div class="w"><div class="pre"><h2>El árbol</h2><p class="mut">Los tres campamentos son de aquí: la casa del algodón, los nidos que alumbran y la flor de la copa.</p></div>
<div class="tri"><article>${pasa('c-n-casa', 1600, 900, 'La casa del algodón')}<h3>100 mil: la casa del algodón</h3><p>Está sobre una raíz.</p></article>
<article>${pasa('c-n-cerca', 1600, 900, 'El árbol de cerca')}<h3>Un millón y 10 millones</h3><p>Los nidos cuelgan de la rama grande. La flor se abre de noche, como la de la ceiba de verdad.</p></article>
<article>${pasa('c-n-hueco', 1600, 900, 'El hueco del tronco')}<h3>El hueco, habitado</h3><p>Escalera de caracol, puertas y repisas con hilo de colores.</p></article></div>
<div class="tri"><article>${foto('c-n-rampa', 1600, 817, 'La rampa de tablas en zigzag dentro del hueco del tronco, con baranda y puntales')}<h3>La rampa</h3><p>Tiene vigas, puntales y baranda, y se ve en qué se apoya.</p></article>
<article>${foto('c-n-agua', 1600, 817, 'El agua nace al pie del tronco y baja por su cauce entre dos raíces')}<h3>El agua</h3><p>Nace al pie del tronco, baja por su cauce y cae en la laguna.</p></article>
<article>${pasa('c-n-prado', 1600, 900, 'El prado bajo el árbol')}<h3>El prado</h3><p>Raíces que salen de la tierra, sombra de hojas y hongos que de noche alumbran un poco.</p></article></div></div></section>
<section id="pueblo"><div class="w"><div class="pre"><h2>El pueblo de los telares y el añil</h2><p class="mut">El algodón baja del árbol, se tiñe en la plaza y se teje en el rancho. Los vecinos y sus oficios son los de siempre.</p></div>
<div class="par">${foto('c-n-pueblo', 1600, 900, 'La plaza con techos de palma, el campanario con una flor de ceiba, el quiosco con techo de hongo y tres tinas de tinte', 'La plaza, con techos de palma')}${foto('c-n-rancho', 1600, 817, 'La abuela teje una tela de colores en el rancho del telar, con canastos de algodón y husos de hilo', 'La abuela teje en el rancho')}</div>
<div class="tri"><article>${clip('c-cuerda', 'los canastos de algodón bajan por la cuerda, de la casa de la raíz al pueblo', 640, 400)}<h3>La cuerda del algodón</h3><p>Los canastos bajan del árbol al rancho.</p></article>
<article>${foto('c-n-patio', 1600, 900, 'El patio del añil: tres tinas de tinte, madejas azules secándose y canastos de algodón')}<h3>El patio del añil</h3><p>Tres tinas y las madejas secándose.</p></article>
<article>${foto('c-n-estacion', 1600, 817, 'La estación del teleférico con techo de palma, al borde del bosque')}<h3>La estación</h3><p>Con techo de palma, como el pueblo.</p></article></div></div></section>
<section id="paradas" class="verde"><div class="w"><div class="pre"><h2>Seis paradas y dos hitos, solo de aquí</h2><p class="mut">Arriba, el clip con lo que hace «Tú». Abajo, mueve la barra para pasar del día a la noche. El camino es un telar: tablas entre dos raíces, con un hilo de añil y otro crudo.</p></div>
<div class="paradas">${PARADAS.map(([k, c, n, q, a]) => `<article>${clip(`c-p-${k}-clip`, a)}<h3>${n}</h3><span class="clase">${c}</span><p>${q}</p>${pasa(`c-p-${k}`, 1600, 817, n)}</article>`).join('\n')}</div>
<div class="par">${foto('c-p-tel', 2358, 2538, 'Las seis paradas y los dos hitos en un teléfono, de día', 'En el teléfono')}${foto('c-hoja-paradas-lados', 1938, 2442, 'Las ocho por la izquierda, por la derecha, por detrás y con lluvia', 'Por la izquierda, la derecha, detrás y con lluvia')}</div></div></section>
<section id="sitios"><div class="w"><div class="pre"><h2>Los once sitios</h2><p class="mut">Los del Modo ambiental, de día y de noche. Los tres últimos no estrenan nada en esta ronda.</p></div>
<div class="tri">${SITIOS.map(([k, n, q]) => `<article>${pasa(`c-s-${k}`, 1600, 900, n)}<h3>${n}</h3><p>${q}</p></article>`).join('\n')}</div></div></section>
<section id="fiestas" class="verde"><div class="w"><div class="pre"><h2>Las fiestas: el árbol se viste</h2><p class="mut">Lo que se celebra lo carga el árbol. Las fechas, los trajes y las tradiciones son los de siempre.</p></div>
<div class="nav"><article>${foto('c-f-navidad', 1600, 900, 'La ceiba en Nochebuena: la copa nevada de algodón con luces y nidos de colores bajo las ramas')}<h3>Navidad</h3><p>Aquí la nieve es algodón. La flor de la cumbre se abre, también de día, con la estrella adentro.</p></article>
<article>${foto('c-f-navidad-dia', 1600, 900, 'La ceiba en Navidad, de día')}<p>De día.</p></article>
<article>${foto('c-f-navidad-arbol', 1200, 720, 'El árbol de Navidad de la plaza: seis canastos verdes, uno sobre otro, llenos de algodón')}<p>El árbol de la plaza son seis canastos.</p></article></div>
<div class="tri">${FIESTAS.map(([k, n, q]) => `<article>${foto(`c-f-${k}`, 1600, 900, `${n} en la ceiba`)}<h3>${n}</h3><p>${q}</p></article>`).join('\n')}</div>
<div class="par">${foto('c-hoja-medianas', 1926, 2178, 'Boda, Cruz de Mayo, cumpleaños, mercado, fogata, circo, cine y cena de Nochebuena', 'Las medianas, con sus piezas de este mapa')}${foto('c-hoja-fiestas-plaza', 1926, 2178, 'Las fiestas vistas desde la plaza', 'Desde la plaza')}</div>
${foto('c-hoja-fiestas-tel', 2430, 866, 'Las fiestas en un teléfono', 'En el teléfono')}</div></section>
<section id="hermanos"><div class="w"><div class="pre"><h2>Los tres hermanos, aquí</h2><p class="mut">Sus horas y sus gestos son los mismos de todos los mapas. Las cartas, la comida y la siesta no cambian.</p></div>
<div class="tri">${HERMANOS.map(([k, h, q]) => `<article>${foto(`c-h-${k}`, 1600, 900, q.replaceAll('"', ''))}<h3>${h}</h3><p>${q}</p></article>`).join('\n')}</div>
<div class="pre"><h3>El atajo</h3><p>Entran por la puertita roja de su rama, bajan por dentro del tronco y salen por la puerta del pie.</p></div>${foto('c-hoja-atajo', 2412, 906, 'Los tres hermanos entran por la puertita de su rama y salen por la puerta roja del pie del árbol')}</div></section>
<section id="lados" class="verde"><div class="w"><div class="pre"><h2>Por los doce lados</h2><p class="mut">La espalda estaba vacía. Ahora vive alguien: una puerta azul, ventanas, gradas hasta un muellecito, una hamaca y telas al sol.</p></div>
${pasa('c-lados', 2498, 1176, 'La ceiba vista por doce lados')}
${pasa('c-espalda', 1500, 800, 'La espalda de la ceiba')}</div></section>
<section id="clima"><div class="w"><div class="pre"><h2>El clima</h2><p class="mut">Con viento, la copa y la casa sueltan algodón. Son 22 motas: pocas, para que no parezca nieve.</p></div>
<div class="par"><figure>${pasa('c-clima-lluvia', 1600, 817, 'La ceiba con lluvia')}<figcaption>Lluvia</figcaption></figure>${foto('c-clima-viento', 1600, 817, 'La ceiba con viento: motas de algodón cruzan por delante del árbol', 'Viento')}${foto('c-clima-neblina', 1600, 817, 'La ceiba al amanecer, con neblina en la plaza', 'Neblina al amanecer')}${foto('c-clima-tel', 1767, 1266, 'Lluvia, viento y neblina en un teléfono', 'En el teléfono: lluvia, viento y neblina')}</div></div></section>
<section id="retoques" class="verde"><div class="w"><div class="pre"><h2>Los nueve retoques</h2><p class="mut">Cuatro de las fiestas y cinco de los hermanos. El asiento venía en las dos listas.</p></div>
<div class="tri">${RETOQUES.map(([k, n, w = 960, h = 540]) => foto(k, w, h, n, n)).join('\n')}</div></div></section>
<section id="falta"><div class="w"><div class="par"><div class="pre"><h2>Lo que le critico</h2><ul class="lista">${D.critica.map((q) => `<li>${q}</li>`).join('')}</ul></div><div class="pre"><h2>Lo que falta</h2><ul class="lista">${D.falta.map((q) => `<li>${q}</li>`).join('')}</ul></div></div>
<div class="pre"><h2>Lo que pesa</h2><p class="mut">El tope es de 3,600 mil triángulos y 320 llamadas, o lo que pese el valle de hoy en la misma fecha. ${D.descarga}</p><div class="rueda"><table><thead><tr><th scope="col">Vista</th><th scope="col">Triángulos</th><th scope="col">Llamadas</th></tr></thead><tbody>${D.peso.map(([a, b, c]) => `<tr><th scope="row">${a}</th><td>${b} mil</td><td>${c}</td></tr>`).join('')}</tbody></table></div></div></div></section>
<section id="archivo" class="verde"><div class="w"><div class="pre"><h2>El archivo</h2><p class="mut">Todo lo anterior está completo en <a href="${ARCHIVO}">la segunda página</a>. No se borró nada.</p></div>
<ul class="arch">${ARCH.map(([a, n, q]) => `<li><a href="${ARCHIVO}#${a}">${n}<span>${q}</span></a></li>`).join('')}</ul></div></section>
</main><footer><div class="w">Bocetos del 26 de diciembre de 2026, hechos con los modelos del valle en una copia de prueba.</div></footer>
<dialog aria-label="Foto en grande"><div id="caja"><img src="img/c-n.webp" alt=""></div><button type="button">Cerrar</button></dialog>
<script>${js}</script></body></html>
`;
await writeFile(new URL('pagina/index.html', import.meta.url), html);
const k = [...new Set([...html.matchAll(/(?:src|poster)="(img\/[^"]+)"/g)].map((m) => m[1]))], faltan = (await Promise.all(k.map((u) => readFile(new URL(`pagina/${u}`, import.meta.url)).then(() => '', () => u)))).filter(Boolean);
console.log(k.length, 'archivos', faltan.length ? `faltan: ${faltan.join(' ')}` : '');
