// La sección «Un día de los tres hermanos» de la página. La usa reino.mjs. Las fotos salen de guion-hermanos.mjs.
const QUIEN = [
  ['El guía, el mayor', 'Va de último y mira que no falte nadie. Camina despacio, con pasos largos, y casi siempre lleva algo: una caja, un canasto o al chiquitín.', 'guia'],
  ['El de la camisita', 'Va de primero y brinca mientras espera. Prueba lo que ve hacer: rastrilla, desfila, da órdenes. Solo se queda quieto cuando se va el sol.', 'camisita'],
  ['El chiquitín', 'Se queda atrás, levanta los brazos para que lo carguen y se duerme donde le toca: en la manta, en el canasto o con la abuela.', 'chiquitin'],
];
// [hora, cómo andan, el volcán, el reino, con quién]
const DIA = [
  ['5:45', 'Juntos', 'Despiertan en su cornisa', 'Despiertan en el balcón de los libros', ''],
  ['7:30', 'Juntos', 'Saludan desde el puesto más cercano a «Tú»: la cornisa, las pozas, el beneficio o el pie del cerro', 'Saludan junto a la casa de la guardia o desde el balcón', '«Tú»'],
  ['8:30', 'Juntos', 'Las pozas', 'La ronda por la muralla', 'el guardia, en el reino'],
  ['10:00', 'Juntos', 'El patio del café', 'La puerta del castillo', 'quien rastrilla, en el volcán'],
  ['11:30', 'El guía ayuda; los otros dos lo siguen', 'Acompañan el café al tren', 'Reparten las cartas por la primera calle', 'el cartero'],
  ['12:15', 'Juntos', 'Comen en la plaza', 'Comen en la plaza', 'la panadera, que les guardó pan'],
  ['13:30', 'Cada quien por su lado', 'El chiquitín se duerme en la banca; el guía carga una caja; el de la camisita juega con los oseznos', 'Lo mismo', 'la abuela, el cartero y los oseznos'],
  ['15:00', 'Cada quien busca por su lado', 'El gato, entre el café', 'El gato, junto al pozo', 'el gato'],
  ['17:20', 'Juntos', 'Ven irse el sol en el borde del cráter', 'Ven irse el sol en lo alto del castillo', ''],
  ['19:30', 'Juntos', 'Cuento en la cornisa, con el farol', 'Cuento en el balcón de los libros', ''],
  ['21:00', 'Juntos', 'Duermen en su manta', 'Duermen en su manta', ''],
];
const V = [
  ['despiertan', '5:45', 'Amanece. El guía se estira, el de la camisita ya brinca y el chiquitín no se quiere levantar.'],
  ['saludan', '7:30', 'El chiquitín va a hombros. El de la camisita se adelanta a saludar a «Tú».'],
  ['pozas', '8:30', 'El guía mete los pies, el chiquitín flota en su tina y el de la camisita salta.'],
  ['cafe', '10:00', 'Uno rastrilla, otro acarrea y el tercero se durmió en el canasto.'],
  ['comen', '12:15', 'Comen en la plaza. La panadera les trae el pan que les guardó.'],
  ['siesta', '13:30', 'El chiquitín se durmió con la abuela. El guía le ayuda al cartero.'],
  ['gato', '15:00', 'Buscan al gato entre el café. El gato está detrás de ellos.'],
  ['atardecer', '17:20', 'Se sientan en el borde del cráter a ver irse el sol.'],
];
const R = [
  ['saludan', '7:30', 'Salen junto a la casa de la guardia cuando «Tú» va entrando al reino.'],
  ['ronda', '8:30', 'Van detrás del guardia, en fila. Creen que no los ha visto.'],
  ['castillo', '10:00', 'Hoy manda el de la camisita, con su corona de papel.'],
  ['cartero', '11:30', 'El guía carga el paquete. El chiquitín pide que lo carguen a él.'],
  ['siesta', '13:30', 'La misma escena del volcán, sin cambiarle nada: aquí la plaza es otra.'],
  ['gato', '15:00', 'Buscan por todos lados menos arriba.'],
  ['atardecer', '17:20', 'En lo alto del castillo, el de la camisita por fin se queda quieto.'],
  ['cuento', '19:30', 'El cuento, en el balcón de los libros. El chiquitín no llegó al final.'],
];
const clip = (k, alt, pie) => `<figure class="entera"><div class="foto"><video src="img/h-${k}.mp4" poster="img/h-${k}-clip.webp" width="960" height="540" controls muted playsinline loop preload="none" aria-label="${alt}"></video></div><figcaption>${pie}</figcaption></figure>`;
/** @param {(k: string, w: number, h: number, alt: string, pie?: string, clase?: string) => string} foto */
export const hermanos = (foto) => {
  const vin = (m, L) => `<div class="vinetas">${L.map(([k, h, q]) => foto(`h-${m}-${k}`, 1600, 900, `${h}. ${q}`, `<b>${h}.</b> ${q}`)).join('')}</div>`;
  return `<section id="hermanos" class="campo"><div class="ancha">
  <div class="pre"><h2>Un día de los tres hermanos</h2>
  <p class="lead">Hoy viven sentados en la cumbre. Esta es la idea para que bajen, se crucen con «Tú» y pasen el día con los vecinos. Son bocetos: en la app no ha cambiado nada.</p></div>
  <div class="nueve"><h3>Quién es cada uno</h3><div class="tres-q">${QUIEN.map(([n, q]) => `<article><h4>${n}</h4><p>${q}</p></article>`).join('')}</div></div>
  <div class="nueve"><h3>El horario</h3><p class="mut">Sale del reloj: a la misma hora, todos los aparatos ven lo mismo. Las horas son la misma lista en todos los mapas; cada mapa solo pone los lugares.</p>
  <div class="rueda"><table class="fichas horario"><thead><tr><th>Hora</th><th>Cómo andan</th><th>En el volcán</th><th>En el reino</th><th>Con quién</th></tr></thead><tbody>${DIA.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map((x, i) => `<td data-l="${['Cómo andan', 'Volcán', 'Reino', 'Con'][i]}">${x || 'ellos solos'}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  <div class="nueve"><h3>En el volcán</h3>${vin('v', V)}
  ${clip('v-pozas', 'Clip de casi cuatro segundos: el de la camisita toma impulso, salta de una poza a otra, salpica, y la ola mece la tina del chiquitín', 'La mejor del volcán, en movimiento: el salto mece la tina del chiquitín. Clip de 4 segundos, sin sonido')}
  ${foto('h-v-pozas-tira', 1932, 726, 'El salto en seis momentos', 'El mismo salto, en seis momentos', 'entera')}</div>
  <div class="nueve"><h3>En el reino</h3>${vin('r', R)}
  ${clip('r-ronda', 'Clip de casi cinco segundos: los tres van en fila detrás del guardia; él se voltea y todos se cuadran', 'La mejor del reino, en movimiento: el guardia se voltea y los tres se cuadran. Clip de 5 segundos, sin sonido')}
  ${foto('h-r-ronda-tira', 1932, 726, 'La ronda en seis momentos', 'La misma ronda, en seis momentos', 'entera')}</div>
  <div class="nueve"><h3>Cómo se resuelve lo difícil</h3>
  <h4>De grandes a chicos, sin que se note</h4><p>Arriba miden casi el doble que en la plaza. No se encogen por el camino: toman un atajo. Entran de su talla por una boca de arriba y a los pocos segundos salen, ya chicos, por otra de abajo. Las dos tallas nunca salen en el mismo cuadro. En el volcán es un tubo de lava, y se tiran sentados; en el reino, la escalera de adentro de la torre; en el valle de hoy sería la cabaña.</p>
  ${clip('v-atajo', 'Clip de ocho segundos: los tres entran uno por uno en la boca de lava de arriba y salen sentados por la de abajo', 'El atajo del volcán. Clip de 8 segundos, sin sonido')}
  ${foto('h-v-atajo-tira', 1938, 546, 'El atajo en ocho momentos: entran por arriba y salen por abajo', 'Arriba entran; abajo salen', 'entera')}
  <h4>La cumbre no se queda triste</h4><p>Se quedan su manta, sus tazas y el farol. Una tablita con tres huellas dice por dónde anda cada uno. En el volcán, además, cuida el torogoz.</p>
  <div class="hoja dos">${foto('h-v-vacia', 1600, 900, 'La cornisa del volcán sin los osos: la manta, las tazas, el farol y una tablita con tres huellas sobre un mapa', 'La cornisa del volcán, a media mañana')}${foto('h-r-vacia', 1600, 900, 'El balcón de los libros sin los osos, con la manta, las tazas y la tablita', 'El balcón del reino, a media mañana')}</div>
  <div class="tres-q"><article><h4>«Cumbre» y sentarse con ellos</h4><p>El botón «Cumbre» sigue llevando a la cumbre. Si andan abajo, un segundo toque lleva a donde están. La vista de sentarse con ellos se sienta donde estén: en la poza, en la banca o en la muralla.</p></article>
  <article><h4>Quién va primero</h4><p>La meta cruzada, las fiestas, la acampada y las Gemínidas. Ellos son vida diaria: si algo de eso empieza, vuelven a su sitio por el atajo. Solo uno de los tres hace lo principal a la vez; los otros dos acompañan.</p></article>
  <article><h4>El saldo y la lluvia</h4><p>Si el saldo baja, su día sigue igual: depende del reloj. Con lluvia pasan la mañana en el portal y el cuento se lee más temprano, bajo techo.</p></article></div></div>
  <div class="nueve"><div class="critica"><article><h4>Lo que les critico</h4><p>En las escenas de la calle del reino se ven chicos: la calle es angosta y la cámara queda lejos.</p><p>La ronda se entiende en movimiento. En foto es solo una fila.</p><p>La boca de abajo del atajo está en un prado vacío. Le falta algo alrededor.</p><p>En el reino faltan las viñetas de despertar y de comer; las cambié por la ronda y el castillo, que son propias de ahí.</p></article>
  <article><h4>Lo que no he comprobado</h4><p>Solo hay tres escenas en movimiento; las demás son de un instante.</p><p>Falta ver los caminos entre una escena y otra, y los cruces con los demás vecinos.</p><p>La lluvia, la noche completa, el teléfono y la fluidez con tarjeta gráfica.</p><p>Con las dos bocas de lava, el volcán llega a 3.76 de los 3.77 millones de triángulos permitidos en el monitor. Hay que quitar de otro lado.</p></article></div></div>
</div></section>`;
};
export const CSS_HERMANOS = `.vinetas{display:grid;gap:22px 20px;grid-template-columns:repeat(2,minmax(0,1fr))}.vinetas .foto{border-radius:16px}.vinetas .foto img{width:100%!important;max-width:100%!important;height:auto!important;aspect-ratio:16/9!important;margin:0;transform:none}.tres-q{display:grid;gap:26px 34px;grid-template-columns:repeat(3,minmax(0,1fr))}.tres-q article{display:grid;gap:6px;align-content:start}.tres-q p,.tres-q h4{margin:0;max-width:60ch}.entera video{width:100%;height:auto;display:block}.horario th[scope=row]{white-space:nowrap}
@media(max-width:900px){.tres-q{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){.horario{min-width:0!important;display:block}.horario thead{display:none}.horario tbody{display:block}.horario tr{display:grid;grid-template-columns:3.6em minmax(0,1fr);gap:2px 10px;padding:12px 0;border-bottom:1px solid color-mix(in srgb,currentColor 22%,transparent)}.horario th[scope=row]{grid-row:1/5;padding:0;border:0}.horario td{grid-column:2;display:grid;grid-template-columns:6.4em minmax(0,1fr);padding:0;border:0}.horario td::before{content:attr(data-l);opacity:.75}.vinetas{grid-template-columns:minmax(0,1fr)}.vinetas .foto{border-radius:10px}}
`;
