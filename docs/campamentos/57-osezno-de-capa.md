# Campamento 57 · El osezno de capa verde y máscara de metal (diciembre de 2026)

*(Campamento 67b: el disfraz ya no lo lleva «el primer osezno de pie», sino el primero que no queda delante del pino de Navidad (`lug.pino`); si todos quedan delante, el primero. El dibujo es el de la 67a. Ver [67b](67b-pulido-general-de-fable.md).)*

*(Idea del dueño, 1 dic 2026. No confundir con «57 y 58 · Tu historia a miles», otro campamento con el mismo número.)*

## Qué es
*(67a, 1 dic 2026: Fable lo redibujó, por encargo del dueño, para que se lea a su tamaño de verdad: **capucha en punta y capa verdes, máscara plateada con dos rendijas, broches dorados y cinturón**; el osezno disfrazado va sin orejas, sin hocico y sin pantaloncito, y cuesta **+2 nodos** (`metal` y `capa`). Cambia lo de abajo sobre el casco con orejas, el penacho, «ni capucha» y el «+1 nodo»; lo demás (cuándo sale, quién, el reparto idéntico, ningún nombre de fuera) sigue igual. Ver [67a](67a-pulido-de-fable.md).)*

Todo diciembre de 2026, **uno de los oseznos que ya salen en el pueblo** va disfrazado: capa verde que asoma por los lados y el cuello,
casco-máscara de metal gris (redondo, con sus orejitas de oso que asoman y una mirilla de dos ranuras), un penacho rojo y un cinturón de
metal. Es un **caballerito de juguete, diseño propio del pueblo**: no copia a ningún personaje. En los textos de la app solo se dice «un
osezno disfrazado de caballerito, con capa verde y máscara de metal»; el código usa nombres neutros (`disfraz`, `metal`, `capaFrente`,
`casco`).

## Cómo funciona
- `cielo.js: COSTUMBRES.disfrazDiciembre` (encendida) y `disfrazDelDia(f)`: del `2026-12-01` al `2026-12-31`, solo la fecha (nunca las
  cuentas ni el aparato). Va en `window.libroCielo`.
- `montana.js: opcionesReparto` pasa `disfraz` a `reparto`. Al final de `reparto` (después de los choques, del perro, de las cosas y del
  animal), **el primer osezno de pie que salió** (`DISFRAZABLES`) recibe `disfraz: true`. El reparto no cambia: los mismos tipos en los
  mismos sitios, el mismo número de vecinos.
- `vecinos()` dibuja ese osezno con sus piezas de siempre **sin el hocico ni la nariz** (los tapa la máscara: se quitan, no se tapan,
  porque la nariz se pintaría encima) y le añade `piezasDisfraz(t)`: la capa en el verde de la ropa (`r0`), el penacho en el rojo (`r1`)
  y la máscara, el cinturón en el tono nuevo **`metal`** (después de `palma`, antes de `pelo2` y `rasgo`: las ranuras se pintan encima).
  De espaldas (la espera del 31) lleva la capa entera por la espalda y el casco por detrás.
- Todo el disfraz cae **dentro de la caja de siempre** de cada osezno (`CAJAS`): nadie se aparta ni sale de más; «nada encima de nada»,
  `ESTRUCTURAS` y `choca` siguen valiendo igual. `.v-vo-metal` (styles.css): un gris de metal más oscuro que el pelo blanco, que sigue a
  la hora como la ropa.
- Sale en los turnos donde ya hay oseznos de pie: la plaza de la mañana sin escuela, las tortillas, la tarde y la vuelta, el recado, la
  posada de las 18:00 y las posadas del 16 al 23, el 24 (tamales, cena, misa, las doce), el 25 y el 31 (limpia, estreno, cena, espera).
  No sale de noche, en la siesta, en la misa ni el mercado (no hay oseznos) ni el 12 (los inditos).
- Quieto: 0 animaciones nuevas.

