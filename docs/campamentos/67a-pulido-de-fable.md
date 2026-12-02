# Campamento 67a · El pulido de Fable, primera tanda (1 dic 2026)

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). El encargo: [66](66-plan-y-reparto-despues-del-53.md), «Encargo del dueño para Fable». Lo que quedaba sin dibujar: [65](65-arte-para-fable.md). Antes: [57](57-osezno-de-capa.md) (el osezno de diciembre), [56](56-la-cumbre-y-tu.md), [55](55-encuentros-raros.md), [54](54-la-memoria-del-dia.md), [35](35-pueblo-de-los-osos.md) (la talla pueblo y sus tonos).

**Qué es.** La tanda corta y urgente de Fable: lo que el dueño ve este diciembre (el osezno disfrazado, la cumbre) y lo que Opus dejó provisional en los campamentos 54, 55 y 56 y mejoraba claramente con poco peso. **Solo dibujos**: ni calendario ni reparto. La pasada general sobre todo el arte es la **67b** (su lista, abajo).

## Lo hecho

### 1. El osezno de diciembre, redibujado (`arte-vecinos.js`)
A su tamaño de verdad (unos 6 × 9 px en el teléfono, 1.1 px por unidad del dibujo) el «caballerito» de Opus era una cara gris con orejas de oso: el pelo se pinta antes que la ropa, así que la capa solo asomaba por fuera del cuerpo, y con orejas no cabía ninguna capucha. Ahora:
- **Se le quita lo que el disfraz esconde** (`BAJO_DISFRAZ`): la cabeza con sus orejas, el hocico, el pantaloncito (uno rojo o maíz se pintaría encima del verde) y los brazos caídos. Las patas blancas se quedan: sigue siendo un osezno.
- **La capucha en punta** (`CAPUCHA`, hasta el techo de su caja) que baja a los hombros, y **la túnica** hasta la rodilla, en el verde de la ropa (`r0`).
- **La capa** cae hasta el suelo a los lados de la túnica, en un verde más hondo: el tono nuevo **`capa`**, que se pinta antes que la ropa (va detrás de la túnica).
- **La máscara plateada**, lisa (`metal`, ahora más claro: `#ccd4de`), con sus **dos rendijas** y la rejilla de la boca (`rasgo`).
- **Los dos broches dorados** de la capa y la hebilla (`r2`) y el cinturón (`palma`, en dos tramos: se pinta después del dorado y taparía la hebilla).
- El que alza el brazo (la estrellita, el farolito, las flores) lo saca de la capa **con su guante de metal**. De espaldas (la espera del 31): la capucha, la capa con sus dos pliegues hondos y los guantes a los lados.
- Todo cabe en la caja de siempre de cada osezno (`CAJAS`): el reparto es idéntico. **+2 nodos** (`metal` y `capa`) en los 5,124 momentos de diciembre con un osezno de pie (cada cuarto de hora, dos tamaños, la luz de cada lado: siempre +2, nunca más). Quieto: 0 animaciones.
- **Ningún texto ni identificador lleva nombres de fuera** (`disfraz`, `capucha`, `capa`, `metal`); en «Qué hay de nuevo»: «anda disfrazado: capucha en punta y capa verdes, y máscara plateada».

### 2. La cumbre (lo que se ve este diciembre)
- **Las tazas del día de una etapa** (56 · 268, `montana.js: tazasCumbre`): eran tres motitas de 2 a 3 px, lejos, sobre la cara en sombra. Ahora son **tazones con su asa**, 1.4 veces más grandes (`K_TAZA` 2.1), **en racimo** (la roja detrás, la azul y la amarilla delante, las asas hacia fuera) y con el vapor más grueso; y van primero **al pie de los osos**, delante, sobre la nieve limpia (`alPie`; si ahí no caben, los sitios de antes). Los mismos 5 trazos.
- **El oso de nieve** (47 · 185, `arte-osos.js: plantado`): sin cara era un bulto blanco sobre nieve blanca. Desde que tiene cabeza (8 de diciembre) lleva **dos ojitos y la nariz de carbón** (`.c-nieve-cara`, **+1 nodo**).

