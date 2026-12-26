// La sección «Un día de los tres hermanos» de la página. La usa reino.mjs. Las fotos salen de guion-hermanos.mjs.
const QUIEN = [
  ['El guía, el mayor', 'Va de último y mira que no falte nadie. Camina despacio, con pasos largos, y casi siempre lleva algo: una caja, un canasto o al chiquitín.', 'guia'],
  ['El de la camisita', 'Va de primero y brinca mientras espera. Prueba lo que ve hacer: rastrilla, desfila, da órdenes. Solo se queda quieto cuando se va el sol.', 'camisita'],
  ['El chiquitín', 'Se queda atrás, levanta los brazos para que lo carguen y se duerme donde le toca: en la manta, en el canasto o con la abuela.', 'chiquitin'],
];
// [hora, con quién, el valle de siempre, el reino, el volcán]
const DIA = [
  ['5:45', '', 'Despiertan en la nieve', 'En el balcón de los libros', 'En su cornisa'],
  ['7:30', '«Tú»', 'Saludan en el camino, delante de «Tú»', 'Lo mismo', 'Lo mismo'],
  ['8:30', 'el pescador; el guardia', '<b>El muelle</b>', '<b>La ronda</b>', '<b>Las pozas</b>'],
  ['10:00', 'quien rastrilla, en el volcán', '<b>La escuela</b>', '<b>La puerta del castillo</b>', '<b>El patio del café</b>'],
  ['11:30', 'el cartero', 'Reparten las cartas', 'Reparten las cartas', 'Llevan el café al tren'],
  ['12:15', 'la panadera', 'Comen en la plaza', 'Lo mismo', 'Lo mismo'],
  ['13:30', 'la abuela, el cartero y los oseznos', 'La siesta, cada quien por su lado', 'Lo mismo', 'Lo mismo'],
  ['15:00', 'el gato', 'Lo buscan: está sobre el mural', 'Está sobre el pozo', 'Está entre el café'],
  ['17:20', '', '<b>La playa</b>, frente al faro', '<b>Lo alto del castillo</b>', '<b>El borde del cráter</b>'],
  ['19:30', '', 'El cuento, en la nieve', 'En el balcón', 'En la cornisa'],
  ['21:00', '', 'Duermen en su manta', 'Lo mismo', 'Lo mismo'],
];
const H = [
  ['despiertan', '5:45', 'Amanece. El guía se estira, el de la camisita ya brinca y el chiquitín no se quiere levantar.'],
  ['saludan', '7:30', 'Salen al camino a saludar a «Tú». El chiquitín va a hombros.'],
  ['escuela', '10:00', '¿Cuánto creció el chiquitín? El guía lo marca en la puerta.'],
  ['cartero', '11:30', 'Reparten las cartas. El guía carga lo que pesa.'],
  ['comen', '12:15', 'La panadera les guardó pan. Esta escena es la misma en todos los mapas.'],
  ['siesta', '13:30', 'El chiquitín se durmió con la abuela. También es la misma en todos.'],
  ['gato', '15:00', 'Lo buscan por todos lados menos arriba.'],
  ['atardecer', '17:20', 'En la playa, el de la camisita por fin se queda quieto.'],
  ['cuento', '19:30', 'El cuento de la noche. El chiquitín no llegó al final.'],
  ['vacia', 'A media mañana', 'No están, y la cumbre no se queda triste: la cuida un oso de nieve. La tablita dice por dónde anda cada uno.'],
];
const V = [
  ['despiertan', '5:45', 'Despiertan en su cornisa, junto a la boca de lava.'],
  ['saludan', '7:30', 'El de la camisita se adelanta a saludar a «Tú».'],
  ['pozas', '8:30', 'El guía mete los pies, el chiquitín flota en su tina y el de la camisita salta.'],
  ['cafe', '10:00', 'Uno rastrilla, otro acarrea y el tercero se durmió en el canasto.'],
  ['gato', '15:00', 'Buscan al gato entre el café. El gato está detrás de ellos.'],
  ['atardecer', '17:20', 'En el borde del cráter.'],
];
const R = [
  ['saludan', '7:30', 'En el camino, cuando «Tú» va entrando al reino.'],
  ['castillo', '10:00', 'Hoy manda el de la camisita, con su corona de papel.'],
  ['cartero', '11:30', 'El guía carga el paquete. El chiquitín pide que lo carguen a él.'],
  ['gato', '15:00', 'Está encima del pozo.'],
  ['atardecer', '17:20', 'En lo alto del castillo.'],
  ['cuento', '19:30', 'En el balcón de los libros.'],
];
const clip = (k, alt, pie) => `<figure class="entera"><div class="foto"><video src="img/h-${k}.mp4" poster="img/h-${k}-clip.webp" width="960" height="540" controls muted playsinline loop preload="none" aria-label="${alt}"></video></div><figcaption>${pie}</figcaption></figure>`;
/** @param {(k: string, w: number, h: number, alt: string, pie?: string, clase?: string) => string} foto */
export const hermanos = (foto) => {
  const vin = (m, L) => `<div class="vinetas">${L.map(([k, h, q]) => foto(`h-${m}-${k}`, 1600, 900, `${h}. ${q}`, `<b>${h}.</b> ${q}`)).join('')}</div>`;
  return `<section id="hermanos" class="campo"><div class="ancha">
  <div class="pre"><h2>Un día de los tres hermanos</h2>
  <p class="lead">Hoy viven sentados en la cumbre. Esta es la idea para que bajen, se crucen con «Tú» y pasen el día con los vecinos, en todos los mapas. Es el lote que sigue. Son bocetos: en la app no ha cambiado nada.</p></div>
  <div class="nueve"><h3>Quién es cada uno</h3><div class="tres-q">${QUIEN.map(([n, q]) => `<article><h4>${n}</h4><p>${q}</p></article>`).join('')}</div></div>
  <div class="nueve"><h3>El horario</h3><p class="mut">Sale del reloj: a la misma hora, todos los aparatos ven lo mismo. En negrita, lo propio de cada mapa. El mundo remendado llevará el mismo horario; sus viñetas no están dibujadas.</p>
  <div class="rueda"><table class="fichas horario"><thead><tr><th>Hora</th><th>El valle de siempre</th><th>El reino</th><th>El volcán</th><th>Con quién</th></tr></thead><tbody>${DIA.map(([h, q, ...c]) => `<tr><th scope="row">${h}</th>${[...c, q].map((x, i) => `<td data-l="${['De siempre', 'Reino', 'Volcán', 'Con'][i]}"><span>${x || 'ellos solos'}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  <div class="nueve"><h3>En el valle de siempre</h3>
  ${clip('h-pesca', 'Clip de cuatro segundos: los tres están en el muelle con el pescador, un pescado salta de la cubeta y se va al agua', '<b>8:30.</b> En el muelle, el de la camisita cuenta de qué tamaño era. El pescado aprovecha y se va. Clip de 4 segundos, sin sonido')}
  ${vin('h', H)}</div>
  <div class="nueve"><h3>De grandes a chicos, sin que se note</h3><p>Arriba miden casi el doble que en la plaza. No se encogen por el camino: toman un atajo. Entran de su talla por una puerta y a los pocos segundos salen, ya chicos, por otra. Las dos tallas nunca van en el mismo cuadro.</p>
  ${clip('h-atajo', 'Clip de nueve segundos: los tres brincan por una trampilla en la nieve de la cumbre y salen caminando de una bodega al pie de la cabaña', 'El atajo del valle de siempre: una trampilla que se abre sola en la nieve y la bodega de la cabaña. Clip de 9 segundos, sin sonido')}
  ${foto('h-h-atajo-tira', 1938, 546, 'El atajo en ocho momentos: entran por la trampilla y salen por la bodega', 'Arriba entran; abajo salen', 'entera')}
  <p>En el reino es la escalera de adentro de la torre. En el volcán, un tubo de lava: se tiran sentados y salen al lado de la escuela.</p>
  ${clip('v-atajo', 'Clip de ocho segundos: los tres entran uno por uno en la boca de lava de arriba y salen sentados por la de abajo, junto a la escuela', 'El atajo del volcán. Clip de 8 segundos, sin sonido')}</div>
  <div class="nueve"><h3>En el reino</h3>
  ${clip('r-ronda', 'Clip de casi cinco segundos: los tres van en fila detrás del guardia; él se voltea y todos se cuadran', '<b>8:30.</b> Van detrás del guardia, en fila. Creen que no los ha visto. Clip de 5 segundos, sin sonido')}
  ${vin('r', R)}</div>
  <div class="nueve"><h3>En el volcán</h3>${vin('v', V)}
  ${clip('v-pozas', 'Clip de casi cuatro segundos: el de la camisita toma impulso, salta de una poza a otra, salpica, y la ola mece la tina del chiquitín', 'El salto mece la tina del chiquitín. Clip de 4 segundos, sin sonido')}</div>
  <div class="nueve"><h3>Cómo se resuelve lo demás</h3>
  <div class="tres-q"><article><h4>El botón «Cumbre»</h4><p>Sigue llevando a la cumbre. Si andan abajo, el cartel lo dice y un segundo toque lleva a donde están. Sentarse en la cumbre también se puede sin ellos.</p></article>
  <article><h4>Quién va primero</h4><p>La meta cruzada, las fiestas, la acampada y las Gemínidas. Ellos son vida diaria: si algo de eso empieza, vuelven por el atajo.</p></article>
  <article><h4>El saldo y la lluvia</h4><p>Si el saldo baja, su día sigue igual: depende del reloj. Con lluvia pasan la mañana en el portal y el cuento se lee más temprano, bajo techo.</p></article></div></div>
  <div class="nueve"><h3>Que pisen de verdad</h3><p>En el valle de siempre y en el reino había patas a 44 centímetros en el aire. Ahora todas tocan el suelo, medidas una por una; quien está en el aire es porque brinca. También medí por dónde caminan de una escena a la siguiente. El volcán está sin medir.</p>
  <div class="tres-q"><article><h4>Llegan a tiempo</h4><p>El camino más largo son tres minutos, en el reino. Entre una escena y otra hay quince.</p></article>
  <article><h4>De la nieve al camino</h4><p>No se podía pasar: había un lomo de roca. Ahora lo cruzan unas gradas de nieve, sin tocar la montaña.</p></article>
  <article><h4>A la playa, en tren</h4><p>Queda detrás del viaducto. Salen a pie del pueblo y aparecen allá, igual que los vecinos.</p></article></div></div>
  <div class="nueve"><div class="critica"><article><h4>Lo que les critico</h4><p>Las gradas de nieve, de frente, parecen postes. Se entienden mejor desde el camino.</p><p>Cuando saludan en el reino, el murete les tapa las patas.</p><p>En el muelle van cuatro osos en diez metros: caben, pero justo.</p><p>En el reino faltan las viñetas de despertar y de comer.</p></article>
  <article><h4>Lo que no he comprobado</h4><p>Los caminos están medidos, pero todavía no los he visto caminarlos ni cruzarse con los vecinos.</p><p>En movimiento solo miré cinco escenas: las de los clips.</p><p>La lluvia, la noche completa, el teléfono y la fluidez con tarjeta gráfica.</p><p>El volcán se pasa del tope de peso cuando lleva sus dos bocas de lava.</p></article></div></div>
</div></section>`;
};
export const CSS_HERMANOS = `.vinetas{display:grid;gap:22px 20px;grid-template-columns:repeat(2,minmax(0,1fr))}.vinetas .foto{border-radius:16px}.vinetas .foto img{width:100%!important;max-width:100%!important;height:auto!important;aspect-ratio:16/9!important;margin:0;transform:none}.tres-q{display:grid;gap:26px 34px;grid-template-columns:repeat(3,minmax(0,1fr))}.tres-q article{display:grid;gap:6px;align-content:start}.tres-q p,.tres-q h4{margin:0;max-width:60ch}.entera video{width:100%;height:auto;display:block}.horario th[scope=row]{white-space:nowrap}
@media(max-width:900px){.tres-q{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){.horario{min-width:0!important;display:block}.horario thead{display:none}.horario tbody{display:block}.horario tr{display:grid;grid-template-columns:3.6em minmax(0,1fr);gap:2px 10px;padding:12px 0;border-bottom:1px solid color-mix(in srgb,currentColor 22%,transparent)}.horario th[scope=row]{grid-row:1/5;padding:0;border:0}.horario td{grid-column:2;display:grid;grid-template-columns:6.4em minmax(0,1fr);padding:0;border:0}.horario td::before{content:attr(data-l);opacity:.75}.vinetas{grid-template-columns:minmax(0,1fr)}.vinetas .foto{border-radius:10px}}
`;
