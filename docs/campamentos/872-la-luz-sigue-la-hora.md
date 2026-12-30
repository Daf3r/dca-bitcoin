# 872 · La luz sigue la hora

El dueño deja el valle abierto en la tele casi todo el día, y el paisaje tiene que verse bien a toda hora. Hasta aquí había cuatro luces fijas (amanecer, día, tarde y noche) y se pasaba de una a otra en 2.4 segundos: de las 7:00 a las 16:30 nada cambiaba.

**Estado: en la rama, en los tres mapas.** El dueño vio las dos tiras del valle el 29 dic 2026 y dijo «Llévalo a todos». Cada mapa la lleva con sus colores.

![El valle, de 4:00 a 20:00](872/valle.webp)

![El reino, a las mismas horas](872/reino.webp)

![El remendado, a las mismas horas](872/remiendo.webp)

## Qué cambia
- **El amanecer, el ocaso y la noche de siempre conservan sus colores**, cada uno a su hora: 6:09 a 6:18, 17:24 a 17:45 y desde las 19:30. La prueba los compara número por número.
- **Entre ellos hay diez nuevos**: la madrugada (4:06), la primera claridad (5:00), el alba rosada (5:33), la primera hora dorada (7:00 a 7:30), la mañana (9:00 a 10:24), el mediodía alto (12:12 a 13:00), la tarde dorada (15:18 a 15:42), el oro (16:30), el naranja (17:00) y la hora azul (18:36). El alba está porque la noche y el amanecer, mezclados, daban gris.
- **El alba y el atardecer van despacio.** La luz lleva su propia curva, más larga que la de la app: aclara de las 4:06 hasta que el sol termina de salir, y oscurece por pasos, con el oro a las 16:30, el naranja a las 17:00 y el rojo y el morado cuando el sol toca el cerro. Antes casi toda la mañana pasaba en media hora, y el cielo se ponía morado con el sol todavía alto.
- **No hay estrellas mientras el sol está fuera.** Salen después de las 17:45.
- **El «dia» de antes queda solo para las fotos.** En vivo ya no sale: a las 9:30 dejaba el horizonte crema, como con humo, y a las 14:00, verdoso. De 9:00 a 16:30 lo alto del cielo es azul, nunca más verde que azul.
- **La tarde dorada dora lo que mira al sol y deja fría la sombra**, con el cielo de arriba todavía azul. Antes el amarillo iba en la bruma y todo quedaba mostaza.
- **El disco del sol es siempre lo más claro del cielo**, con su corona. A media tarde se confundía con el halo.
- **El sol cruza el cielo.** Sale en el hueco que dejan el volcán y la montaña, a dos quintos del ancho, pasa por encima de la cumbre a mediodía y se mete por la derecha. La luna hace el mismo camino de noche. Con ellos cambian la dirección y el largo de las sombras, el brillo del lago y el lado encendido de las laderas. Nunca pasan por detrás del saldo de la tele.
- **El relevo no se ve.** A las 19:03 y a las 4:42 no hay ni sol ni luna: se apagan las sombras, el halo y el brillo del agua, y ahí el disco y la luz cambian de lado. La luz de relleno se corre aparte y mucho más despacio.
- **De 6:30 a 8:30 la luz es fresca, limpia y dorada** (`temprano`, 7:00 a 7:30). Antes el rosado del amanecer se quedaba hasta las siete y se veía sucio.
- **Con lluvia**, al caer la tarde las nubes dejan pasar algo del color de la hora. Antes, a las 17:30 llovía con luz de mediodía.

## Lo que no se toca
- Lo que pregunta por la hora en cuatro clases (faroles, ventanas, animales, sonido, guiones, los colores de los paneles) cambia cuando cambiaba.
- **La app cambia el color de las letras a las 5:01 y a las 16:30** (`cielo.js: tinta`), y eso no se mueve. A esas dos horas lo alto del cielo queda a medio camino (`claridad` y `oro`), donde se leen la letra clara y la oscura. En el peor momento del día la letra se lee 2.5 a 1; en la tarde de siempre bajaba a 1.4.
- Las fotos y las herramientas piden «dia», «tarde» o «noche» y reciben los colores de antes. Si piden un número, reciben la luz de esa hora (`cuadro({ horas: [15.5] })`, o `--horas 15.5` en `rincones.mjs`).
- La película y «Un día en medio minuto» usan esta misma luz: el sol va por donde va en el valle.