### 3. Las visitas (55), cada dibujo dentro de la caja de la pieza que sustituye
- **La sábana del cine** (261, `sabana`, en la caja del tendedero): dos postes, la sábana blanca un poco vencida y, quieta sobre ella, la película (un sol bajo, una loma y un oso a caballo). Ya no es la ropa del lunes.
- **El telescopio de luna nueva** (263, `maestraCielo`, en la caja de la maestra): en su trípode, del lado de la fila, apuntando al cielo (hacia fuera de la montaña). Primera versión: es pequeño (ver «Para la 67b»).
- **El viajero** (262): **su maletín** oscuro, con la manita sobre el asa (`viajero`) y, por la tarde, **de espaldas con su sombrero** mirando la iglesia (`viajeroEspaldas`); los dos, en la caja del campesino.

### 4. La memoria del día (54)
- **Los papelitos** (249, `confeti`): catorce en vez de ocho, el doble de grandes, en los cuatro colores del papel de china; **ninguno en el tono de la brasa** (de noche brillaba). A 390 px ya se ven a los pies de la que barre. Ese rato, un nodo menos.
- **Los charcos** (250): un brillo en cada uno, también en el charquito, para que al anochecer no se lean como sombras.

«Qué hay de nuevo»: `2026-12-zi` (cinco frases; resume también `2026-12-zh` y `2026-12-zg`); cabe entera a 360×640 (602 px de alto, sin desplazar).

## Decidido (Fable, 1 dic 2026; no se vuelve a preguntar)
*(Campamento 67b: el oso de nieve del 1 al 7 ya no es una bola sola, sino dos (la cabeza a medio rodar); los regalos del 25 crecieron y van al pie; el disfraz lo lleva el primer osezno que no queda delante del pino; y la medida «602 px, sin desplazar» de «Qué hay de nuevo» estaba mal tomada. Ver [67b](67b-pulido-general-de-fable.md).)*
- **Cuánto se acerca el osezno**: todo lo que lo hace reconocible de lejos (capucha en punta, capa verde, máscara plateada con rendijas y rejilla, broches dorados, cinturón), dibujado como **un disfraz casero de osezno** en la talla y los tonos del pueblo: tallado, sin contornos, con sus patas blancas. Sin logos, sin letras y **sin nombres** en ningún texto, clase ni identificador.
- **Sin orejas**: con ellas no hay capucha en punta, y la punta es lo que se lee a 9 px. Que es un osezno lo dicen su talla, sus patas y el sitio que ocupa entre los demás.
- **Un tono más (`capa`)**: con un solo verde, capucha, túnica y capa eran una campana; el verde hondo a los lados le da cuerpo. Total +2 nodos (el encargo dejaba hasta +4).
- **La máscara, más clara que la de Opus** (`#ccd4de`): a la talla del pueblo, las rendijas la oscurecen; con el gris de antes se leía «cara gris», no «plateada». Sigue a la hora como la ropa.
- **Las tazas, al pie de los osos** y más grandes de lo que serían «de verdad» (como el árbol de Navidad del pueblo): lo que no se lee no existe.
- **El oso de nieve, con cara** desde que tiene cabeza. Del 1 al 7 sigue siendo una bola (es la gracia: crece).
- **Lo clavado junto a los osos se queda a un lado** (no delante): a 390 px el oso de nieve se lee mejor contra la cara en sombra que blanco sobre blanco.
- **Las visitas, sin tocar el reparto**: cada dibujo nuevo cabe en la caja de la pieza que sustituye. Por eso el telescopio es pequeño y el caballito del fotógrafo no se tocó (no sale a 390 px porque no tiene sitio, no por su dibujo).
- **Los commits** llevan la atribución que fija la sesión (`Claude Fable 5.2`), no la del encargo.

## Medido
Banco `--rapido` (390×664, mil compras), entero, antes (`origin/claude/vida-57`, en una copia limpia) y después, en el mismo sandbox: «OK» en los dos.
**146 de los 177 momentos, idénticos** (nodos de la escena, del valle y de los osos, y animaciones a la vista por capa). **Ninguna animación cambia.** Los 31 que cambian son todos de diciembre y enero (y los papelitos), entre −1 y +2 nodos:

