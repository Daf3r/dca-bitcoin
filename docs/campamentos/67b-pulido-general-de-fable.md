# Campamento 67b · El pulido general de Fable (1 dic 2026)

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). Antes: [67a](67a-pulido-de-fable.md) (la primera tanda y su lista «Para la 67b»), [66](66-plan-y-reparto-despues-del-53.md) («Encargo del dueño para Fable: mirar todo, a fondo»), [65](65-arte-para-fable.md) (lo que quedaba sin dibujar) y [65b](65b-revision-visual-de-partida.md) (la crítica de partida).

**Qué es.** La pasada general: mirar con capturas reales todo lo que el dueño ve (el paisaje, el pueblo y sus vecinos, la cumbre, «Tú», la Navidad entera) a 390, 1440 y 1920 px, de día y de noche, y mejorar lo que lo merezca. El criterio fue **lo que se nota en pantalla este diciembre y cada semana del año**, en el teléfono (390) y en el monitor del dueño (1920×1080), no completar la lista del 65. Pocos cambios, todos vistos en capturas antes y después.

## La crítica (lo que vi en 28 momentos a tres tamaños)
- **Lo que está bien y no se toca**: el cielo a todas las horas, la montaña con sus rótulos, el pueblo de noche con el nacimiento encendido, el pino, los turnos (a cualquier hora hay alguien haciendo algo que se entiende). A 390 px el pueblo se lee entero por encima del dock con la app instalada (844 de alto).
- **Lo que se veía a medio hacer**: los oseznos sin ojos (junto al disfrazado, que sí tiene cara); el disfrazado verde delante del pino verde; los regalos del 25 (dos motas de 3 px); la bola del oso de nieve del 1 al 7 (un montículo); y el sitio vacío junto a los osos los días libres del baúl (cuatro días de cada semana, casi todo el año).
- **Lo que sigue flojo y no cabe en una pasada de dibujo** (va a «Para Opus» y al 65): el pueblo como una esquina en pantallas anchas, la banda de terrazas vacía del teléfono, el lago vacío.

## Lo hecho

### 1. Los oseznos tienen ojos (`arte-vecinos.js: cabezaCh`)
Dos ojitos en el tono de los rasgos, más grandes en sus unidades que los de un adulto (0.33 frente a 0.27) para que a su talla (0.62) midan lo mismo en pantalla: a 390 px, un punto de 2 a 3 píxeles del aparato a cada lado de la nariz. **0 nodos** (van en el trazo `rasgo` de siempre). El vendado de la piñata sigue sin ojos (van bajo la venda) y el disfrazado los pierde con su cabeza (`BAJO_DISFRAZ` se arma con `cabezaCh`).

### 2. El osezno disfrazado, fuera del pino (`arte-pueblo.js: lug.pino`, `arte-vecinos.js: reparto`)
A 1440 y 1920 px la tarde del 8 quedaba delante de la falda del pino de Navidad: verde sobre verde, la capucha se perdía. `lugaresPueblo` dice ahora dónde está la falda del pino (`lug.pino`) y el disfraz lo lleva **el primer osezno de pie cuya caja no la toca**; si todos quedan delante, el primero, como antes. **No cambia quién sale ni dónde** (la prueba del 57 lo sigue mirando): solo cuál de los oseznos va disfrazado. Siempre +2 nodos, como en la 67a.

