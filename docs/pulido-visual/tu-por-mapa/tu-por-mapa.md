# Un «Tú» propio para cada mapa

Ficha para ponerlos en la app (26 dic 2026). Terminada: modelos, movimiento, recuerdos, lluvia, orilla, el saludo de los hermanos y la app con sus textos. El dueño aprobó los seis en la primera.

Lo pidió así: «pensaba mejorar el oso escalador, siempre es el mismo en todos los mapas». Valle, reino y mundo remendado quedan listos. Islas, volcán y ceiba esperan en modelo hasta que exista su mapa.

**Decidido, no se vuelve a preguntar**
- En el mundo remendado lleva **boina de retazos**.
- **Manda el traje del mapa.** Cada parada deja un recuerdo prendido en la mochila, en lugar de cambiarle la ropa.

**Lo que no cambia**: la cara, la talla, el pelo blanco, la mochila naranja, la peana y la cinta naranja en lo que lleva en la mano. Un solo sombrero, siempre.

## Cómo se ponen

```bash
node docs/pulido-visual/montana-siguiente/guardianes/pon.mjs .   # si también van los guardianes, primero ellos
node docs/pulido-visual/tu-por-mapa/pon.mjs .                    # si algo no está como espera, no toca nada
node valle3d/compilar.mjs --app
```

Se probaron los dos juntos el 26 dic sobre `6033d2ab`, el `main` con los tres hermanos en el valle y el reino. Entran sin conflictos y la app compila.

| Archivo nuevo en `valle3d/fuente/` | Qué es |
|---|---|
| `tu-valle.js`, `tu-reino.js`, `tu-remiendo.js` | el traje de cada mapa, sus gestos y su luz |
| `tu-comun.js` | lo que comparten: mochila, vara, capote, telas |
| `tu-motor.js` | cómo mueve la vara: el paso, la compra, el saludo |
| `tu-recuerdos.js` | los recuerdos de la mochila |
| `tu-mapa.js` (uno por mapa; lo escribe `pon.mjs`) | quién es «Tú» aquí. Cada mapa baja solo el suyo |

Lo que cambia en los demás, con su porqué dentro de `pon.mjs`:
- `osos.js`, `gestos.js`, `vida.js`: un oso puede llevar piezas con hueso propio, y «Tú» se viste de su mapa.
- `montar.js`: se voltea en medio segundo (hoy tarda dos décimas y se ve como un tirón), y le avisa si llueve y quién anda cerca.
- `orilla.js`, `companero.js`: lo mismo junto al lago, y el búho se posa en la vara nueva.
- `remiendo/gestos-mundo.js`, `remiendo/detenido.js`: primero termina el gesto de la compra y luego hace lo del lugar. Si no, uno corta al otro.
- En la app, `orilla.js` (`claveRecuerdos`), `paisaje-3d.js` y `orilla-datos.js`: mandan los recuerdos donde antes mandaban la ropa de la última parada.

## Quiénes son

![Los seis, por seis lados](img/seis-lados.webp)

| Mapa | Quién es | En la cabeza | En la mano | Sobre la mochila | De noche alumbra |
|---|---|---|---|---|---|
| Valle | Montañista: chaqueta roja, arnés y la cuerda al pecho | Casco amarillo | Piolet | La manta enrollada | La linterna del casco |
| Reino | Aprendiz de mago: túnica y capa corta | Sombrero de punta doblada | Bastón enroscado | Pergaminos y manta | El libro que flota a su lado |
| Remendado | Aventurero: chaqueta de retazos, un parche por mundo cruzado | Boina de retazos | Aguja larga, con el hilo del camino | Un carrete de hilo | El hilo |

## Cómo se mueve

| | En tiras | En su mapa, de día y de noche |
|---|---|---|
| Valle | [mov-valle](img/mov-valle.webp) | [vivo-valle](img/vivo-valle.webp) |
| Reino | [mov-reino](img/mov-reino.webp) | [vivo-reino](img/vivo-reino.webp) |
| Remendado | [mov-remiendo](img/mov-remiendo.webp) | [vivo-remiendo](img/vivo-remiendo.webp) |

