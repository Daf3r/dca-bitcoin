# 941 · Los cinco en la plaza

El dueño lo pidió: «Deberian estar haciendo actividades en la plaza […] ve mas actividades para los hermanos veo muy pocas y ademas hermanos con puppy». Un día corriente pasaban fuera casi nueve horas, pero en la plaza solo dos y media. Primera entrega: cuatro actividades de los cinco juntos y dos ratos con Puppy, en el valle, en la tortuga y en las islas. Faltan el reino, el remendado y las fiestas.

## Qué hacen
| Rato | Qué pasa | El detalle |
|---|---|---|
| `flota`, los barquitos | Llegan con su barquito de sombrero, lo ponen en la fuente y soplan. Al final lo sacan y se lo vuelven a poner | El de Puppy no se mueve y estorba a dos: sopla con todas sus fuerzas y moja a todos |
| `rayuela` | Saltan por turnos sobre la rayuela de tiza; los demás aplauden en fila | Puppy salta con las orejas al aire. El más chico cae afuera, se queda sentado y se ríe |
| `tina`, el baño de Puppy | El guía lo cepilla, el de la camisita le echa agua, el más chico hace pompas y el chiquitín espera con la toalla | Se sacude, y todos se tapan |
| `serenata` | El músico les enseña. Entran uno por uno, bailando: dos pasos a un lado y dos al otro. Luego cada quien tiene su turno al frente, y los demás lo voltean a ver | Puppy da una vuelta entera con los platillos abiertos, se le olvida tocarlos y entra cuando ya todos acabaron |
| `patita`, da la patita | El de la camisita le enseña a Puppy; el guía y el chiquitín juegan con la pelota al lado | Cuando le sale, el más chico lo abraza y ya no lo suelta |
| `arrullo` | A Puppy le gana el sueño: el chiquitín le presta su bufanda y el guía lo carga. Al despertar se la devuelve | El de la camisita calla a los oseznos; el más chico se duerme contra la pierna del guía |

En la tortuga es lo mismo con lo suyo: barquitos de concha con vela de manta, la rayuela de conchas, la tina de concha gigante, instrumentos de playa, la bufanda con flecos de conchitas y la pelota de palma tejida.

En las islas, lo que hay en un barco: lanchitas de tabla con vela de lona, la rayuela hecha de banderas de señales cosidas en una lona, con cabos y ojales de latón, un bote salvavidas de bañera con su farol al lado, un balde de lona, el tambor de barril, maracas que son boyas, un pandero de salvavidas, la marimba de duelas con tubos de latón y dos tapas de ojo de buey de platillos.

## Cuándo
- Tres ratos que eran del prado pasan a la plaza: 9:27, 10:48 y 14:12. Rotan por la fecha y ninguno se repite en el día (`hermanos-3d.js: actosDe`).
- De 15:39 a 16:29, en lugar de un juego largo, los dos ratos con Puppy (`MIMOS`, `CON_EL`). A las 16:30 el pueblo tiene sus funciones (`programa-plaza.js`): salen a las 16:28 y para entonces ya están en el prado. Si después no hay a qué jugar (la posada, casi siempre), esa tarde se queda como estaba.
- Los vecinos se acercan unos minutos antes, esperan tranquilos y aplauden cuando empieza (`plaza-reloj.js: empezo`).
- Solo si la plaza está en lo de siempre (`PLAZA_LIBRE`) y no llueve. El mercado del sábado, el periódico del domingo, una fiesta o una meta mandan igual que antes, y ese rato vuelve a ser del prado.
- El día que el gato amanece en el borde de la fuente no hay barquitos: los taparía.
- En las islas, de lunes a viernes, el rato de las 9:27 sigue siendo del prado: la visita de las mareas los espera en cuanto llegan a la escuela, y de la plaza el pueblo sale tarde (`CON_LECCION`; lo mira `islas/comprobar-ratos.mjs`).
- En la tele, lo de la plaza se puede volver a ver a los cinco minutos y medio, y no a los diez: dura casi media hora y cada quien tiene su turno. Detrás de la fuente no hay buen plano de uno solo, y la cámara esperaba de más en la portada, 39 % del tiempo (`actos.js: OTRO_TURNO`, `director-tele.js: vuelve`; lo mide `cuotas_tele`).

