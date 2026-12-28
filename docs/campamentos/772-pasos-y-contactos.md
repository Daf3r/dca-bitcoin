# 772 · Pasos y contactos

## La feria del sábado y la misa

Cuando los diez llegan después de pintar la plaza, pueden encontrar a la maestra ya en el mercado. El destino de la feria depende del tiempo que tarde en acercarse a los tomates. Si coincide exactamente con el origen, se espera lo que dura el arranque de un paso. Así se puede volver a calcular el destino sin dividir entre cero. Los pasos diminutos conservan su recorrido.

En el reino, para ir del mercado a la feria, primero termina de salir el músico por detrás. La colmenera y el cantero entran después. En la misa del gallo se deja sitio al sillar y a la muestra de vidrio, y la vidriera llega cuando ya giraron el cantero y la aguadora. Se mantienen los destinos finales.

Para repetir las comprobaciones en la carpeta `valle3d`:

```sh
node contactos.mjs espera
MUNDO=remiendo node contactos.mjs espera
MUNDO=reino node contactos.mjs espera feria misa
```

El ensayo simula la llegada diferida del módulo a las 9:30 del 13 de febrero de 2027 y a las 21:00 del 24 de diciembre de 2026. Revisa las matrices visibles a 30 pasos por segundo durante 36 segundos, la salida del callejón y el orden de los giros. Para la feria incluye también el movimiento reducido.

## El tablado y la visita de los dos amigos

En el reino, las gradas cortaban el poste de la derecha y su cuerda. Mover el hueco de la baranda bastaba para ir al almuerzo, pero todavía se cruzaba con quien subía de visita. Las gradas quedan ahora a dos metros del centro del tablado. Las tablas se prolongan a ambos lados para que el más chico pueda sentarse, levantarse y salir desde su cojín. La cornisa se ensancha delante y conserva el perfil de la escalera de atrás. Los puntales llegan hasta la piedra. Se conservan los catorce postes, los tres faroles y los veinticinco tramos de baranda.

Las dos gradas de la esquina miden setenta centímetros de alto cada una. Al caminar en diagonal hacia ellas, los amigos se impulsan antes de alcanzar el canto. El pequeño y Puppy siguen sentándose en los mismos cojines.

`MUNDO=reino node contactos.mjs gradas` revisa el hueco y los peldaños y proyecta rayos hacia los apoyos de cada poste y puntal. `MUNDO=reino node movimiento.mjs --fino tablado cena almuerzo` comprueba la marcha. Para ver de cerca los dos recorridos, mira el tablado del castillo a las 7:49, al empezar el almuerzo, cuando termina y durante la cena de un día corriente. Conviene mirar también desde el lado y desde arriba, donde se distinguen el remate de la baranda y los dos cojines.

## La abuela, la bombera y el gato

El 21 de enero de 2027 a las once y el 24 a las 15:42 la abuela saluda con la izquierda sin soltar el bastón. La bombera alza la mano del balde incluso de pie. En el apagón ordinario la abuela queda a un lado de la osezna aunque la pequeña ya haya crecido. Tras el cuento siguen formando su propio grupo.

En la mochila se conservan las dos patas del gato, cada una con su codo, en la misma piel. Cuando saludas, el gato levanta las uñas, las pliega contra el pecho y entonces agacha el hocico. La tapa interior del bolsillo oculta la parte que entra. Hay que comprobar el frente y la esquina al llegar, durante el saludo y al sacar de nuevo las uñas, también con bufanda y capote.

En `valle3d` se puede probar con `node contactos.mjs baston balde apagon alforja`. Para los otros dos mapas, `MUNDO=reino node contactos.mjs apagon alforja` y `MUNDO=remiendo node contactos.mjs apagon alforja`. En la portada conviene mirar el apagón a las nueve de la noche del 22 de junio de 2031. Para comparar con la formación posterior al cuento, el 14 de abril de 2026 a esa misma hora.

Los rótulos de Nochebuena y sobremesa del reino cuentan lo que se ve. La reina saluda con la canasta mientras el pan pasa entre los vecinos. El halcón, en el guante de la halconera, baja la cabeza.

## Las manos de diciembre

En el encendido, la abuela saluda con la mano libre. En la visita a la panadería se ven las dos manos sobre la canasta. En la segunda posada la maestra sostiene su libro abierto y en la quinta el músico toca la guitarra. Los niños y los demás vecinos conservan sus saludos. Las cuatro tomas de `fechas.json` se repiten en valle, reino y remiendo sin cambiar los encuadres.