### 3. La cumbre
- **Los regalos del 25** (`montana.js: regalosCumbre`, `K_REGALO` 1.5): vez y media más grandes, cada uno con su moña, y primero **al pie de los osos**, delante, sobre la nieve limpia (como las tazas, con sus mismas guardas: sobre la nieve, dentro de la montaña con aire, a más de 8 px del sendero y sin pisar un rótulo ni a «Tú»; su caja cuenta con la de los osos); si ahí no caben, pisando los pies del oso de delante, como antes. Los mismos 2 trazos.
- **El oso de nieve del 1 al 7** (`arte-osos.js: plantado`): la bola del cuerpo y, a su lado en la nieve, **la de la cabeza a medio rodar**. Una bola sola se leía como un montículo; dos se leen como «lo están haciendo». El 8 la segunda ya está arriba, con su cara. 0 nodos.
- **La semana de la cumbre** (56 · 271, sin dibujo hasta hoy; `montana.js: objetoSemana`): los días libres del baúl los osos dejan algo en la nieve, en el sitio de las tazas (al pie, sobre la nieve): **lunes un libro abierto** (tapas rojas, hojas crema con sus renglones), **miércoles unos naipes** (dos boca abajo, azules, y uno de frente con su rombo rojo), **viernes el termo** (verde, con su franja roja, la tapa y la taza de metal con su vapor quieto) y **domingo los binoculares** (oscuros, de frente, con sus lentes celestes y la correa roja: miran hacia quien mira, nunca a «Tú» ni a la cumbre). Cada uno, su sombra y tres trazos (**+4 nodos; el termo, +5**), fuera del grupo de los osos; se guardan mientras duermen (22:00–5:00). Ya estaba encendida (`COSTUMBRES.semanaCumbre: true`). En diciembre manda el oso de nieve: se verá desde el 8 de enero.

### 4. La luz de la montaña, con más carácter (`styles.css`, solo cifras)
El dueño pidió, ya empezada la tanda, que el paisaje se viera **más moderno**: más profundidad, luz y color con más carácter, siluetas más limpias. La 65b ya lo decía («caras de baja poligonación en un verde muy uniforme a mediodía»). Sin tocar la forma ni añadir un nodo:
- **La cara que mira al astro, más clara arriba** (`cr-0` de 76 a 64 % de monte, `cr-1` de 92 a 83 %) y **la del sendero, más honda** (`ld-1`: 82 % de monte y el resto de su sombra): las dos caras se separan y la montaña gana volumen; el sendero naranja y los rótulos se recortan mejor sobre la ladera más oscura.
- **El relieve, más marcado**: las sombras de los espolones (`rel-sombra` 0.20/0.34/0.50 → 0.27/0.42/0.58), sus flancos con luz (`rel-luz` 0.045/0.085 → 0.075/0.13), el filo de las crestas (0.16 → 0.24) y las facetas de la cumbre (0.07/0.05/0.03 → 0.11/0.08/0.05).
- Todo sigue a la hora por las mismas variables (`--monte`, `--monte-sombra`, `--luz-roca`): a mediodía se ve tallada, al atardecer el flanco arde un poco más y de noche la luna dibuja las aristas (antes, de noche en el teléfono, la ladera derecha era un plano).
- **El perro, de noche**, toma la misma luz que los vecinos (`--vo-noche`): ya no se pierde contra la calle.
**0 nodos, 0 animaciones.**

«Qué hay de nuevo»: `2026-12-zj` (cinco frases cortas; resume también la 67a: el disfraz y el chocolate del día de una etapa); cabe entera a 360×640: el diálogo mide 496 px y no desplaza (`scrollHeight` = `clientHeight`, abre en 0); con letra grande, 596, tampoco. *(Ojo: la medida «602 px, sin desplazar» de la 67a miraba solo los hijos del diálogo; con 602 el diálogo estaba en su tope y sí desplazaba. El guion de la 67b, `c67b/cambios360.mjs`, mira el diálogo mismo.)*