## Decidido (Opus, 1 dic 2026; no se vuelve a preguntar)
- **Solo diciembre de 2026**, por el estreno: el 1 de enero de 2027 y los diciembres siguientes, el pueblo de siempre. Si algún año se
  quiere repetir, se cambia el rango de `disfrazDelDia`.
- **Diseño propio**: un caballerito de juguete (casco redondo con orejas, mirilla de dos ranuras, penacho, capa y cinturón). Ni capucha
  ni cara copiada de nadie; ningún texto, clase ni identificador lleva nombres de fuera.
- **Quién**: el primero de pie que sale en el reparto (determinista, igual para toda la familia). La capa es del verde de la ropa: si
  ese osezno lleva el pantaloncito verde (`r: 0`), capa y pantaloncito se leen como un traje entero; no se le cambia la `r`.
- **Los inditos del 12 no se disfrazan** (ya van disfrazados de otra cosa); tampoco el osezno sentado de los cuentos, el que salta en el
  charco, el de la llanta, el de los ojos vendados ni la estrellita que va en su capa (`estrellita` no es disfrazable: el 24 y el 31 no
  hay disfraz doble).
- **La fiesta del hito** (`repartoFiesta`, sin fecha) no lo lleva: mientras dura su guion de 6–24 s el pueblo es el de la fiesta; al
  acabar vuelve el osezno disfrazado.
- **La descripción de la montaña no lo nombra**: no hace falta y no se alarga.
- **Fuera de temporada**: no hace falta tocar `fueraDeTemporada`: el disfraz no se dibuja si no es su día (sale del reparto, que ya se
  rehace al cambiar de día con `libro:dia`).
- **Nodos**: +1 (el trazo `metal`) solo los días y turnos con el disfrazado; la capa y el penacho reutilizan `r0` y `r1`.

## Medido y verificado
- Volcado contra la base (`origin/claude/vida-56`): noviembre de 2026, diciembre de 2026 con la línea encendida y apagada, enero y
  diciembre de 2027, cada media hora, a 390 y 1440 px: **el reparto idéntico siempre** (tipos y sitios), el SVG idéntico salvo en
  diciembre de 2026 cuando hay un osezno de pie; 1272 momentos con disfraz, los 31 días de diciembre.
- `test_lib` (bloque «Campamento 57»): la línea, el rango de fechas, que el disfraz cabe en la caja de cada osezno, quién no lo lleva, el
  mismo reparto con un solo disfrazado y +1 nodo, idéntico fuera de diciembre y con la línea apagada.
- `test_ui` («campamento 57»): a 390, 1440 y 1920 px, un trazo de metal el 8, el 18 a las 19:00, el 24 a las 21:00 y el 31 a las 15:30 y
  a las 23:00; ninguno el 28 de noviembre ni el 1 de enero; consola limpia y sin NaN. Con `CAPTURAS57=<carpeta>` guarda la captura
  alrededor del osezno.
- Banco (`--rapido`, 1 dic 2026), en verde: el momento nuevo «diciembre, el osezno de capa» (8 dic, 15:30) pesa 864 (declara 864);
  Nochebuena 21:00, 887; el pico (Nochebuena con cohetes), 928 de 937 declarados; 31 dic con cohetes, 892; a 1440 y 1920 px, 953–973
  (tope 1100). Cada momento de diciembre con un osezno de pie sube +1 nodo; el resto, igual (comprobado con el volcado).
- Capturas: `test_ui` con `CAPTURAS57=<carpeta>` guarda, a 390, 1440 y 1920 px, el recorte del osezno en cada momento y, a 4× de
  densidad, en claro y oscuro, de día (8 dic, 15:30) y al anochecer (posada del 18, 19:00).

## Sin probar aquí
iPhone real y Safari (WebKit): el disfraz es un trazo más de los vecinos, sin animación; se pide mirarlo en el teléfono.

## Para Fable
Primera versión de Opus: ver la fila «57 · el osezno de capa y máscara» en [65](65-arte-para-fable.md).