Para sacar las cuatro fotos en `valle3d`, en una carpeta vacía por mundo, usa `CARAS=1 SOLO='^fecha-(encendido|galleta|posada-2|posada-5)$' node postales.mjs fechas.json /tmp/tomas`. Para reino y remiendo añade el valor de `MUNDO` a ese comando. Convierte con `FOTOS_A=/tmp/webp python3 fotos-sellos.py /tmp/tomas fechas` y coteja con las correspondientes de `app/static` y sus carpetas por mapa. El recorte final de cada una mide 960 × 541.

## Refugiarse bajo el quiosco

El quiosco azul del reino conserva sus ocho postes y las guirnaldas. La cubierta sube 65 cm, el farol retrocede y se abre más el arco de entrada. La banca y el obstáculo que bordean los vecinos se desplazan a la vez. La rampa lleva a una tarima de 16 cm, con el mismo canto aun cuando se dibujan menos caras.

La ruta de los dos osos sigue el eje del vano hasta que terminan de salir. En la subida el heraldo va de espaldas con la trompeta por delante. El banderín se aparta de la cara del oso pequeño bajo la cubierta. Las manos quedan libres para los instrumentos. La rampa se comprueba al final del movimiento de las piernas, con la suela de cada bota y el corte de sus aristas al cambiar de pendiente.

Para verla, en el reino el 1 de mayo de 2027 deja entrar el aguacero desde la escena anterior. Sigue al heraldo, mira el alero de lado y espera la salida. En la otra escena de lluvia la osezna avisa desde el centro.

## Las manos y los pies en los oficios del reino

Las dos riendas se doblan en siete puntos cada una, entre el puño de la escudera y la jáquima. Si empieza la fiesta durante el anuncio, el caracol sale del susto sin dar un tirón. El juglar suelta una pelota por vez y recoge las tres al despedirse. La aguadora alterna los apoyos mientras gira con los cubos.

La vidriera muestra el vidrio por detrás del marco. El cantero se hace a un lado y se prolonga la repisa para que entren sus tres golpes sobre la piedra. El mazo se detiene al llegar a la superficie, incluso al respirar el cantero. El ajuste empieza durante la bajada de la mano, con tiempo para frenar sin dar un tirón. La prueba sigue cada cuadro de los tres golpes a 30 Hz.

En `valle3d` se comprueban la altura de la rampa y sus puestos, los extremos de las riendas, la recogida de las pelotas, los giros de la aguadora y el contacto del mazo con la piedra.

```sh
MUNDO=reino node contactos.mjs quiosco riendas malabares aguadora vidrio
```

## La piñata y los dos juegos de pelota

Para el golpe del 1 de octubre el osezno se coloca según su talla. Al levantar el palo, el giro se hace desde la empuñadura y el último paso se ajusta hasta que la punta llega al listón azul. La estrella empieza a oscilar desde donde estaba, se frena y espera el siguiente golpe. Los siete nudos reúnen los flecos por encima de las tiras. Los dedos deslizan la empuñadura en la última parte del giro sin llevarse al oso entero detrás del palo. Se pueden comprobar los dos primeros golpes a los 1,75 y 6,35 segundos y el séptimo a los 29,35, cuando cambia el vaivén del torso.

En los brincos se conserva la altura y el tiempo en el aire. La suela y los brazos arrancan sin el tirón del primer cuadro. Se comprueba con `node movimiento.mjs --fino pinata mejenga aguacero`.

Al jugar con la pelota en la plaza se colocan primero los brazos. Ya con los dedos en su sitio se resuelve el punto en que tocan ambas palmas el balón, teniendo en cuenta los parches. El juego conserva el bote antes de cada recepción. En la playa, la pelota de gajos gira de ida y vuelve sobre ese mismo ángulo. Aunque pasen muchos turnos el dibujo sigue en su sitio al cambiar de sentido.

En `valle3d` corre `node contactos.mjs pinata pases playa` en los tres mapas. La prueba comprueba el golpe y la respuesta de la estrella en dos tallas, la distancia de cada palma durante una recepción y el giro de la pelota en la playa.

## La fuente de pan

En las cenas del 24 y el 31 de diciembre y en el recalentado del 25 se corre la mesa 1,60 m hacia la plaza. Después de brindar, los comensales bajan el codo y recogen un poco la copa para pasar la fuente por detrás del pavo. Las manos y los panes quedan separados de las velas, la ponchera y las fuentes de comida. El almuerzo conserva su posición.

