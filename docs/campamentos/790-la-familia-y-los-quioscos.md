# 790 · La familia a la vista y las tres plazas

Esta segunda revisión continúa [las decisiones de la villa](787-decisiones-de-la-villa.md). Las comparaciones parten de `6005f17d` del [PR 294](https://github.com/Daf3r/dca-bitcoin/pull/294), con el mismo libro de ensayo y el mismo reloj en ambos lados.

## Qué mirar a las 11:47

El 28 de diciembre, con la cámara de los hermanos, sigue el buzón desde que se acerca el cartero. El de la camisita toca la campana. El guía sostiene el paquete y el chiquitín se asoma. Cuando Puppy estornuda, el más chico se vuelve, levanta la pata y recibe un saludo. Los dos asienten y vuelven al correo. Con movimiento reducido conservan su sitio sin hacer la pantomima.

| Valle antes | Valle ahora |
|---|---|
| ![El grupo de cartas visto desde la plaza antes de apartarlo de la ceiba](790/valle-antes.webp) | ![El cartero, el buzón y los cinco a la derecha del tronco](790/valle-ahora.webp) |

![Puppy y el menor se vuelven uno hacia el otro al lado del puesto del nacimiento](790/saludo.webp)

En el Reino los tres mayores ayudan al cartero en la muralla. El de la camisita llama a la puerta y se vuelve hacia sus hermanos. En el Remendado se reparte sobre la unión entre las tablas y la nieve. Para verlos en la tele se usa el mismo lienzo de la aplicación. La cámara comprueba el turno de la familia, la sigue si hay actividad y devuelve el control al recorrido normal. El cambio de los cuadros automáticos de Historia se está estudiando aparte.

## El quiosco de cada plaza

| Plaza | Antes | Ahora |
|---|---|---|
| Valle | ![Techo original de franjas verdes](790/valle-q0.webp) | ![Flores de loza, nervios y ribete del Valle](790/valle-q1.webp) |
| Reino | ![Cubierta añil del Reino antes de la revisión](790/reino-q0.webp) | ![Cubierta de estrellas con esmalte turquesa](790/reino-q1.webp) |
| Remendado | ![Gajos de la cubierta del Remendado antes de la revisión](790/remiendo-q0.webp) | ![Rombos de colores con costuras y borde doblado](790/remiendo-q1.webp) |

Las maquetas aíslan las piezas para ver sus uniones. En la plaza, el alero del Valle y del Remendado deja sitio para el salto de la osezna. Cuando empieza a llover, los oseznos pueden entrar por la parte de atrás y el gato conserva su salida de delante. La tarima, la tabla y el pasamanos comparten las medidas del acceso. El Reino conserva la entrada delantera para el heraldo y el osezno.

![Rampa del callejón con sus balaustres, entre dos pilares de la tarima](790/entrada.webp)

## El agua y las bancas

En el Valle la flor tiene un centro de barro sobre esmalte verde. En el Reino la estrella va dentro de un hexágono de añil. En el Remendado cada rombo lleva cuatro puntadas. El adorno del respaldo mira al paseo, fuera del apoyo de los vecinos.

| Mapa | Fuente | Banca |
|---|---|---|
| Valle | ![Azulejos verdes y rombos de barro](790/valle-f.webp) | ![Madera rojiza, pernos y flor](790/valle-b.webp) |
| Reino | ![Escudos con estrella en la base](790/reino-f.webp) | ![Respaldo con estrella y patas añil](790/reino-b.webp) |
| Remendado | ![Ocho piezas bordadas con diferentes telas](790/remiendo-f.webp) | ![Rombo cosido en la tabla superior](790/remiendo-b.webp) |

Los veintiún arcos de agua empiezan en el surtidor o en una boca de latón. Los diez que bajan a la taza inferior terminaban dos centímetros por encima del nivel del agua. Ahora cada extremo acaba sumergido en su propia taza. El agua en las maquetas está quieta para poder examinar las uniones. En la aplicación conserva las ondas y la espuma del río.

Los cuatro pies de cada banca tocan el suelo y los dos tablones del asiento siguen a 67 cm del enlosado. La textura de los adoquines se pinta una vez. En las seis filas partidas, las dos mitades tienen el mismo color y bisel. En el ensayo, los seis pares de píxeles del centro a ambos lados de la unión pasan de diferencias máximas de 35, 11, 16, 14, 0 y 9 niveles por canal a seis ceros. La textura necesita 168 rellenos de lienzo en vez de 432 al crearla. Esto se mide una vez al montar la plaza.

## Horizonte y profundidad

La silueta del volcán y las bases de los cuatro planos conservan las mismas coordenadas. Cambian la luz de las crestas y la profundidad de los pliegues intermedios. En el Remendado están en los bancos de nubes. El cálculo de altura se comparte entre los vértices de una columna. Las cuatro capas conservan sus 17.016 triángulos.

| Mapa | Portada |
|---|---|
| Valle | ![Laderas verdes y luz cálida en la cresta del volcán detrás del lago](790/valle-portada.webp) |
| Reino | ![Plegado más estrecho con sombra violeta tras las torres](790/reino-portada.webp) |
| Remendado | ![Cuatro capas de nubes con borde cálido tras las islas](790/remiendo-portada.webp) |

## Del comal a la velada

En el Reino, entrar directamente en una escena podía dar otro orden de paso que recorrer varias escenas antes de llegar allí. Los que cruzaban la puerta empataban en distancia. El orden de las invitaciones anteriores decidía quién arrancaba primero.

La comprobación de movimientos permite reproducir ese historial. En `valle3d`, con `MUNDO=reino`, se puede ejecutar `node movimiento.mjs --pares --fino --antes abrepuertas,aniversario,domingoreal,feria,siestareal,velada --desde 4580.7 comal velada`. En esa secuencia el juglar se cruzaba con la aguadora. La prueba de las fiestas también reproduce el cruce de la reina con la halconera, el paso de la dama durante la posada y el giro de la maestra en la cena real.

## Comprobaciones reproducibles

Desde la raíz, con las dependencias de [las expediciones](../../tests/expediciones.mjs) instaladas, se pueden ejecutar por separado con `node tests/<nombre>.mjs`.

| Prueba | Qué comprueba |
|---|---|
| `dia_de_los_cinco`, `ramas_y_hermanos`, `plaza_sin_taparse` | La pareja de Puppy y el menor, las ramas del prado y la visibilidad durante el reparto. |
| `familia_en_la_tele`, `tele_en_vivo` | El cambio de cámara, el letrero, las pausas y la vuelta desde la tele. |
| `techo_de_la_plaza`, `gato_del_quiosco`, `nada_flota` | Las caras de los gajos, el espacio bajo el techo, los apoyos y las plantas junto a las casas. |
| `pliegues_del_fondo`, `suelas_del_vado` | Los dos extremos de cada perfil, el sentido de sus pliegues y los contactos con los triángulos del suelo. |
| `pasos_de_fiesta`, `el_puppy_chef`, `caminan_igual` | La escalera al abandonar el agua, las manos de la panadera y las trayectorias de 61 cambios de escena. |
| `agua_y_bancas` | Conexiones entre triángulos, puntos de apoyo y las tres láminas de agua a dos niveles de detalle. También comprueba la unión de los adoquines. |
| `talleres_en_una_pieza`, `un_dibujo` con `PESA=1`, `la_malla` | La posición de los ejes, las llamadas de dibujo con sombras, la imagen resultante y el tamaño de las descargas. |
| `pelicula_3d` con `PARTE=app`, `pelicula_visible`, `foto_del_dia` | La entrada y salida de la película con los tres mapas y el reparto de momentos del álbum. |
| `otra_compra`, `pestanas_lugares`, `interiores_libro`, `orilla_viva` | Anotar una segunda vez, desplazamiento y foco, estabilidad de la foto y la vuelta desde la orilla. |

## Segunda pasada de la villa

| Decisión | Elección | Alternativas consideradas | Motivo |
|---|---|---|---|
| D359 | Al entrar en la película, devolver a los tres a la cumbre en el mismo instante en que dejan el plan del día. Al salir vuelven a la hora real. | Proteger solo la lectura de la carta o mantener el paseo durante la película. | Toda la escena comparte el mismo estado, incluso si el proyector consulta el correo antes de dibujar el primer cuadro. |
| D360 | Turnar reparto, correo del castillo, comida, siesta y cocina en el álbum. | Recortar la duración real de la comida o excluir a los cinco de las fotos. | Las visitas cotidianas se siguen fotografiando y una celebración infrecuente conserva la prioridad. |
| D361 | «Después de usted» resume la cortesía del jueves. | Achicar la letra o truncar la historia en pantallas angostas. | Caben el encuentro y los botones de 48 px en el teléfono pequeño. |
| D362 | Durante el reparto, la abuela se sienta al otro lado de la sombra. | Apartar su banco todo el día o desviar a los cinco por el camino de la fuente. | Se despeja el giro de la panadería y se respeta el resto de su jornada. |
| D363 | Trasladar el grupo del cartero 3,60 m con su buzón, la campana y la cámara. | Adelantar solo al cartero o llevar el grupo 2,65 m a la derecha y 55 cm al frente. | Se conservan los alcances de las patas. La última variante tapaba a los oseznos ocho segundos. |
| D364 | Suavizar el impulso de Puppy al volver si ya viene al trote. | Recortar el camino o alargar el turno de todos. | Evita una carrera brusca y deja intacta la hora de la siguiente actividad. |
| D365 | Tras el estornudo, el pequeño le desea salud con una pata y Puppy le responde. Se miran y asienten antes de volver a las cartas. | Una burbuja de texto, otro salto en grupo o un saludo simultáneo. | Se entiende quién inicia el gesto sin texto, sonidos ni accesorios. Se omite al reducir el movimiento. |
| D366 | El director de TV visita a la familia y pone en el letrero lo que hacen en ese momento. | Cambiar cada plano por una persecución, mantener una cámara fija o hacer un segundo vídeo. | Aprovecha la misma escena, deja espacio al resto de la villa y se retira cuando hay una compra o se abre el álbum. |
| D367 | Si ya se está pulsando «Anotar», el comprobante deja paso a la segunda hoja. | Esperar un número fijo de milisegundos o dejar que el viaje al lago gane a la segunda compra. | Un dedo o la barra espaciadora pueden tardar en soltarse. El paseo siguiente se conserva. |
| D368 | Mantener la escalera de la piscina solo para quien nada en ese instante. | Sacar la muñeca por fuerza o desactivar el agua durante el cambio de turno. | Deja de atravesar el pecho durante la transición y las ondas se quedan donde hay agua. |
| D369 | La panadera recoge la canasta al subir y la ofrece de nuevo al bajar. | Acortar el brinco, sujetarla en el aire o separar los brazos. | Ambas manos se quedan en las asas. |
| D370 | Compartir las referencias que ya carga la portada con los 22 módulos diferidos. | Elevar el límite de 76.000 bytes, eliminar objetos o descargarlo todo al entrar. | Se conservan la carga bajo demanda, los mismos recursos y una sola instancia por referencia. |
| D371 | Agrupar las piezas del taller por ejes compatibles. | Ocultar oficios, congelar engranajes o quitar sombras. | Mantiene los movimientos, las zonas de toque y el dibujo de las sombras mientras reduce las llamadas a la tarjeta. |
| D372 | Adaptar las suelas a la inclinación local del vado remendado. | Subir el personaje completo o allanar el remiendo. | El pie se apoya en el doblez y el dobladillo conserva su forma. |
| D373 | El gato usa la cota de la tarima y cruza el vano real de cada quiosco. | Ajustar solo el alto, saltar la reja o borrar una columna. | Importan también sus bigotes y el recorrido de vuelta. |
| D374 | Reservar sitio para el saldo desde la primera imagen de la orilla. | Mover la foto después del fundido o reducir la cifra. | El marco cierra igual en oscuro, con efectos esenciales y al volver. |
| D375 | La hoja de traslado respeta el desplazamiento que se hizo después de enfocar. | Obligar a volver a la primera casilla o quitar el carro de la navegación con teclado. | Se llega al medio de traslado en horizontal. |
| D376 | Conservar la primera vista mientras se arma la orilla por tandas y repintarla si cambia el tamaño. | Dibujar 25 veces la misma vista, bloquear la interfaz con una sola tanda o cortar el vuelo. | El reloj de la cámara va separado de los pasos de la física y la geometría se conserva completa. |
| D377 | En la foto de 320 px, ajustar el encuadre y medir de nuevo cuando la pantalla gira. | Tapar al globero, eliminar la tabla o reducir el área de los botones. | Sigue viéndose la cara y queda acceso al saldo, la explicación y Anotar. |
| D378 | Mover la percha del claro vertical 1,14 m hacia las flores y abrir el plano del correo de 28° a 29,2°. | Cortar la rama, hacerla transparente o encoger los personajes. | Sigue sirviendo de apoyo a los pájaros, deja ver la oreja del pequeño y da aire al sombrero del cartero. |
| D379 | Dar grosor al festón del quiosco, cerrar el reverso y rematar cada costura sobre la inclinación de los gajos. | Pintar un dibujo plano o apilar cilindros en todos los bordes. | Desde el banco también se ve el forro. Se conserva la malla del pueblo y se aprovecha el mismo molde en los dieciséis paños. |
| D380 | En el Valle, seis pétalos redondeados de loza con un botón color barro sobre el verde. | Una estrella de puntas rectas, un emblema grande o motivos escritos. | Repite el acento cálido de las tejas y se reconoce sin leer. |
| D381 | En el Reino, una estrella alargada con esmalte turquesa y nervios dorados sobre el añil. | Coronas repetidas o banderines que se moverían sobre el arco. | Acompaña la silueta alta y deja libre el paso del heraldo. |
| D382 | En el Remendado, ocho rombos con ribete, tela de otro barrio y cuatro puntadas. | Copiar los pétalos de la otra plaza, añadir una textura externa o repetir un solo color. | Se distinguen los ocho paños y sus uniones se ven de cerca. |
| D383 | Elevar el alero del Valle y del Remendado solo 1,23 m, con los postes y la lámpara en su sitio. | Reducir la talla de los oseznos o el brinco de la tormenta. | Conserva la escala y deja 12 cm hasta el techo en el salto más alto. |
| D384 | Profundizar los pliegues del volcán sin mover el perfil superior ni el arranque. El Valle conserva los verdes con reflejos cálidos, el Reino tiene roca violácea de aristas más juntas. | Añadir otra cadena de picos, cambiar la altura del horizonte o aplicar solo un filtro de color. | Da profundidad al fondo manteniendo los collados y los apoyos de las torres. |
| D385 | Abombar los cuatro bancos de nubes del Remendado con sombras malvas y un borde cálido. | Montar otra capa de nubes, usar la misma sierra de los otros mapas o duplicar los segmentos. | Las islas flotantes siguen recortadas sobre su propio cielo y cada banco conserva su malla. |
| D386 | Calcular la cota una vez por columna y usarla en todas sus filas. | Pedir el mismo valor para cada vértice o simplificar la forma del macizo. | Los cuatro perfiles pasan de 9.650 a 1.112 consultas por mundo y conservan los 17.016 triángulos. |
| D387 | Abrir un acceso trasero al quiosco del Valle y del Remendado, entre la ceiba y el farol. | Entrar por el frente, atravesar la calle estrecha junto a la ceiba o confiar toda la aproximación al cálculo de rutas. | El gato conserva la salida delantera y los dos oseznos pueden relevarse bajo la lluvia sin atravesar la baranda. |
| D388 | El tramo de barandal que ocupaba la entrada acompaña la rampa como pasamanos. Mover la maceta hacia la casa. | Quitar los balaustres o dejar la maceta junto al arranque. | Los cinco balaustres siguen en el modelo y hay paso para la ropa de los oseznos. |
| D389 | Mantener ocho lados en la tarima en todos los niveles de detalle y hacer que la rampa encuentre el canto real. | Usar el radio de un círculo o dibujar una tabla plana sobre la base. | El contacto entre suelo, subida y tarima se mantiene tanto en el teléfono como en pantalla grande. |
| D390 | Ajustar los zapatos y el bajo de la ropa al plano que hay bajo cada uno, también si solo una punta pisa el quiebre. | Mover al personaje entero según el centro de los dos pies o hacerlo flotar unos centímetros. | Conserva el paso y la longitud de las piernas al entrar, esperar el relevo y bajar. |
| D391 | En el Remendado, al acabar el trueno, darle a la maestra un turno normal de salida hacia los faroles. | Dejar al planificador rodear la plaza, un retardo fijo de 0,25 a 2 s, mover de sitio otra vez al osezno o cambiar el orden de todos los vecinos. | La rampa cambió el orden de paso. Con el intervalo que ya usa la plaza, la maestra recupera su ruta de 6,32 m y evita un rodeo de 28,31 m. Los demás mantienen el turno. |
| D392 | Normalizar juntos los tres componentes del color en las crestas más claras que excedan el blanco. | Recortar solo el canal saturado o corregir únicamente el archivo descargable. | Los tonos malva y ámbar conservan su proporción. La aplicación y el modelo de las nubes comparten una malla exportable a glTF. |
| D393 | Seguir la loza del quiosco hasta la fuente y las bancas. En el Valle manda la flor verde y barro, en el Reino la estrella sobre añil y en el Remendado los retales. | Añadir otro puesto, dar otro color a las casas o repetir el mismo dibujo en los tres pueblos. | Son objetos del primer plano. Hacen reconocible la plaza incluso cuando la cámara no muestra el techo. No añaden obstáculos a las rutas. |
| D394 | Hacer que los 21 chorros nazcan dentro del surtidor o de una boca de latón y terminen bajo la lámina de agua correspondiente. | Tapar la separación con espuma, engordar los chorros o subir el agua. | En una vista baja se veía aire al terminar el arco. Se mantiene la altura del agua y el recorrido deja libre el barquito. |
| D395 | Abrir las patas de hierro de las tres bancas y colocar la insignia en el respaldo exterior. | Brazos altos, un respaldo tallado más ancho o el asiento macizo de antes. | Se ven las dos patas de cada lado y la luz entre ellas. Los asientos conservan el apoyo para quien esté leyendo, dormido o esperando. |
| D396 | Conservar los cuatro lados del rombo y los seis del escudo incluso con el detalle móvil. | Permitir que la reducción automática de cilindros cambiase las dos siluetas a pentágonos. | Son el distintivo de la plaza a pocos metros de la cámara. Los dos moldes se reutilizan. |
| D397 | Pintar una sola vez cada adoquín con un bisel de luz y continuar el mismo color al otro lado del lienzo. | Dejar la línea recta de brillo, superponer una textura de piedra o añadir relieve con triángulos. | Se corrigen los cortes de color en las filas alternas. En el ensayo del Valle se pasa de 432 a 168 llamadas de relleno al crear la textura y se conserva la secuencia del bordillo. |
| D398 | Ordenar a los invitados del Reino por su primera aparición en los dos guiones cuando empatan al salir por las puertas. Solo se aplica de abrepuertas a lección y de comal a velada. | Cambiar el orden de toda la jornada, ensanchar la calle o cambiar la talla de la reina. | Volver a la misma escena después de haber visto la feria podía juntar a la reina con la halconera o al juglar con la aguadora. Se conserva la prioridad por distancia y el orden habitual de los vecinos. |
| D399 | Dar un segundo a la dama al pasar de aniversario a posada. | Medio segundo, dos segundos o retrasar a la panadera. | Con medio segundo se cruzaban la panadera y María. Cambiar la salida de la panadera hacía saltar a María. Con un segundo se evita también el salto de la dama en el pasillo. |
| D400 | En la cena real que sigue a los tamales, hacer salir a la maestra un segundo después. | Medio segundo, hacer esperar al cartero o cambiar de lugar el brindis. | Medio segundo todavía metía su mano 19 cm en el torso del cartero. El segundo de margen mantiene el recorrido del cartero y los puestos de ambos. |