## Decidido (Fable, 1 dic 2026; no se vuelve a preguntar)
- **El criterio de la pasada**: lo que se ve este diciembre y lo que se ve cada semana del año, a 390 y a 1920. Lo raro (una visita de 2027, una madrugada) no se tocó aunque estuviera en la lista: no cambia lo que el dueño ve.
- **Los oseznos, con ojos**: se probó en lámina a su tamaño de verdad (390 con densidad 3, 1440 y 1920). Con 0.4 parecían pandas; con 0.33 se leen como carita de oso. Sin nodos.
- **El disfraz lo lleva el que no queda delante del pino**, no «el primero»: es elegir entre los que ya salieron, no un cambio de reparto. No se le puso filo claro a la capucha (+1 nodo): con el fondo de la plaza ya se recorta.
- **El oso de nieve empieza con dos bolas** (reabre mi «del 1 al 7 sigue siendo una bola» de la 67a): la gracia de que crece se mantiene (el 8 sube la cabeza) y la primera semana, que es la de hoy, ya se entiende.
- **Los regalos, más grandes de lo que serían «de verdad»** y al pie, como las tazas: lo que no se lee no existe.
- **«Cartas» son naipes** (libro, naipes, termo, binoculares: lo que tres osos llevan a una cumbre), no correo.
- **Los binoculares, de frente**: a ese tamaño no se puede decir «apuntan al pueblo»; de frente no apuntan ni a «Tú» ni a la cumbre, que es lo que la idea prohibía.
- **Lo de la semana se queda a un paso de los osos** (delante, sobre la nieve limpia), no pegado: pegado pisa sus sombras y a 390 px se confunde con sus pies.
- **El teléfono no se recompone aquí** (el valle por encima del velo, idea 207): con la app instalada el pueblo se ve entero; moverlo cambia una regla del 22C y pide su campamento (50).
- **Los charcos, el perro de madrugada y la pelota olvidada se quedan** como en la 67a: en las capturas de julio los charcos ya se leen como charcos (gris con su brillo); un tono propio costaría +1 nodo todas las tardes de lluvia para una diferencia que no vi.
- **«Más moderno» = más volumen con la misma geometría**: el contraste entre la cara de luz y la de sombra y el relieve marcado dan la lectura de lejos que pedía el dueño sin tocar `rnd()`, la cumbre ni la bandera, y sin un nodo. No se añadieron brillos, degradados nuevos ni desenfoques (lo prohíbe el rendimiento y envejecen mal), ni se tocaron los colores del cielo (son lo más afinado de la app).
- **De las notas «Para la 67b» del 67a**, resuelto aquí: el osezno delante del pino, los oseznos sin ojos, los regalos de 3 px, el oso de nieve del 1 al 7, la semana de la cumbre, el perro de madrugada (su luz de noche) y la noche sin forma de la ladera. **Mirado y dejado como está, con motivo**: los charcos (ya se leen), el pino que tapa la plaza (es lo más querido del valle; el disfrazado ya lo esquiva), el oso de nieve a un lado. **Lo demás pide reparto, memoria o composición** y va a «Para Opus», con lo que haría falta para dibujarlo después.
- **Nada apagado**: no hay líneas nuevas de `COSTUMBRES` (la de la semana ya estaba en `true`).
- **Ningún nombre de fuera** en textos, clases, ids ni comentarios nuevos.

## Medido
Banco `--rapido` (390×664, mil compras), entero, antes (el del 67a: el árbol de partida es idéntico, `git diff` vacío contra `origin/claude/vida-67a` tras mezclar `main`) y después, en el mismo sandbox.

«OK» en los dos. **106 de los 177 momentos, idénticos** (nodos de la escena, del valle y de los osos, y animaciones a la vista por capa). **Ninguna animación cambia.** Los 71 que cambian suben **+4** (el viernes, +5) y son todos días libres del baúl: lo de la semana de la cumbre.

| Momento (teléfono) | Antes | Después | Por qué |
|---|---|---|---|
| día normal (miércoles 25 nov, 12:00) | 817 | **821** (declara 827) | los naipes: su sombra y tres trazos |
| viernes, pupusas | 805 | **810** | el termo (con su vapor) |
| lunes, ropa tendida | 818 | 822 | el libro |
| domingo, la mejenga | 805 | 809 | los binoculares |
| fiesta del hito, tarde | 860 | 864 | lo mismo |
| diciembre entero (el osezno, el oso de nieve, Nochebuena, el 25, el 31, los cohetes) | — | **igual** | los ojos, la moña y la segunda bola van en trazos que ya estaban; manda el oso de nieve |
| Nochebuena con cohetes (el pico del año) | 930 | **930** (declara 937) | — |