- **El paso**: se echa a la cuesta, planta la vara con el pie contrario y se apoya en ella. La punta no resbala.
- **Al entrar una compra** (4.4 segundos, al llegar): en el valle alza el piolet y brinca; en el reino el libro se abre sobre su patita y suelta chispas; en el remendado da dos puntadas y el hilo corre.
- **El libro del reino**: parado, flota por fuera de la oreja. Al andar se cierra y va detrás de la mochila, a la altura de la patita; al llegar vuelve a su sitio dando la vuelta por fuera, sin cruzarle la cara. Con el capote puesto se aparta un poco más, para no meterse en la tela.
- **En reposo**: saluda; en el valle se acomoda la correa del casco, en el remendado la bufanda, y en el reino baja el libro, lee y pasa la hoja.
- Todo sale del reloj y de lo andado: a la misma hora se ve igual en todos los aparatos.

## Los recuerdos de la mochila

![Con uno, con seis y llena](img/recuerdos.webp)

- Cada clase de lugar tiene su sitio fijo: descanso, oficio y viaje bajo la tapa; animales, cruce y naturaleza en la bolsa. Así siempre van ordenados.
- **Al completar una región**, sus seis se juntan en una cuenta de su color, en el cordón de la tapa, y los sitios quedan libres. **Una etapa** deja una cuenta de oro.
- **Nunca hay más de seis recuerdos y 18 cuentas**, por mucho que se camine. Si hay más, quedan las últimas.
- Tienen dibujo propio los seis del lago y los seis de la costura. Los de otras regiones llevan la figura de su clase, del color de la región.
- Las paradas de antes del paseo no dejan recuerdo.
- Van cosidos en la misma malla: no cuestan un dibujo más.

## La boina

![Por seis lados y a su tamaño](img/boina.webp)

Siete gajos de otro color, cosidos con el hilo del camino. Pesa unos 3,000 triángulos menos que el dedal.

## Un solo sombrero

![Con lluvia y en Navidad](img/sombreros.webp)

| Cuándo | Qué lleva |
|---|---|
| Siempre | el sombrero de su mapa y ningún otro |
| Llueve | encima, el capote de su mapa, **sin capucha**: cubre la mochila y deja libres los brazos. Amarillo en el valle, verde azulado en el reino, mostaza con retazos en el remendado ([en su mapa](img/lluvia.webp)) |
| Navidad | la bufanda de siempre. Ningún gorro. En el remendado, ese día sin pañuelo, porque el nudo asomaba |
| Fiestas | nada en la cabeza: el gorrito es de los otros osos |

El capote y la bufanda no coinciden: la lluvia solo cae de mayo a octubre (`cielo.js: epoca`).

## El capote se pone y se quita

![Cae y se recoge, en los tres mapas](img/capote.webp)

Cae desde los hombros en medio segundo cuando empieza a llover, y se recoge por donde vino al escampar. Si al abrir la app ya llueve, o con el movimiento reducido, está puesto desde el principio. Los recuerdos se quitan cuando la tela ya los tapó y vuelven antes de que se levante.

## El saludo de las 7:30

![Los tres hermanos con «Tú», en el valle y en el reino](img/saludo.webp)

Los hermanos no se movieron: se aparta lo que lleva «Tú». Con alguien a menos de 11 m:
- **El libro** sube por encima del sombrero, y ahí se queda hasta que se van.
- **La vara**, si el hermano le queda de ese lado, gira en la patita: el pico y la vuelta de arriba miran al frente. Al celebrar una compra, la levanta más pegada al cuerpo.

| Lo más cerca que pasan, en metros | Antes de moverlo | Ahora |
|---|---|---|
| Piolet y el de la camisita, en el valle | 0.03 | 0.26 |
| Vara y el de la camisita, en el reino | 0.01 | 0.81 |
| Libro y el de la camisita, en el reino | 0.07 | 3.5 |