## Dónde está cada cosa
| Qué | Dónde |
|---|---|
| Los sitios de los cinco y de los vecinos, y los caminos para entrar y salir | `plaza-lugares.js` |
| Lo que hacen con el cuerpo y las manos, y qué objeto sigue a qué mano | `en-la-plaza.js` (`ACTOS`, `objetos`) |
| Los objetos del valle, los de la tortuga y los de las islas | `plaza-cosas.js`, `tortuga/plaza-cosas.js` e `islas/plaza-cosas.js` |
| Lo que hacen los vecinos mientras tanto | `plaza-vecinos.js` |
| En qué segundo de la vuelta van | `plaza-reloj.js` |

Va todo en un archivo aparte, `valle-3d-en-la-plaza.js` (44 KB; los de la tortuga y las islas, 48, que es el tope), que se pide solo el día en que salen. Si no llega, los cinco esperan de pie en su sitio; si llega tarde, entran en la actividad que sigue (`montar.js: faltaPlaza`).

Cada rato tiene su cartel en la plaza (`dia-3d.js: MOMENTOS`) y en la cumbre (`arriba-3d.js: ANDAN`). Mientras duran, la rockola calla, como con el cartero, el almuerzo y la siesta: sus bailes usan el mismo suelo. En la «foto del día» no salen (`viaje.js: SIN_FOTO`), porque esa hoja no pide el archivo y se verían de pie.

## De dos en dos, sin partir el grupo
Los cinco van siempre al mismo rato, y ahí se separan a unos pasos: dos o tres con Puppy, los demás en otra cosa a la vista. Partir el grupo de verdad pedía un segundo plan de caminos en `tres-plan.js`, `juntos-plan.js` y todo lo que lee en qué rato están (la tele, los carteles, la cámara, el sonido).

## Las manos
Se miran de cerca, cuadro por cuadro: desde lejos no se nota lo que está mal.
- **Cada postura dice cuánto cierra la patita** (`cierra`, de 0, la palma, a 1, el puño): lo que se agarra va con el puño, lo que se ofrece o se recibe, con la palma. Lo reparte `gestos.js: cierre` y lo mueve `osos.js: dedos` (817).
- **Nadie se tapa la boca para reírse ni para callar**: la patita va bajo la barbilla o de canto, a un lado. El barquito se sujeta de sombrero por detrás de las orejas. La de Puppy sube y baja por fuera (`POR_EL_LADO`), porque su hocico es ancho.
- **Cargar a Puppy pide brazos más largos** de lo que el motor deja (1.3 veces): esa postura lleva `estira: 1.75`. Lo que se alarga queda detrás de Puppy; asoman las dos manos. Los chicos, en la orilla de la fuente, 1.45, para pasar por encima del borde y no a través. `movimiento.mjs` lo apunta, y es a propósito.
- **El guía talla con la mano de atrás**, la del otro lado de la cámara: con la de adelante, el antebrazo le tapaba la boca.
- **La toalla es tela**: sube recogida, pasa por encima de la cabeza y cae alrededor, con seis pliegues, pegada al cuello y una orilla montada sobre la otra. Resbala por fuera de la cabeza, el hocico y las orejas (`porFuera`, `CABEZA`), cada uno medido en su hueso, porque las orejas se mecen solas.

## El baile
Va al compás de la canción (`en-la-plaza.js: GOLPE`, 1.12 s). `pisada` mueve a cada quien solo mientras está en el aire, así que los pies no resbalan, y nunca más de 42 cm: nadie llega al sitio del otro. `LUCEN` dice de quién es el turno. El más chico no se despega de su marimba: se corre a lo largo de ella. Lo que mueve y voltea el cuerpo va en `cambia` y no en los pasos, que lo harían mirar hacia donde camina.