- **El velo que la tele pone detrás del saldo toma el color de ese cielo** (`luz-del-dia.js: velo`, `--tv-cielo`). Era ciruela fijo: a las 16:31 un lado del cielo se ponía morado y el otro seguía azul. Sin 3D sigue siendo el de antes.

## Cada mapa, con lo suyo
- **El reino**: arriba, azul rey y violeta; abajo, rosa viejo. La luz de la mañana es de miel, que es lo que le va a la piedra, y las ventanas y los vitrales se encienden antes que en los otros (`faroles`, desde la tarde dorada). El sol sube antes, para asomar por encima del árbol del arco.
- **El remendado**: turquesa y durazno, como telas teñidas. Al oscurecer, la luz verde del otro mundo llega de la derecha (`relleno`), y ese mundo tapa al sol: nunca se ve pasar por delante.

## Cómo está hecho
- `luz-del-dia.js`: `MAS` son los momentos nuevos, escritos como lo que cambia de uno de `horas.js`; `LLAVES`, a qué hora va cada uno. `luzDeLaHora(h)` mezcla los dos vecinos.
- Los colores de un mapa van en su `aire.js` (`AIRE`, por hora: solo lo que cambia) y el camino del sol y de la luna, en `CAMINO`, en puntos del lienzo de la portada. Los dos salen por su `mundo.js`.
- En `montar.js`, `deAhora()` da la luz del reloj, y la de la franja si alguien pide otra (el Modo ambiental, la incursión). Se recalcula **cada cinco segundos**, con números y sin tocar una forma. Si el reloj brinca más de doce minutos, se pasa de una a otra en 2.4 segundos, como siempre.
- Sale de `cielo.js: hora()`: a la misma hora, todos los aparatos ven lo mismo.

## Lo que se midió
En cinco segundos, lo más que cambia un color es 0.4 tonos de 255, la sombra gira a lo sumo 0.03 grados y el sol avanza 0.014. No hay ni una llamada ni un triángulo más.

`tests/la_luz_de_la_hora.mjs` revisa, en los tres mapas, los momentos de siempre, el tamaño de cada paso, que el sol y la luna no brinquen ni pasen por el saldo, el relevo, que la letra se lea, que no haya estrellas con el sol fuera y que el cielo de la tarde no se ponga verdoso.

**Dos saltos que ya estaban y se quitaron**: el cobre de la luna en un eclipse entraba de golpe, y el lado de la luz brincaba al volver de una luz fija a la del reloj.

## Para llevarla a otro mapa
Lo que un mapa nuevo tiene que dar, y nada más:

1. **`AIRE`**, en su `aire.js`. Cinco colores de cielo, de arriba abajo, para `claridad`, `alba`, `amanecer`, `temprano`, `manana`, `mediodia`, `dia`, `dorada`, `oro`, `naranja`, `tarde`, `azul` y `noche`. Lo que no se escribe sale del valle, así que se puede empezar por `dia` (el de las fotos), `manana`, `dorada`, `oro`, `naranja`, `tarde` y `noche`. Un `AIRE` escrito antes del 29 dic no trae `claridad`, `oro` ni `naranja`: a esas horas saldrían los del valle.
2. **En cada una, si le va**: `luz` (el sol o la luna), `cenit` (lo que baja del cielo), `relleno` (el lado en sombra), `niebla` y `nieblaSol`, `agua` y `aguaBaja`, `nube` y `nubeS`. Y `faroles`, de 0 a 1, si sus luces se encienden a otra hora.
3. **`CAMINO`**, solo si algo suyo tapa el sol o si le pasaría por detrás del saldo.
4. **Lo alto del cielo** (los colores segundo y tercero) de `claridad` y de `oro`, a medio camino entre claro y oscuro, porque ahí cambia el color de las letras. La prueba lo mide.

Cómo se prueba:

```bash
node tests/la_luz_de_la_hora.mjs      # apunta el mapa en su lista: saltos, relevo, saldo y letra
MUNDO=tortuga node valle3d/rincones.mjs salida --lista tomas.json --horas 5,6,7,8,10,12,14,16,17,18,18.6,19,20.6,23,3
```

Se mira con el encuadre de la tele: que se note la hora en laderas, agua, nubes y sombras; que el disco no salga por delante de algo que está más cerca; y que las caras se lean de noche.

## Lo que falta
- Verlo un día entero en la tele de verdad.