Con una compra a esa misma hora, lo más cerca que pasa el piolet es 0.16.

Dos sitios donde quedan cerca sin tocarse:
- En el reino, junto a la cascada (al 44 % del camino), el ala del sombrero queda a unos 0.2 m del guía, que se para detrás. Con el sombrero de hoy son 1.17.
- En el valle, si entra una compra a las 7:30 en punto con «Tú» cerca del 28 %, la patita de la vara y el hermano que llega pasan a unos 0.03 m por un instante; hoy son 0.87. En los cuadros se ve aire entre los dos.

## Junto al lago

[Valle y reino](img/orilla-valle-reino.webp) · [remendado](img/orilla-remiendo.webp). En el mundo remendado guarda la aguja y las ocho paradas siguen funcionando: se recuesta en el alfiletero, ayuda en el telar, carga al gatito, jala el cierre. La mochila y sus recuerdos van puestos.

## Los tres compañeros

[En los tres mapas](img/companeros.webp). El gato va en su alforja, el búho se posa en la punta de la vara y el perro se sienta a su lado.

## En la app, con sus textos

Saldos de ejemplo: 28,000, 154,000 y 560,000. A 1920 × 1080 y a 390 × 844: [valle](img/app-valle.webp) · [reino](img/app-reino.webp) · [remendado, con sus guardianes](img/app-remiendo.webp). Los trajes [de cerca](img/de-cerca.webp).

Sin textos: [los tres en el teléfono](img/telefono.webp) y, a 1920, valle [de día](img/valle-pc-dia.webp) y [de noche](img/valle-pc-noche.webp), reino [de día](img/reino-pc-dia.webp) y [de noche](img/reino-pc-noche.webp), remendado [de día](img/remiendo-pc-dia.webp) y [de noche](img/remiendo-pc-noche.webp).

## Medido

Triángulos con su contorno, al detalle que usa la app. El «Tú» de hoy tiene 40,488; el tope del encargo es 52,634.

| Mapa | Vacía | Con seis | Llena | El capote, aparte | Lo que suma a la descarga (comprimido) |
|---|---|---|---|---|---|
| Valle | 48,996 | 50,472 | 52,140 | 2,760 | 9.3 KB |
| Reino | 48,572 | 50,048 | 51,716 | 2,820 | 10.6 KB |
| Remendado | 49,668 | 51,806 | 52,296 | 2,964 | 10.4 KB |

El capote solo se arma si llueve, y tapa la mochila: mientras llueve, los recuerdos ni se dibujan. Así, con capote, son 51,756, 51,392 y 52,632: dentro del tope. La excepción es junto al lago, donde los recuerdos se quedan puestos: con lluvia y la mochila llena llega a 55,260 en el remendado. Aceptado: esa escena es más ligera que la portada.

Al terminar de caer, y al empezar a recogerse, el traje se rehace una vez (unas 25 milésimas de segundo). Es un dibujo más mientras llueve; de noche, el halo de su luz es otro.

| Medida fina, los tres mapas | Hoy | Nuevo |
|---|---|---|
| La patita se despega de la vara | 12 y 40° | 0 y menos de 0.8° |
| La punta resbala al apoyarse (mediana) | 44.7 por segundo | 0 |
| La vara entra en el cuerpo o la cabeza | — | 0.8 como mucho, al alzar el piolet |
| La patita izquierda entra en la ropa | 6.7 | 4.6 |
| La patita entra en la cabeza | 5.9 | 0 al saludar; 2.4 en la compra |

(En centésimas de su altura. Entre 1 y 5 es el pelo tocando la tela: no se ve.)

Pasan con los trajes puestos, sobre `6033d2ab`: `los_tres_hermanos` en el valle y en el reino (34 comprobaciones cada una), `la_subida` en el reino y, con los guardianes, en el remendado, y `trajes_del_valle`. En la vuelta anterior, sobre `c0655639`: `test_api` (2,346 comprobaciones) y la parte del valle de `subida_3d`. En `movimiento.mjs --fino orilla` no hay ningún aviso de «Tú» que no salga ya hoy.