## Lo que mordió
- **Los caminos de siempre cruzan la plaza por en medio**, justo donde ahora están parados. `los_cinco_juntos` encontró treinta cambios de rato en que alguien le pasaba por encima a otro. Cada actividad trae ahora sus pasos por dos lados, el de la panadería y el del arranque (`plaza-lugares.js: lados`), y toman el más corto. Salieron de buscar el camino libre más corto con todos en su sitio, los vecinos y las cosas de los dos mapas.
- **Al arranque se llega por un cruce nuevo** (`ronda` y `salida`), suelto de los demás: del prado a la plaza ya no dan la vuelta por detrás de las casas, y los caminos de los otros mapas no cambian.
- **Quién sale primero.** Se prueban los seis órdenes y se queda el que deja más aire (`tres-plan.js: enSuOrden`). Los tres no saben dónde están Puppy y el más chico: si les quedan en el camino, esos dos se quitan antes (`antes`), o uno de los tres espera (`tarda`).
- **Quien ya está en la plaza no pasa por los cruces**: al levantarse de la siesta (`desde`) y al ir con el cartero (`hacia`), cada quien va derecho.
- **La bufanda no es una pieza fija.** Es una tira que se dobla cuadro a cuadro entre las dos patitas (`plaza-cosas.js: enlaza`); con una malla rígida flotaba como un aro. En Navidad el chiquitín ya trae una puesta, y se le veían dos: ahora presta esa, la verde, y la de la ropa se guarda mientras tanto (`arrullo`: `suya`, `deja`). Lo cuida `los_cinco_juntos`.
- **Las narices se tocaban al secarlo.** El chiquitín y Puppy mueven la cabeza cada uno a su ritmo, y en un cuadro quedaban a 7 mm. Se midió punto por punto en toda la vuelta: ahora, 4.6 cm en el peor momento.
- **Un archivo con copia de otro, otra vez**: el de la plaza llevaba dentro cómo camina un oso (`pasos`). Ahora cada actividad dice dónde está cada quien (`sitio`) y los pasos los pone `juegos.js: sumaPlaza`. Son 1.3 KB menos en cada mapa.
- **En brazos no hay sombra propia**: `enBrazos` se la quita a Puppy (`compania.js`).
- **Del 1 de diciembre al 6 de enero el portal ocupa la derecha de la plaza**: los oseznos miran desde el otro lado, delante de la fuente (`CON_EL_PORTAL`).
- **El pueblo cambiaba de sitio justo cuando ellos se iban**, y se cruzaban todos en medio: hasta 1.6 m metidos uno en otro. Ahora no se mueve hasta que empieza lo que sigue (`hermanos-3d.js: hastaQueSalen`). Con el cartero, ellos llegan primero al buzón y él va detrás, dándoles la vuelta (`tres-plaza.js: reparten`, `rodean`).
- **Los que miran también estorban al llegar y al irse.** Al levantarse de la siesta pasaban por encima de la abuela, y el más chico, por encima del perro de la banca. Se movieron tres vecinos y once caminos. Ojo con la siesta: dormido, el chiquitín se recuesta 1.4 m detrás de su sitio (−37.95, 102.1), y eso solo se ve en `los_tres_hermanos`, no en el cálculo.
- **El archivo aparte llevaba su propia copia de los juegos**, sin estas actividades, y fallaba en la app compilada; en las herramientas, que van en una sola pieza, no se veía. Lo que hace falta de ahí lo presta `los-juegos.js` (`JUNTOS.enJuego`). Lo cuida `plaza_de_los_cinco`, que abre la app de verdad.
- **Nadie le tapa la cara a otro, tampoco los que miran**: el cartero se paraba delante del músico. Los dos se corren (`A_LA_IZQUIERDA`, `JUNTO_A_LA_FUENTE`).
- **La bufanda pasa por encima de las cabezas, no a través.** La vuelta era más angosta que las orejas: se metía hasta 11 unidades en la mejilla del chiquitín y 9 en la cara de Puppy, aunque en una tira cada segundo no se notaba. Ahora la abre casi entera (en las puntas apenas le cuelga), sube por detrás, pasa por arriba, viaja y baja por detrás de la cabeza de Puppy (`VIAJE_B`, un renglón cada 0.08 del recorrido). Los brazos del chiquitín alcanzan 33 unidades y no llegan más arriba de la cabeza: lo que sube es la tela. Para que quepa parejo de los dos lados, se para justo enfrente de Puppy. Se midió cada punto de la tira contra las dos cabezas: lo más hondo es 3, lo que ya se hunde el tejido cuando la lleva puesta.
- **Las tiras de una sola cámara no enseñan las caras tapadas.** `caras-tres.mjs`, que mira a los cinco y a los vecinos desde la portada y la plaza, en el monitor y en el teléfono, encontró ocho. En la fuente, el de la camisita tapaba al más chico casi todo el rato: cambiaron de sitio, porque detrás del más chico solo cabe uno más alto. La panadera y la abuela se corren uno o dos pasos y miran; en la serenata, el músico también. Queda uno a medias: en los barquitos del valle, desde la portada, el agua de la fuente le cruza la cara al de la camisita un tercio del rato. En la rayuela, quien salta pasa un momento por delante, y es el juego. En el arrullo casi todos cambiaron de sitio, y el chiquitín va y vuelve con la bufanda en vez de quedarse delante; desde la portada del teléfono, el más chico se duerme detrás de Puppy. En el baño la medida también cuenta las pompas del más chico, que son transparentes: la cara se le ve.
- **El músico que se corre y el chiquitín que todavía duerme**: su sitio de la serenata quedaba 33 cm dentro de la banca de la siesta. Otra vez, eso solo lo ve `los_tres_hermanos`.
- **Mover los dedos salía carísimo.** Lejos, la forma ligera no tiene dedos que mover y se volvía a probar en cada cuadro; cerca, cada uno de los 24 cierres armaba su mano. `cuentas_del_valle` lo cazó: 23 millones de puntos armados en un minuto, con un tope de 8. Ahora se arma una mano por cada sexto de cierre, entre dos se mezcla, y lo armado se recuerda por forma: 7.9 millones.
- **Una meta cruzada con ellos en la plaza**: la rueda de la fiesta les pasaba por encima. Ahora cada vecino la celebra en su sitio, como en el almuerzo (`tres-plaza.js: meta`; en la tortuga, `fiestas-arrecife.js`).

