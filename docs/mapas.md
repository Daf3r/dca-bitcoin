# Los mapas: lo que lleva cada uno

La guía para todos los mapas, los de hoy y los que vengan. Dice qué tiene que traer un mapa para estar completo, con qué cuidado se hace, cómo se revisa y en qué va cada uno. **Se lee antes de empezar un mapa o de tocar uno, y se pone al día en el mismo cambio.** Cómo se cambia de mapa por dentro está en el [650](campamentos/650-los-mundos-del-valle.md) y el [660](campamentos/660-lo-que-comparten-los-mapas.md).

## Las reglas del dueño, para todos
Son decisiones tomadas. No se vuelven a preguntar.

1. **Cada mapa es un mundo completo y digno de su paisaje**: su montaña, su pueblo, su gente, sus paradas y sus fiestas. Cambiarle el color a lo del valle no cuenta.
2. **Nada liso**: «todo debe llevar una buena textura y verse más pro, sin cosas lisas como tal». Cada pieza lleva la textura de lo que es, a la fuerza media (869). Textura no es ruido encima: también cuentan la forma, los bordes y las juntas.
3. **La piel de los osos sí va lisa**, con su luz, y la ropa es de tela (870).
4. **La luz sigue la hora**, con los colores propios de cada mapa (872).
5. **Hasta tres vueltas**: «se iteran 1-2 o incluso 3 veces hasta que quede de la mejor forma». Foto de cerca y en su escena, crítica dura, corrección. Se entrega la última, con lo que cambió en cada una. Si a la tercera no convence, se dice.
6. **Todo se mira en imagen y en movimiento**: nadie encima de nadie, nada flota ni se hunde, las manos hacen lo que hace el oso y todo se mueve parejo. La lista completa, en [LEEME](../valle3d/LEEME.md), «Revisión de un modelo».
7. **Los cuatro hermanos y Puppy viven en todos los mapas**, los de hoy y los que vengan, y son los mismos. Los demás vecinos son propios: diez por mapa.
8. **El valle de siempre se queda para siempre.** Cada aparato escoge su mapa (656).
9. **Nada entra a `main` sin que el dueño lo haya visto en imágenes y diga que sí.** El CI en verde no basta.
10. **Se ve bien en la computadora y en el teléfono.** La vista que más se usa es el modo TV en un monitor de 1920 × 1080, abierto casi todo el día: ahí se mira primero.

## Lo que trae un mapa
Sirve de lista para darlo por terminado. Lo que no exista en un mapa, se escribe con su porqué.