## Qué no hay que romper

- **Una sola pieza por vara, y siempre en el mismo orden** en todas las variantes de un mapa: el hueso se cuenta por orden.
- **La patita sigue a la vara, no al revés** (`conVara`). Un gesto nuevo dice dónde está la vara.
- **Primero la compra, después lo del lugar.**
- **El libro del reino tiene tres sitios**: parado, por fuera de la oreja (`LIBRO`; más cerca, en el teléfono se pierde contra la mochila); andando, detrás de la mochila (`ATRAS`); con los hermanos, encima del sombrero (`ARRIBA`), porque en el reino pasan justo por detrás.
- **Quien viste a un oso lo hace con su `this`** (`suya(m)` en `osos.js`): sin él, los guías fallan al armarse y sale el dibujo en lugar del 3D.
- **Los recuerdos van en el nombre del traje**, sin comas ni guiones dentro.
- **El capote no lleva capucha**: con capucha serían dos sombreros.

## Lo que le toca al lote

1. **`equipo.js`, las perchas con las siete ropas**: ya no cambian nada en 3D. Pasan a enseñar los recuerdos, o se quitan. En el dibujo de respaldo todo sigue igual.
2. **Las fotos donde sale «Tú»** (`foto-visita-*`, `foto-cerro-tu-*` y las demás donde aparezca) hay que volver a tomarlas. En las de visita del reino, mira dónde queda el libro: esas tomas ponen a los osos a mano, y ahí no sube solo.
3. **El rótulo de la cima en el mundo remendado**: entre 500k y 1M, a 1920, la boina roza el «1M». Con unos 8 px más a la izquierda basta.
4. Una entrada en `CAMBIOS`, y `verificar_todo.mjs` completo con Lighthouse.

## Islas, volcán y ceiba

![Con su luz de noche](img/sin-mapa.webp)

| Mapa | Quién es | En la cabeza | En la mano | Sobre la mochila | De noche alumbra | Triángulos |
|---|---|---|---|---|---|---|
| Islas | Viajero del aire: chaqueta cruzada y bufanda al viento | Gafas en la frente | Caña con rehilete, que gira con el viento | El planeador plegado | El eje del rehilete, con luz de mar | 51,292 |
| Volcán | Abrigo de lona, pañuelo grande, botas gruesas y tecomate | Sombrero de fieltro | Vara de gancho | Una cobija | El farol que cuelga de la vara | 42,876 |
| Ceiba | Arnés de cintas y mosquetones | Cinta tejida con una flor | Hoja gigante de sombrilla, inclinada hacia adelante | La cuerda enrollada | Dos cocuyos posados en la hoja | 51,180 |

Cuando exista su mapa:
- Con la mochila llena, islas y ceiba pasarían el tope por unos 1,700 triángulos: hay que bajarles algo.
- Les falta el capote de islas y volcán. **La ceiba no lleva**: la hoja es el paraguas.
- Falta revisarlos andando; las piezas que se mueven solas ya tienen su hueso.
- Se prueban hoy mismo en el valle con `pon.mjs <copia> --solo=islas` (o `volcan`, `ceiba`).

## Sin comprobar

Una tarjeta gráfica real, un iPhone y la tele: aquí todo se pinta por software. Tampoco Lighthouse ni `verificar_todo.mjs` completo, que van con el lote.

## Cómo se prueba

```bash
node pon.mjs <copia del repositorio>                      # cada mapa, con el suyo
node pon.mjs <copia> --todos                              # los seis en el valle, para la hoja de seis lados
MUNDO=reino node mira.mjs <copia> tomas.json <salida> reino-pc-noche   # en su mapa
MUNDO=reino node tira.mjs <copia> <lista.json> <salida>                # tiras de cuadros
MUNDO=reino node choques.mjs <copia> tu                                # la medida fina
```