- Pantallas anchas (1440 y 2560 px): +4 los mismos días (como mucho **902** de 1100). El máximo de todo el banco sigue en **978** (la tele en Navidad). El valle, 232 como mucho (tope 300); los osos, 39 (tope 46: nada de lo nuevo va en su grupo).
- **Ningún `declara` tocado** y ningún momento nuevo: los días libres ya estaban en el banco (caben en su aire) y un momento más no probaría nada que estos no prueben.
- La luz de la montaña y los ojos de los oseznos: 0 nodos (solo cifras de CSS y piezas en un trazo que ya existía).

## Verificado
- `test_lib`: 1373 comprobaciones, en verde. **Pruebas nuevas**: en el bloque del 57, el disfrazado es el primer osezno fuera del pino (en todos los momentos de diciembre de la prueba) y casi siempre hay uno fuera; los oseznos tienen tres piezas de rasgo (la nariz y dos ojitos) y el vendado, una.
- `test_ui` entero por partes (`PARTE=k/6`, una a la vez, sin nada más corriendo): 532 + 413 + 516 + 487 + 472 + 474, en verde. **Pruebas cambiadas a propósito**: el bloque «campamento 56» (lo de la semana ya se ve: `semana: '.c-semana'`; el libro, los naipes, el termo y los binoculares salen en su día a 390 y 1920 px, y de noche, mientras duermen, nada) y el del 47 (el miércoles 25 de noviembre hay naipes, de 4 a 5 trazos; el día sin nada es ahora el martes 24). La primera vuelta falló justo ahí (esperaba la cumbre vacía un miércoles); **después del último cambio (las guardas de los regalos) se corrió entero otra vez**, y esas son las cifras.
- Banco `--rapido` antes y después (arriba), `tsc`, Biome (0 avisos) y `comprobar_recorte`: en verde. axe: 348 estados, sin violaciones.
- `test_api`: corre en verde hasta «Espacio en disco» (línea 1649: «con 500 MB libres avisa»), donde se detiene en este sandbox igual que en la base (54 al 67a); lo que va después de esa línea no corre aquí. No se tocó Python ni la API, ni hay módulos o iconos nuevos.
- **«Nada encima», barrido** (`c67b/barre.mjs`): los regalos del 25, las dos bolas del 1 de diciembre y lo de la semana (libro, termo, binoculares) en cinco escenarios (`anio`, `mil`, `ballena`, `milbtc`, `hoy`) y seis anchos (320, 390, 768, 1440, 1920 y 2560 px): **150 casos, 132 con la pieza a la vista, 0 malos** (ninguna toca un rótulo ni a «Tú», todas con sus cuatro esquinas dentro de la silueta; lo de la semana y las bolas, sin tocar a ningún oso; los regalos salen en los 30 casos, 26 al pie y 4 en el sitio de antes).
- A mano, con capturas: se sacaron 33 momentos a 390, 1440 y 1920 px (la escena tal como se abre, el pueblo de cerca y la cumbre de cerca), más 768 px y el tema oscuro en los de diciembre. **Las que miré yo** (las demás quedan para quien revise): la escena entera a 390 y 1920 de día, al atardecer y de noche (antes y después, lado a lado), a 768 de día y en oscuro a 390 y 1920; el pueblo de cerca a 390 (7:30, la tarde del 8, Nochebuena a las 23:55 y el 31 a las 23:00), a 1440 (de día y al anochecer) y a 1920 (la tarde del 8 y Nochebuena en oscuro); la cumbre de cerca el 1 y el 25 de diciembre y los cuatro días de la semana a 390, 768, 1440 y 1920. En lo que vi, **nada montado**: ninguna pieza nueva toca a un oso, a «Tú», un rótulo ni el sendero; todo lo de la cumbre queda sobre la nieve y dentro de la silueta (nada contra el cielo); el disfrazado, fuera del pino. «Qué hay de nuevo» a 360×640, con letra normal y grande.
- **No se corrieron**: los barridos, Lighthouse (en rojo en `main` por el corredor: ver 66) ni la regresión visual (sus capturas cambian a propósito: la luz de la montaña toca todas).