| Parte | Qué se pide |
|---|---|
| **La montaña** | Una figura que se reconozca de lejos y se entienda por los ocho lados. Se sube de verdad: un camino de una sola pieza, creíble, de la plaza a la bandera |
| **Los campamentos** | 100 mil, el millón, los 10 millones y los que sigan: cada uno, un lugar de ese mundo, que se abre cuando llega «Tú» |
| **Las paradas** | Las de la orilla, ambientadas en ese mapa |
| **La cumbre** | Lugar para los cuatro hermanos y Puppy, con las cinco caras a la vista también con lluvia, en la portada y en la maqueta |
| **«Tú»** | Su traje para ese mapa (691) |
| **El pueblo** | Plaza, casas, iglesia, escuela, quiosco, rockola y árbol grande, hechos de lo que hay en ese mundo |
| **La gente** | Diez vecinos propios, con su oficio, dos gestos y su día entero; y qué hacen de noche |
| **Los hermanos y Puppy** | Un rato que solo pasa ahí, y la ropa y la cocina de Puppy chef |
| **El agua** | Arroyo, laguna, lago o mar: con corriente, orilla y reflejo, y que de lejos se lea como agua |
| **Lo que crece y los animales** | Árboles y suelo propios; animales que van a algún lado, no en círculos |
| **El tren** | El suyo, con otra forma y no solo otro color: maquinista, pasajeros, ruedas que giran y humo que se deshace |
| **El teleférico y el faro** | Los suyos, y de noche la gente no se queda atascada en la cabina |
| **Lo que queda lejos** | La montaña que ya se subió, la que sigue, y el horizonte sin cortes por los doce lados |
| **La cueva, la playa y la otra orilla** | Cada una con su propia mirada |
| **Las fiestas** | Navidad, Año Nuevo, Reyes, Semana Santa, agosto y septiembre, con adornos de ese mundo; y la fiesta del hito |
| **El tiempo** | Lluvia, tormenta, noche sin luz, luna llena, eclipse y las dos estaciones |
| **La luz** | Sus colores para las diez luces del día, de la madrugada a la noche |
| **El modo TV** ([qué pide, pieza por pieza](campamentos/805-la-parrilla-de-la-tele.md#el-modo-tv-en-un-mapa-nuevo)) | El encuadre con el saldo despejado, el letrero, los paseos, «Un rato con…», el recuerdo donde el saldo vuelve atrás y las tomas del día. Ningún lugar vuelve antes de unos diez minutos |
| **El Modo ambiental** | Sus vistas y el sonido de cada lugar |
| **La interfaz** | Su foto y su nombre en Apariencia, sus fotos de la app, su letrero y su foto fija para cuando no hay 3D |

## Cómo se hace uno nuevo
1. **El boceto**: la montaña, en dos o tres versiones, y el dueño escoge. Después el pueblo, la gente y las fiestas, también en imagen. Sin tocar la app.
2. **En pie dentro de la app**, con `obra: true` en `app/static/mapa.js: MAPAS`: solo se ve con `/?mundo=<nombre>`. Lo suyo va en `valle3d/fuente/<nombre>/`; lo que sirva a dos mapas pasa a `fuente/`.
3. **Se viste por partes**, con una entrega por parte: el paisaje; la gente y su día; la tele, los paseos y las vistas; las fiestas, el tiempo, los sonidos y las fotos.
4. **Un barrido antes de cerrar**: qué sigue liso, qué se repite del valle y qué se mueve raro. Con foto de cada cosa, no de memoria. Para lo liso, `node valle3d/lisos.mjs <carpeta de fotos>`: pinta en rojo lo que no tiene grano. El cielo, las nubes y la piel de los osos salen siempre en rojo.
5. **Se enciende** cuando el dueño lo aprueba completo: se quita `obra`, y entra su foto y su novedad.

Un mapa no pide archivos de otro. Lo que ya sirve a todos:

| Qué | Dónde |
|---|---|
| Piedra, pizarra, camino, agua que cae y piel de la roca | [660](campamentos/660-lo-que-comparten-los-mapas.md) |
| Las texturas, y las propias de cada mapa en `texturas-mundo.js` | 869 |
| La luz por hora | 872 |
| Los gestos que un mapa pone en los ratos de los hermanos, y cómo los retira al apagarse | 812 |
| Lo que se baja después de abrir | [665](campamentos/665-los-diez-llegan-despues.md), 871 |

## Los topes
No suben. Si algo no cabe, se quita, se aligera o se pide después de abrir.

| | Tope |
|---|---|
| Llamadas de dibujo en un cuadro | 320 (`tests/un_dibujo.mjs`) |
| Triángulos de la portada | 3.6 millones |
| Lo que un mapa nuevo baja de más sobre el valle | 120 KB; el reino, 168 (`tests/la_malla.mjs`) |
| Lo que tarda un cuadro | un 10 % más que antes del cambio |
| Con el valle abierto todo el día | la memoria no crece de un día al otro |

## Cómo se revisa
Todas las herramientas de `valle3d/` dibujan el mapa que diga `MUNDO`; sin él, el valle.

- **El paisaje**: la portada, la tele y el teléfono, de día, al atardecer y de noche; de cerca, y por los ocho lados.
- **La luz**: una tira de 5:00 a 23:00, hora por hora, y otra del atardecer cada cinco minutos. El saldo se lee en todas.
- **La gente**: `movimiento.mjs --fino`, `caras.mjs`, `vueltas.mjs` y una tira de cuadros de cada gesto.
- **Lo que se mueve**: el tren, el agua, los animales y la cámara, en tira fina. Nada titila al girar.
- **Lo raro**: Nochebuena con lluvia, que es lo que más pesa; una noche sin luz; las fechas con mucha gente.

## En qué va cada uno
Al 30 de diciembre de 2026. «En rama» es hecho o a medias, sin entrar a `main`.

| | El valle | El reino | El remendado | La tortuga |
|---|---|---|---|---|
| Montaña, campamentos y pueblo | Sí | Sí [651 a 653] | Sí [661, 662, 667] | En rama [830] |
| Diez vecinos propios | Los de siempre | Sí [720] | Sí [665, 666] | En rama [831] |
| Los hermanos y Puppy | Sí | Sí [680] | Sí [686] | En rama [832, 833] |
| Fiestas | Sí | Sí [654] | Sí [669] | En rama, con sus diez vecinos [847 a 849] |
| Textura media | En rama [869] | En rama [869] | En rama [869] | En rama [835, 844] |
| Osos con luz y ropa de tela | En rama [870] | En rama [870] | En rama [870] | En rama, con telas propias [844, 870] |
| La luz sigue la hora | En rama [872] | En rama, con sus colores [872] | En rama, con sus colores [872] | En rama, con sus colores [840, 854] |
| El paisaje «bien pro» | En rama [873] | En rama [874] | En rama [875] | En rama [840, 842, 844] |
| Animales propios del lugar | Los de siempre | Los suyos | Los suyos | En rama: Fluffy, los delfines, las cuatro que anidan, las noches de luna, la garza, el pelícano y el punche [841, 844 a 846, 851] |
| Sonidos propios | Los de siempre | Los de siempre | Los de siempre | En rama [850] |
| Tren propio | En rama [876] | En rama [876] | En rama [876] | El de siempre, vestido de mar [830]. Falta proponer el suyo |
| Barrido de lo liso | En rama [878] | En rama [878] | En rama [878] | Corregido, en rama [844] |
| Las fotos de la app, con el mapa pulido | En rama [879] | En rama [879] | En rama [879] | En rama [852, 854] |
| El saldo vuelve atrás | En rama [809] | En rama [809] | En rama [809] | Hecho; entra cuando esté en `main` lo de los otros tres |
| Se escoge en Apariencia, con su foto fija y sus fotos de la app | Sí | Sí [656] | Sí [692] | En rama [852, 854]; se enciende cuando el dueño diga que sí |
| El cuaderno de campo, para mirar | En rama [853] | En rama [853] | En rama [853] | En rama, con sus tortugas [853] |
| Las veinte tomas nuevas de la tele | Aprobadas, por montar | Aprobadas, por montar | Aprobadas, por montar | Falta |

**En boceto, sin construir**: la ola que se heló, el volcán y su pueblo cafetalero, la ceiba, las islas del cielo y los pinares. No se empiezan en la app hasta que el dueño diga; cuando se retomen, pasan por esta misma lista.
