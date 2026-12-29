# 830 · La montaña tortuga, en pie dentro de la app

Lote 31, primera entrega. Una tortuga marina gigante, recién salida del agua, con un arrecife por monte: el camino sube por su aleta, cruza el caparazón y da la vuelta al coral hasta la cumbre. Es el cuarto mapa y va con `obra: true`: solo se ve con `/?mundo=tortuga`. La familia sigue viendo lo de siempre.

![A 1920 × 1080, de día](../pulido-visual/mapa-tortuga/entrega-1/portada-dia-1920x1080.jpg)

Las demás láminas, en [entrega-1](../pulido-visual/mapa-tortuga/entrega-1/): de noche (también de cerca), en el teléfono derecho y acostado, a 1920 × 925, las ocho caras, el costado derecho, la cara, antes y después de cada corrección, la maqueta y una tira de lo que se mueve. El encargo, en su [README](../pulido-visual/mapa-tortuga/README.md).

## Qué falta (no es un error, es de otra entrega)
La gente y su día ya están: [831](831-los-diez-de-la-tortuga.md), [832](832-la-poza-y-las-tortuguitas.md) y [833](833-el-surf-en-la-arena.md). Faltan el letrero, la tele, los paseos y la mochila (tercera), y las fiestas, los sonidos, las fotos y la tarjeta de Apariencia (cuarta). Hasta entonces esas partes usan lo del valle.

## Dónde está cada cosa (`valle3d/fuente/tortuga/`)
| Archivo | Qué es |
|---|---|
| `forma.js`, `monte.js` | La forma, el trazado del camino, los rellanos y el arroyo. No se toca. |
| `tortuga.js`, `pellejo.js`, `respira.js` | Su cuerpo, su piel y lo que mueve. |
| `arrecife.js`, `ladera.js`, `movible.js` | Los corales y lo que hay en cada parada; `movible.js` junta en una sola malla lo que se abre o se enciende. |
| `casa-caracola.js`, `almeja.js`, `cumbre-de-coral.js` | Los campamentos: 100 mil, el millón, y los 10 millones con la repisa de los cinco. `llegadas.js` los abre cuando llega «Tú». |
| `cascada.js`, `boca-cueva.js` | El arroyo en gradas, los chorros que todavía le escurren y la peña de coral de donde sale el agua. |
| `pueblo.js`, `plaza-mar.js`, `casas.js`, `aldea.js`, `escuela.js`, `rockola-caracol.js` | El mismo pueblo, con cada casa en su sitio, hecho de lo que trae el mar. |
| `suelo-suyo.js`, `suelo-arena.js`, `flora-suya.js`, `costa.js` | La arena, el piso de la plaza y lo que crece. |
| `vida-playa.js`, `playa-abajo.js`, `linea-de-marea.js` | La vida de la playa de adelante y lo que deja la marea: algas, conchas, maderos y matas. |
| `malecon.js`, `estacion-cable.js`, `torre-cable.js`, `muelle-laguna.js`, `milpa.js` | La vía sobre pilotes, el teleférico, la poza y las salinas (en el sitio y con el calendario de la milpa). |
| `confines.js`, `perfil-del-lago.js`, `lejania.js` | La montaña que ya se subió, con su camino entero; los islotes, otra tortuga dormida, y el mar hasta el horizonte. |
| `otra-orilla.js` | Lo que se ve desde la cumbre mirando al sur: aquí es mar abierto. |
| `tres-lugares.js`, `tres-casa.js` | La repisa de los cinco y a dónde van. |
| `tu-traje.js` | «Tú» explora el arrecife: sombrero de lona, aletas a la espalda y un palo con una boya de vidrio que de noche alumbra. |
| `mundo.js`, `tintes.js` | La ficha y los colores. |

## Las siete correcciones
1. **La cara.** Los ojos y la barbilla van sin escamas (`pellejo.js`: el dato `piel` de cada pieza dice cuántas lleva), y el párpado sube: mira amable. Al parpadear baja derecho, porque a medio cerrar y caído se veía triste. De noche, cuando el pueblo apaga la última ventana, se duerme.
2. **Los ocho lados.** La aleta en alto lleva escamas por las dos caras y placas en el filo; la panza es de placas claras, con la piel azul a la vista entre las aletas.
3. **El agua.** Ya no es un bloque: son hilos que caen del borde del caparazón a una poza con su espuma, y de ahí un arroyo con curvas la lleva a la cueva. Por detrás escurre al mar.
4. **Nada suelto.** Cada coral se posa en la roca de verdad, no en la fórmula, y los que quedaban al aire se mudaron. `nada_flota` cuenta ahora la tortuga entera.
5. **La playa.** Un nido con su cuerda del que salen seis tortuguitas que bajan al mar, cangrejos que corren entre sus hoyos, un castillo, una sombrilla, una lancha y huellas. Nada queda debajo del saldo, del dock ni del letrero.
6. **Los cinco.** La repisa tiene dos gradas: los tres hermanos arriba, y el más chico y Puppy abajo, sin tapar a nadie. Se ven en la portada, con lluvia y en la maqueta.
7. **La montaña del fondo** lleva su camino de una pieza, de la orilla a la bandera.