| Momento (teléfono) | Antes | Después | Por qué |
|---|---|---|---|
| diciembre, el osezno de capa (8 dic, 15:30) | 864 | **866** (declara 866) | +1 la capa honda del osezno, +1 la cara del oso de nieve |
| diciembre, oso de nieve (10 dic, 12:00) | 861 | 863 | lo mismo |
| Nochebuena, 21:00 | 887 | 889 | lo mismo |
| Nochebuena con cohetes (el pico del año) | 928 | **930** (declara 937) | lo mismo |
| Nochebuena, cena | 897 | 899 | lo mismo |
| 31 dic, la espera (el osezno de espaldas) | 858 | 860 | lo mismo |
| 31 dic con cohetes | 892 | 894 | lo mismo |
| fiesta del hito, Nochebuena 23:55 | 968 | 970 | lo mismo |
| 25 dic, 1 y 6 de enero, los inditos, el gallo en Navidad, las Gemínidas | — | +1 | solo la cara del oso de nieve (o solo la capa) |
| cumbre: las tazas en lugar del oso de nieve (10 dic) | 864 | 865 | la capa del osezno (las tazas siguen en 5 trazos) |
| cumbre: las tazas del día de una etapa (25 nov) | 822 | 822 | — |
| memoria: los papelitos de la piñata | 855 | **854** | ningún papelito en el tono de la brasa |

- Pantallas anchas: Nochebuena y el 31 a 1440, 1920 y 2560 px, +1 o +2 (como mucho **974** de 1100); la tele, 978 como mucho. El valle, 232 como mucho (tope 300); los osos, 39 (tope 46: nada de lo nuevo va en su grupo).
- Un solo `declara` tocado: el del osezno de capa (864 → 866). Ningún momento nuevo (no probaría nada que estos no prueben).

## Verificado
- `test_lib`: 1371 comprobaciones, en verde. **Pruebas cambiadas a propósito**: el bloque «Campamento 57» (el disfraz suma **+2** nodos y trae `v-vo-capa`; dos comprobaciones nuevas de la silueta: capucha en punta, sin cabeza ni brazos de oso ni pantaloncito, con máscara, rendijas, broches y hebilla; de espaldas, sin cara) y la del 47 (lo plantado: el oso de nieve, 4 trazos en vez de 3).
- `test_ui` entero por partes (`PARTE=k/6`, una a la vez): 532 + 413 + 515 + 487 + 472 + 472, en verde. La parte 3 se repitió entera: la primera vez falló «15B tele: la fiesta no tapa el sendero» mientras yo sacaba capturas a la vez; sola pasa aquí y en la base (es de carga, no del cambio). **Prueba cambiada**: el bloque «campamento 57» exige ahora un trazo de metal **y uno de la capa** en cada momento de diciembre (también el 31 a las 23:00, de espaldas: los guantes). Los bloques 54, 55, 56 y 57, además, sueltos después de cada cambio.
- Banco `--rapido` antes y después (arriba), `tsc`, Biome (0 avisos) y `comprobar_recorte`: en verde. axe: 348 estados, sin violaciones.
- A mano: los nodos de más del disfraz en los 5,124 momentos de diciembre con un osezno de pie (`nodos.mjs`: siempre +2); las tazas con `libro.chocolate` a 320, 390, 768, 1440, 1920 y 2560 px en cinco escenarios (`anio`, `ballena`, `milbtc`, `mil`, `hoy`): salen donde salían antes (con mil compras a 1920 px no salían ni salen); «Qué hay de nuevo» a 360×640, con letra normal y grande.
- **No se corrieron**: `test_api` (no se tocó Python ni la API; en este sandbox falla en «Espacio en disco», como en el 54 al 57), los barridos, Lighthouse (en rojo en `main` por el corredor: ver 66) ni la regresión visual (sus capturas de diciembre cambian a propósito).