En `apoyo-loza.js` se guarda el relieve de cada guante con respecto a su muñeca. Una vez puestos los brazos se calcula la altura a la que el primer dedo toca la cara inferior del plato. Los cuatro milímetros de asiento en el guante permiten apreciar el contacto al acercarse. El cálculo sigue las caras del plato en cada nivel de detalle. Los dedos que han pasado del borde dejan de sostenerlo.

En `valle3d`, `node contactos.mjs pan` sigue las manos de las cuatro personas durante treinta segundos de movimiento. Se comprueba la separación respecto de los panes y el apoyo de la loza a partir de la malla de los guantes. La misma prueba se puede correr con `MUNDO=reino` y `MUNDO=remiendo`.

## El clavado del osezno

El último paso continúa en el aire. `clavado.js` conserva la postura y la velocidad de los dos tobillos al despegar. En las cuatro décimas de segundo siguientes la curva de cada pierna llega a la postura de bomba. Si se abre una postal sin carrera previa, el salto parte del pie en reposo. En la segunda vuelta el osezno anticipa el clavado de cabeza levantando los brazos durante la carrera.

Al nadar abre el codo y empuja el agua con las manos a los lados de la cara. Al llegar a la escalera levanta la cabeza y alterna las palmas en la baranda. La distancia al primer peldaño depende de la talla. El pescador conserva su respingo y su protesta.

Al salir, sube la punta de la bota antes de avanzar por encima del pasamanos. En la talla mayor rozaba el remate a los 13,65 y 31,65 s. La prueba sigue los vértices de ambos pies frente al tubo curvo durante la salida.

En `valle3d`, corre `node contactos.mjs muelle` en los tres mapas. Se revisan los vértices de las suelas en la carrera y la continuidad de los tobillos al despegar, a 60 cuadros por segundo, con las tallas de 2026 y 2035. En la subida se revisan la cara y el agarre tanto en la primera como en la segunda vuelta. Para comprobar la continuidad de la escena completa se puede correr `node movimiento.mjs --fino --segundos 37 gloria canicula`.

## Las patas de Puppy

De pie se aplana la felpa que quedaba por debajo de la losa. La punta y el talón se apoyan a distinta distancia del tobillo que en una bota. Sentado conserva la planta redonda y las dos costuras. En `tests/apoyo_pies.mjs` se comprueban los dos tamaños del peluche, el de la manta y el de las calles, en los mismos seis movimientos de los osos.

## La cena de los hermanos

Puppy se hace a un lado al llegar a la manta y gira un poco para servir. Cada tazón pasa de la charola a la palma que lo recibe, se acerca al centro del pecho y se apoya en la otra palma para continuar. La mano que se retira baja primero. El mango de la cuchara vuelve hacia el comensal cuando el tazón llega al regazo. El relieve del guante y el perfil de la vajilla de cada mapa fijan juntos la altura. Se dejan de usar al comenzar el gesto de tomar la cuchara, cuando los dedos dejan el borde.

El guía se sienta más atrás para que las orejas de los tres queden separadas. El libro, la tablita y el té dejan sitio a su espalda. En el reino dos losas sostienen el arcón y el libro. Al otro lado, la almohada deja libres las dos patas de Puppy y sigue recibiendo la cobija. La subida depende del lado por el que la pisa y de la distancia de la trampilla. Al bajar al tablado se sienta hacia la derecha del cojín para entregarle su tazón al más chico.

La nieve y la tela se ensanchan junto al paso de Puppy y bajo los dos postes de la tablita. Se conserva la base de la roca. El bordado de la hombrera sube con la superficie hasta la altura de la manta.

En cada mapa, desde `valle3d`, corre `node contactos.mjs tazones`, `node movimiento.mjs --fino cena` y `node movimiento.mjs --fino tablado`. La primera prueba sigue en ambos sentidos el tazón que atraviesa toda la fila y el del más chico, comprueba la separación de las manos y el apoyo en el borde del rellano. Las otras dos incluyen la aproximación, la comida y el regreso.

## De la posada a la fogata

La mano libre del pescador se metía en el peto al volver hacia atrás y rozaba la barba al subir. Al caminar ahora afloja ese brazo, lleva el codo hacia fuera y deja caer los dedos. Al pararse recupera la postura de siempre. La derecha conserva la caña.

Desde `valle3d`, `node contactos.mjs pescador` sigue la mano en ambos giros de un camino en S. Repite la salida de la posada con `node movimiento.mjs --fino --pares --desde 10808.7 posada fogata` y con `--diciembre` para incluir el portal.