## Las catorce que siguieron
1. **La bandera** cabe entera y «10M» va encima del paño, no sobre él (`mundo.js: acomodaRotulo`).
2. **La montaña del fondo** quedó a la izquierda y más chica: detrás del saldo solo hay cielo, también con el teléfono acostado.
3. **El fondo es de mar**: islotes con palmeras, otra tortuga dormida a la derecha y el agua hasta el horizonte.
4. **De noche** la tortuga ya no alumbra: su piel baja con la luz, y lo tibio le llega de los faroles del camino.
5. **El disco naranja** es la peana de «Tú», la misma en todos los mapas (`tu-comun.js`).
6. **La arena de adelante** lleva la línea de la marea, la arena mojada, ondas de viento, maderos y matas. Quedan libres los tres sitios del letrero de la tele (`letrero-tele.js: CLAROS`).
7. **Las placas** llevan anillos de crecimiento, vetas de miel y el filo gastado.
8. **El costado derecho** es piel y carey, sin cuadros.
9. **La panza** termina en una curva.
10. **El cuello** sale del caparazón con sus pliegues.
11. **La boca** es un surco que se afina hacia las comisuras.
12. **Dormida**, los párpados cierran enteros y se redondean sobre el ojo.
13. **El arroyo** baja con curvas. De paso se vio que subía 1.7 m para llegar a la cueva: ahora hay una cañada y siempre baja, de 10.3 a 8.6 m, cae a la poza y sigue en gradas (`forma.js`: `honda`).
14. **La raya del mar** era el borde del plano de agua. El mar abierto da ahora la vuelta entera (`lejania.js`).

Y lo que salió al mirarla por todos lados: la isla tiene costa por el poniente y por el naciente (`forma.js: COSTAS`), donde el suelo se cortaba en línea recta; la boca de la cueva, que era una tapa oscura, es un arco de coral con hondura; y la escuela y el mural tienen espalda.

## Lo que se mueve
- **Ella respira y parpadea, y cada dos minutos saluda** con la aleta en alto: tres vaivenes en nueve segundos. Por donde pasa el camino y donde se apoya el mirador del millón el peso es cero: ahí no se mueve nada (`respira.js: pesoDe`).
- Todo sale del reloj de la hora y cada ciclo cabe entero en ella, así que no hay brinco al dar la siguiente.
- Las patas del cangrejo y las aletas de las tortuguitas avanzan lo mismo que el cuerpo: apoyadas no resbalan.
- En la maqueta, lo que cae más allá de la tabla se guarda (`vida-playa.js: enLaTabla`), y en Navidad se encienden solo las palmeras que caben en ella.
- **En Navidad las palmeras llevan sus luces enrolladas al tronco** (`flora-suya.js: prende`). Con el cono de los pinos quedaban en el aire.

## Ganchos que se sumaron al valle
Archivos cortos en `fuente/`, con lo de siempre por defecto, para que un mapa cambie una cosa sin copiar un archivo entero: `flora-suya.js`, `via-suya.js`, `rockola-suya.js`, `posaderos.js`, `milpa.js`, `suelo-suyo.js` y `techo-cabina.js`. En `agua.js`, `MAR.plano` (el tamaño del espejo de agua); en `camino.js`, `piedra` (el canto del ruedo de la poza). En `mundo.js`, `PISA(s)` (cuánto sube «Tú» sobre el camino) y `GATO` (sus escondites en ese mapa). El camino de losas del reino pasó a `fuente/empedrado.js`, que ahora usan los dos.

## Lo que pesa
Funcionando, como corre en la app (`VIVO=1 node valle3d/peso-mundo.mjs tortuga`). El peor cuadro de la foto, con todo al máximo, son 257 llamadas y 3.28 M de triángulos; los topes, 320 y 3.6 M. Comprimida, la tortuga baja 69 KB más que el valle; el tope son 120.

| Llamadas y millones de triángulos | Portada | Maqueta |
|---|---|---|
| 1920, día corriente | 171 y 1.38 | 164 y 1.30 |
| 1920, Nochebuena | 192 y 1.52 | 179 y 1.38 |
| 1920, las doce uvas con el pueblo lleno | 197 y 1.72 | 195 y 1.92 |
| 390, día corriente | 140 y 0.85 | 172 y 0.52 |
| 390, Nochebuena | 158 y 0.93 | 193 y 0.62 |
| 390, las doce uvas con el pueblo lleno | 171 y 1.35 | 206 y 1.45 |

## Los otros tres mapas no cambian
Veintisiete fotos del valle, el reino y el remendado contra `main`: cero píxeles distintos. Y dieciocho de la tortuga con el optimizador puesto y quitado (`recorte: false` en `montar`): cero también.

`terreno.js` entra en la huella de las mallas del reino (`cocidos.json`), así que tocarlo las vuelve a cocer, y en otra máquina salen con otros bytes. Si la forma del reino no cambió, se conserva su `reino.bin` y se guarda solo la huella nueva.

## Cómo se prueba
```bash
MUNDO=tortuga node tests/los_cinco_juntos.mjs     # y la_subida, los_tres_hermanos, hermanos_tele, los_paseos
node tests/nada_flota.mjs                          # los cuatro mapas
MUNDO=tortuga node valle3d/movimiento.mjs --fino
```

## Lo que queda a la vista
- **En el teleférico la cámara da un jalón** frente al tallador: 6.7, y el tope de `los_paseos` es 5. Los paseos son de la tercera entrega.
- **Aquí no hay teléfono ni tele de verdad**: la fluidez en un iPhone la dice el dueño.

## El costado (29 dic 2026)
Debajo del carey ya no hay una pared crema con una raya: sigue su piel, con pliegues, que sale en barriga y se mete en la arena o en el agua (`tortuga.js: costados`). Encima van dos hileras de placas del vientre, redondas y alternadas, y donde sale una aleta queda la piel sola.

La terraza donde se para «Tú» en los 100 mil nace de la arena, con cantos al pie: la malla del suelo se dobla justo delante de su muro (`suelo-suyo.js: alPie`). La punta de la aleta que descansa pasa al lado de la escalera, no por debajo de sus gradas.