## Sin probar aquí
- iPhone real y Safari (WebKit): los ojitos de los oseznos a su tamaño con la luz real, los regalos y las dos bolas en la cumbre. Todo son trazos quietos, sin animación nueva.
- La semana de la cumbre en su día de verdad (se vio con `libro.dia` en noviembre de 2026: en diciembre manda el oso de nieve; el primer día real es el viernes 8 de enero de 2027, el termo).
- El 25 de verdad con los regalos (se vio con `libro.dia`).

## Para Opus
- **El pueblo en pantallas anchas** (lo primero de la 65b; **abierto**, el dueño pide resolverlo): aquí no se cambió. Probé `--pueblo-k` 1.5 a 1920 y 1.3 a 1440 con capturas (`PK=… node c67b/cap.mjs`): la iglesia y los osos crecen y el pueblo gana presencia (a 1440 se nota), pero se pierden dos casas, el pino no crece igual (lo limita el sendero) y sigue siendo una esquina; y cambia los sitios de los vecinos en todos los turnos (las pruebas de «nada encima» y el bloque D fijan 1.2). La salida buena es de composición: que `sitiosPueblo` reparta de otro modo el hueco de la izquierda en `esc` (hoy `x0 = bx − 560·k` y lo que no cabe se pierde) o que la salida del sendero deje más sitio; y, mientras tanto, subir `--pueblo-k` a 1.3 desde 1100 px y a 1.45 desde 1800 es un cambio de una línea que Opus puede medir con el banco y la matriz de turnos. Es el campamento 50 (205, 206, 209).
- **El teléfono**: la banda de terrazas vacía entre el bosque y el pueblo y el pueblo bajo el velo en pantallas bajas (207).
- **El telescopio, el cine y el caballito del fotógrafo** siguen pidiendo sitio propio en el reparto (67a, «Para la 67b»): sin hueco, redibujarlos no cambia nada.
- **Lo oscuro que cargan los vecinos de noche** (trípodes, maletín, la plancha): va en el tono de los rasgos, el mismo de ojos y narices; aclararlo de noche borra las caras. Pide un tono «cosa» aparte (+1 nodo las noches que haya algo): con el orden de tonos de `arte-vecinos.js`.
- **El racimo de globos que toca la copa del árbol a 1440** y **la pelota olvidada «bajo el farol»**: son sitios del reparto (`lug.techoPlaza`, `lug.farol`).
- **La boda (arroz y velo), la hielera del paletero, el cusuco y el tacuazín, las vísperas y los rastros, las sillas solas, las huellas en la nieve, el día que se acumula**: dibujos de días raros o de 2027; no entraron por el criterio de la tanda (ver «Decidido»). Cada uno es una línea cuando tenga su dibujo.
- **El farolito de las posadas** (43 · 161): necesita saber qué casas se visitaron (memoria del día, `cielo.js`), y después es una línea de dibujo.
- **Las noches de «Tú» y el cordel de banderines** (56 · 272 y 269): la caja de «Tú» crece con el cordel y mueve rótulos y osos en todos los tamaños; conviene hacerlo con su matriz de pruebas, no al final de una pasada de arte.

## Capturas
En el scratchpad de la sesión (se borran con el sandbox): `c67b/capturas/antes/` (28 momentos a 390, 1440 y 1920 px: la escena tal como se abre, el pueblo de cerca ampliado y la cumbre de cerca) y `c67b/capturas/despues/` (los mismos, más la semana de la cumbre, 768 px y oscuro). El guion: `c67b/cap.mjs` (`node cap.mjs <raíz> <salida> [anchos] [temas] [filtro]`; `PK=1.5` prueba otra escala del pueblo). La lámina de los oseznos a su tamaño: `c67a/lamina.mjs`.
