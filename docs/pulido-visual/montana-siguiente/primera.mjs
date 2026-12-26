// La primera montaña, rediseñada: escribe en pagina/archivo.html la sección de los cuatro borradores. `node primera.mjs`. Las cifras salen de bocetos.mjs (MIDE=1), medir-tu.mjs y en-la-app.mjs.
import { readFile, writeFile } from 'node:fs/promises';
const P = new URL('pagina/archivo.html', import.meta.url);
const D = [
  { k: 'luz', n: 'El corazón de luz', que: 'La montaña está partida y adentro hay un cristal enorme. Se llena de luz, como un vaso, hasta la altura de «Tú».',
    si: 'El saldo cambia la montaña, sin leer ni un número. De noche es una lámpara. Y el cristal nace encima de la cueva de los cristales, que ya existe.',
    no: 'De día, la parte encendida todavía se acerca al color de la roca. Los puentes cruzan justo por delante del cristal.',
    cambio: 'Empezó como una grieta forrada de cristales chicos. Parecían piedras sueltas y, en negro, era un cerro cualquiera. Con uno solo y enorme se entiende.',
    kb: 13, ve: [100, 100], lotes: 3, extra: 'el cristal, la cascada y su unión con la cueva' },
  { k: 'pueblo', n: 'La montaña del pueblo', que: 'Seis terrazas de piedra con casas, café y flores. El camino es la calle que sube, y de noche las ventanas se prenden hasta donde va «Tú».',
    si: 'Es la más cálida, y también enseña el saldo de noche.',
    no: 'Deja de ser montaña: parece una fortaleza. Repite el pueblo que crece, que acaba de entrar en la app, y sus casas no son de nadie.',
    cambio: 'Le quité el cerro de atrás para que las terrazas se vieran en el contorno, y subí a los tres a un torreón para que «Tú» no los tape.',
    kb: 11, ve: [100, 98], lotes: 3, extra: 'las casas y su acuerdo con el pueblo que crece' },
  { k: 'cuerno', n: 'El gran cuerno', que: 'Un solo pico, enorme, que se inclina hacia el pueblo. Un glaciar colgado suelta un hilo de agua que cae libre.',
    si: 'Impone, es la más montaña de las cuatro y la más barata de llevar a la app.',
    no: 'Es solo forma: no dice nada del saldo y de noche no tiene nada propio. En negro es casi la de hoy vista al espejo: poco cambio para rediseñarla entera.',
    cambio: 'Las nubes no rodean el pico: quedan solo donde no pasa el camino, así nunca tapan a «Tú» ni la bandera. Todavía se ven pegadas.',
    kb: 12, ve: [100, 99], lotes: 2, extra: '' },
  { k: 'oso', n: 'El oso guardián', que: 'La montaña es un oso dormido, de roca, pinos y nieve. Se sube por el pie, la panza y el hombro, hasta quedar entre las orejas.',
    si: 'Se entiende en medio segundo y da cariño. Podría abrir los ojos el día que se llegue a la cumbre.',
    no: 'Tiene la misma cara que «Tú» y los tres, y es muchísimo más grande: les quita el papel. Ya hay otra montaña que es un animal dormido, la tortuga. Y el rótulo de 2,500 BTC le cae en la cara.',
    cambio: 'Está dormido: despierto competiría todavía más con «Tú». El camino nunca le cruza la cara.',
    kb: 11, ve: [96, 98], lotes: 3, extra: 'que respire y abra los ojos' },
];
export const cifras = JSON.parse(await readFile(new URL('primera.json', import.meta.url), 'utf8'));
for (const m of D) Object.assign(m, cifras[m.k]);
const OTRAS = [['hoy', 'La de hoy'], ['pinar', 'Los pinares'], ['piedra', 'El volcán'], ['tortuga', 'La tortuga'], ['ola', 'La ola'], ['ceiba', 'La ceiba'], ['islas', 'Las islas'], ['rio', 'El río que sube'], ['arco', 'El arco']];
const grande = (m, s, alt) => `<figure><div class="foto"><img src="img/mini/p-${m.k}${s}.webp" data-g="img/p-${m.k}${s}.webp" width="960" height="540" loading="lazy" alt="${m.n}, ${alt}"></div><figcaption>${m.n}</figcaption></figure>`;
const negro = (k, n, mia) => `<figure${mia ? ' class="mia"' : ''}><img src="img/contorno/${k}.webp" width="640" height="360" loading="lazy" alt="Contorno de: ${n}"><figcaption>${n}</figcaption></figure>`;
const html = `<section id="primera" class="campo"><div class="ancha">
  <div class="pre"><h2>Los cuatro borradores de antes del reino</h2>
  <p class="lead">Son cuatro borradores para escoger una idea, no para juzgar el acabado. El pie, la plaza, la escuela, la laguna y la bandera se quedan donde están. Toca una foto para verla en grande.</p></div>
  <div class="nueve"><h3>De día</h3><div class="hoja dos">${D.map((m) => grande(m, '', 'de día')).join('')}</div></div>
  <div class="nueve"><h3>De noche</h3><div class="hoja dos">${D.map((m) => grande(m, '-noche', 'de noche')).join('')}</div></div>
  <div class="nueve"><h3>En negro, junto a las demás</h3><p class="mut">Si no se distingue así de chica, la idea no alcanza. Las cuatro nuevas van primero, con marco.</p><div class="sellos">${D.map((m) => negro(m.k, m.n, true)).join('')}${OTRAS.map(([k, n]) => negro(k, n)).join('')}</div></div>
  <div class="nueve"><h3>En el teléfono</h3><div class="hoja tels">${D.map((m) => `<figure><div class="foto"><img src="img/p-${m.k}-tel.webp" width="585" height="1266" loading="lazy" alt="${m.n}, en el teléfono"></div><figcaption>${m.n}</figcaption></figure>`).join('')}</div></div>
  <details class="lados"><summary>Por los doce lados</summary><div class="hoja dos">${D.map((m) => `<figure><div class="foto"><img src="img/p-${m.k}-lados.webp" width="1920" height="1080" loading="lazy" alt="${m.n}, vista por sus doce lados"></div><figcaption>${m.n}</figcaption></figure>`).join('')}</div><p class="mut">Las cuatro tienen cuerpo por todos lados. Por la espalda les falta bosque: eso se hace con la que quede.</p></details>
  <div class="nueve"><h3>Lo que pienso de cada una</h3><div class="critica">${D.map((m) => `<article><h4>${m.n}</h4><p>${m.que}</p><p><b>A favor.</b> ${m.si}</p><p><b>En contra.</b> ${m.no}</p><p class="mut"><b>Lo que cambié.</b> ${m.cambio}</p></article>`).join('')}</div></div>
  <div class="pre"><h3>Yo escogería el corazón de luz</h3><p class="lead">Es la única que enseña el saldo de día y de noche. La luz va siempre donde va «Tú»: sube con las compras y, si el saldo baja, baja también. Al pasar de 10 millones queda enfrente, encendida entera.</p>
  <div class="hoja tres-luz">${[['s40', 'Al empezar a subir'], ['s70', 'Pasada la bandera de 1 millón'], ['s100', 'En la cumbre']].map(([n, p]) => `<figure><div class="foto"><img src="img/p-luz-${n}.webp" width="960" height="540" loading="lazy" alt="El corazón de luz, de noche: ${p.toLowerCase()}"></div><figcaption>${p}</figcaption></figure>`).join('')}</div>
  <p>El oso es el que más cariño da, pero lo guardaría para una montaña de más adelante, lejos de la tortuga.</p></div>
  <div class="rueda"><table class="fichas"><thead><tr><th>Montaña</th><th>Dibujos: de día</th><th>De noche</th><th>Pueblo lleno, con lluvia</th><th>Teléfono</th><th>Triángulos</th><th>Baja de más</th><th>«Tú» se ve</th><th>Lotes</th></tr></thead><tbody>
    <tr><th scope="row">La de hoy</th><td>${cifras.hoy.d[0]}</td><td>${cifras.hoy.d[1]}</td><td>${cifras.hoy.d[2]}</td><td>${cifras.hoy.d[3]}</td><td>${cifras.hoy.mt.toFixed(1)} M</td><td>–</td><td>100 %, y 100 % en el teléfono</td><td>–</td></tr>
${D.map((m) => `    <tr><th scope="row">${m.n}</th><td>${m.d[0]}</td><td>${m.d[1]}</td><td>${m.d[2]}</td><td>${m.d[3]}</td><td>${m.mt.toFixed(1)} M</td><td>${m.kb} KB</td><td>${m.ve[0]} %, y ${m.ve[1]} % en el teléfono</td><td>${m.lotes}</td></tr>`).join('\n')}
  </tbody></table></div>
  <div class="pre"><p><b>Qué hay en los lotes.</b> El primero es el monte con su camino, sus faroles, sus banderas, el teleférico, el globo y la maqueta. El último son las fotos: unas 240 de las 345 tomas del valle enseñan la montaña o su camino. Ahí entra también el dibujo de respaldo, el que ven los aparatos sin tarjeta gráfica, porque hoy tiene la silueta de siempre. El de en medio es lo propio de cada una: ${D.filter((m) => m.extra).map((m) => `en ${m.n.replace(/^El /, 'el ').replace(/^La /, 'la ')}, ${m.extra}`).join('; ')}. El cuerno no lo necesita.</p>
  <p class="mut">Los dibujos son lo que la tarjeta gráfica hace en cada cuadro; el tope es 320. Los medí todos en la misma foto; en la app, la de hoy hace 272 a diario, y estas harían unos diez menos. En las cuatro, el saldo se lee con la cifra más larga, probado dentro de una copia de la app a 1920, 390 y 320. Falta probar un teléfono de verdad, la fluidez, y el teleférico y el globo en movimiento junto a estas laderas.</p></div>
</div></section>`;
let t = await readFile(P, 'utf8');
const a = '<!--primera-->', b = '<!--/primera-->';
if (!t.includes(a)) t = t.replace('<!--otravez-->', `${a}\n${b}\n\n<!--otravez-->`).replace('<a href="#otravez">Las montañas</a>', '<a href="#primera">La primera</a><a href="#otravez">Las montañas</a>').replace('@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}', `/* la primera, rediseñada */
.hoja.dos{grid-template-columns:repeat(2,minmax(0,1fr))}.hoja.tels{grid-template-columns:repeat(4,minmax(0,1fr))}.hoja.tels .foto img{aspect-ratio:585/1266}
.sellos{display:grid;gap:16px 14px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.sellos figure{margin:0;display:grid;gap:5px}.sellos img{display:block;width:100%;height:auto;border-radius:8px}.sellos figcaption{font-size:15px;color:var(--mut)}.sellos .mia img{outline:3px solid var(--acc);outline-offset:3px}.sellos .mia figcaption{color:var(--ink);font-weight:600;padding-top:4px}
.tres-luz{margin-block:10px 6px}.lados summary{cursor:pointer;font:560 clamp(20px,1.7vw,25px)/1.2 Fraunces,Georgia,serif;padding:12px 0;min-height:48px}.lados .hoja{margin-block:10px 16px}
.critica{display:grid;gap:34px 40px;grid-template-columns:repeat(2,minmax(0,1fr))}.critica article{display:grid;gap:9px;align-content:start;border-top:1px solid var(--line);padding-top:18px}.critica h4{font:560 clamp(21px,1.7vw,27px)/1.2 Fraunces,Georgia,serif;margin:0}.critica p{margin:0;max-width:64ch}
@media(max-width:700px){.lados{padding-inline:12px}.tres-luz{padding-inline:16px;grid-template-columns:minmax(0,1fr)}.tres-luz .foto img,.tres-luz figure:first-child .foto img{aspect-ratio:16/9;object-position:50% 50%}.hoja.dos,.critica{grid-template-columns:minmax(0,1fr)}.hoja.dos .foto img,.hoja.dos figure:first-child .foto img{aspect-ratio:5/4;object-position:78% 50%}.hoja.tels{grid-template-columns:repeat(2,minmax(0,1fr))}.hoja.tels .foto img,.hoja.tels figure:first-child .foto img{aspect-ratio:585/1266}.hoja.tels figure:first-child{grid-column:auto}.sellos{grid-template-columns:repeat(3,minmax(0,1fr))}.sellos figcaption{font-size:14px;line-height:1.25}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`);
const i = t.indexOf(a), j = t.indexOf(b); if (i < 0 || j < 0) throw new Error('Falta la marca de la sección');
// (26 dic) Los cuatro borradores ya se descartaron: su apartado sale de la página, que admite 512 archivos. Con `BORRADORES=1` vuelve. El análisis está en LA-MONTANA.md, apartado 10.
const sale = Boolean(process.env.BORRADORES);
if (!sale) t = t.replace('<a href="#primera">Los borradores</a>', '');
const i2 = t.indexOf(a), j2 = t.indexOf(b);
await writeFile(P, `${t.slice(0, i2 + a.length)}\n${sale ? `${html}\n` : ''}${t.slice(j2)}`);