## Sin probar aquí
- iPhone real y Safari (WebKit): el osezno a su tamaño con la luz real (la máscara plateada junto al pelo blanco, la capucha delante del árbol de Navidad), las tazas y la cara del oso de nieve en la cumbre. Todo son trazos quietos, sin animación.
- Una etapa cruzada de verdad (las tazas se vieron con `libro.chocolate`), y las visitas en su día (son de 2027: se vieron cambiando `libro.dia`).

## Capturas
En el scratchpad de la sesión (se borran con el sandbox): `c67a/capturas/antes/` y `c67a/capturas/despues/`, a 390 y 1440 px (el osezno, también a 1920 y en oscuro), cada una con su `-zoom` (el recorte ampliado sin suavizar, para juzgar a su tamaño real); `c67a/capturas/despues/c57/`, las de `CAPTURAS57`. Los guiones (`cap.mjs`, `lamina.mjs`, `grande.mjs`, `nodos.mjs`) están en `c67a/`.

## Para la 67b (la pasada general; con mi criterio)
**Del osezno**
- A 1440 px, la tarde del 8 queda **delante del árbol de Navidad**: verde sobre verde, la punta de la capucha se pierde. El dibujo no puede arreglarlo: o el reparto elige a otro osezno cuando el primero cae delante del árbol (Opus), o la capucha lleva un filo más claro (+1 nodo).
- **Los oseznos no tienen ojos** (`cabeza(0, 0, false)`): junto al disfrazado, que ahora sí tiene cara, se nota. Mirar si dos puntos caben sin emborronar a 390 px.

**De la cumbre (56)**
- **Los regalos del 25** miden 3 px: dos motas roja y verde. Piden el mismo trato que las tazas.
- **El oso de nieve del 1 al 7** es una bola sola: se lee como un montículo. Quizá la bola con dos ramitas, o una pala clavada.
- Sin dibujar todavía: el cordel de banderines (269), la semana de la cumbre (271: libro, cartas, termo, binoculares) y las cuatro noches de «Tú» (272).

**De las visitas (55)**
- **El telescopio** pide sitio propio (una cosa aparte, con su caja) y el osezno que mira por el ocular; hoy la «fila» sale con uno a un lado y dos al otro. Es reparto: con Opus.
- **El cine**: el público de pie y de espaldas, y a 390 px no cabe nadie delante de la sábana. Faltan las sillas (también las de la fresca, 54 · 252) y la víspera.
- **El caballito del fotógrafo** no sale ni a 390 ni, en mis capturas, a 1440: primero un hueco en el reparto, después el dibujo (más chico y de color vivo).
- **El de los globos y el paletero**: el racimo toca la copa del árbol a 1440; la hielera es un rectángulo blanco. **La boda**: el arroz y el velo son motas.
- Sin dibujar: el cusuco y el tacuazín (264), las vísperas y los rastros (256), los historiantes (266, esperan a la familia).

**De la memoria (54)**
- **Los charcos** siguen en el tono de la sombra de los osos: con el brillo mejoran, pero piden un tono propio (agua que refleja el cielo, +1 nodo) y la salpicadura.
- **El perro de madrugada** casi no se ve; **la pelota olvidada** es un punto. Sin dibujar: las huellas en la nieve (251), las sillas (252), el día que se acumula (253), el resto de los rastros (249).

**Lo general** (confirmo la [65b](65b-revision-visual-de-partida.md) en lo que vi de pasada)
- En pantallas anchas **el pueblo es una esquina**: los osos miden 25 px y la montaña lo domina todo. Es lo primero que miraría.
- En el teléfono, **el pueblo queda bajo el velo y «Anotar compra»** al abrir (idea 207).
- **La noche del pueblo**: los osos se leen (gris claro), pero todo lo oscuro que cargan (trípodes, maletines, el perro) se pierde contra la calle. Un tono de «cosa de noche» o una luz de farol que las recorte.
- **El árbol de Navidad** es lo más encantador del valle y también lo que tapa: todo lo que pasa en la plaza de diciembre queda delante de un fondo verde y con bolas de colores.
- El resto de la 65b (la montaña uniforme a mediodía, el cable del teleférico que parece una grieta, la tira de pascuas, las casas parecidas, el lago vacío) y todo el campamento 50, sin tocar.