## Qué se revisó
- `los_cinco_juntos` en los cinco mapas: 75 días de 2027. Ahora también cuenta y revisa lo de la plaza: que nadie se tope con nadie, que lleguen los cinco y que no estén parados más de 25 minutos. Se miden también los viajes cortos, que duran de 8 a 20 segundos y se le escapaban. Los abrazos (`ABRAZOS`) son los únicos que se tocan.
- Los vecinos, contra cada llegada y cada salida: `los_cinco_juntos` lo calcula para todo el año con cada quien en su puesto, y `los_tres_hermanos` lo mira en el valle de verdad desde los cinco minutos de antes, que es cuando el pueblo se corre.
- `movimiento.mjs --fino`, los seis ratos en los dos mapas, llegando del prado, de la escuela y de la siesta.
- Tiras de principio a fin, de las llegadas, de las salidas y del relevo de las 16:30, y fotos de diciembre con el portal: entre 268 y 281 llamadas y 2.9 M de triángulos (los topes son 320 y 3.6 M).
- Las manos de las seis, de cerca, en los tres mapas: dos o tres momentos de cada una.
- `plaza_de_los_cinco`, nueva: la app compilada, en los tres mapas; el Viernes Santo y en el reino no se pide.
- Lo que tarda un cuadro contra main (con el 920 ya dentro), pintando por software: la tortuga, −4 % a las 11:00 y +1 % a las 14:27; el valle, +5 % a las 11:00 y +4 % a las 16:16. El procesador solo, igual: 11.4 ms contra 12.1, con más diferencia entre una vuelta y otra que entre las dos ramas. Con las manos ya corregidas: el valle, +3 % y +2 % (11:00 y 16:16); la tortuga, +3 % y −2 %.
- `cuentas_del_valle` (920) mira ahora también la tina y el arrullo: con el motor que no repite cuentas, nada de la plaza se queda congelado.
- El perro, que sigue al cartero y el 5 y el 6 de enero se sienta en otro lado (817): en cuatro días de enero, los cinco nunca le pasan a menos de 2.6 m.
- `la_rockola` y la toma «La canción de la plaza» (`tomas_tele`) se prueban ahora a las 8:30: a las 10 la plaza ya es de ellos.
- `plaza_viva`, `calle_panaderia`, `dia_de_los_cinco`, `otras_rondas` y las demás que tocan la plaza.

- Las caras, con `MUNDO=… node valle3d/caras-tres.mjs --dia 2027-01-25 --hora 9:33 --hasta 9:35:30 --cada 4 --tope 0.33`, y así las otras cinco (las horas, en «Cuándo»).

## El peso de los juegos
Con el prestamista de las actividades, `valle-3d-los-juegos-tortuga.js` pasaba de su tope de 54 KB. Bajó a 53.9 sin quitar nada: las cuentas (`sin`, `max`…) se toman una sola vez, de `juegos-base.js`, y no en cada módulo, y `brinquitos`, que hacía lo mismo que `bota`, se fue.

## Lo que falta
El resto de las actividades (frescos, amasar, el globo, el trompo, el mandado), el reino, el remendado y las fiestas en que ayudan. También las mañanas de visita, como el 21 de enero: con la plaza ocupada pasan dos horas y media sentados arriba, igual que antes de esto.
