# 791 · El mirador del Reino y la otra orilla

Esta entrega continúa [la familia y las tres plazas](790-la-familia-y-los-quioscos.md). En el Reino, abre **Cumbre** y elige **Ver el mirador**. También puedes tocar la tarima desde la portada. Los artistas salen entre las 05:30 y las 22:00. Fuera de ese horario queda abierta la vista del paisaje. El acceso sigue disponible con movimiento reducido, con una pose elegida para cada historia.

## La cartelera de cinco minutos y seis segundos

En la primera vuelta cada invitado presenta un objeto. Cuando regresa, ese mismo objeto se comporta de otra manera. Una campana le sirve a Puppy para contar y, en el segundo encuentro, para dibujar su huella en el cielo. El duelo aparece después de las dos vueltas. **Otra función** adelanta el turno y **Ver duelo** lleva al encuentro entre Asta y Yuno.

![Los cinco osos con el vestuario, las capas y los accesorios sobre sus propios cuerpos](791/cinco.webp)

| Primera vuelta | Qué pasa cuando vuelven |
|---|---|
| **Asta y la campana del alba**. Puppy cuenta dos golpes. Asta marca el tercero con la espada corta, la retira y ofrece la mano. | **La constelación de Puppy**. Cada campanada enciende un punto de la huella sobre los dos. |
| **Yami y las dos luces**. Un hilo de sombra enlaza los dos faroles. | **El gato de las sombras**. Algo se mueve en el suelo y levanta la cabeza al encontrarse con la mirada del capitán. |
| **Julius y el reloj de las gotas**. Seis gotas se detienen y luego caen en otro orden. | **El reloj de arena**. Julius invierte el reloj y los granos remontan el cristal. |
| **El molino de las hojas**. Yuno da viento a las aspas y Asta recoge las hojas que se escapan. | **Las mariposas del libro**. Aparecen tres mariposas y el molino gira al revés. |
| **El puente de agua**. Noelle sostiene el arco de agua mientras Yami guía una barquita de papel. | **El pez que quería volar**. Tres peces saltan junto al barco. Yami sigue al más pequeño hasta que lo pierde entre las estrellas. |

| Puppy y el pez | La huella y la esquiva |
|---|---|
| ![Puppy apoya la pata en la mano de Asta](791/saludo.webp) | ![La huella aparece sobre la campana](791/la-huella.webp) |
| ![Noelle y Yami siguen el salto de un pez](791/el-pez.webp) | ![Yuno esquiva el mandoble negro de Asta](791/esquiva.webp) |

**Asta contra Yuno** cierra el ciclo. El primer ataque encuentra el filo de la espada negra. Yuno da un paso lateral y recoge los pies en el aire. Asta retrocede para plantar el mandoble ante la última ráfaga. Se inclinan al mismo tiempo y se cierra el telón.

![La ráfaga toca el mandoble en el último encuentro](791/encuentro.webp)

## Cuando visitan a los hermanos

Durante los juegos del Reino se alarga una de cada tres pausas para dar sitio a una visita de 26 segundos. Los visitantes toman su turno en la misma fila que la familia. Los cinco encuentros se repiten antes del desempate. La vista general baja el telón mientras los invitados están en el prado. La cámara de los hermanos sigue la visita. En la vista general, Puppy se queda con su familia si ya está con ella.

| Encuentro | Qué mirar |
|---|---|
| El eco de la campana | Asta toca primero. El pequeño y Puppy se contestan con sus campanitas. |
| El farol que se perdió | Yami busca la otra luz. El de la camisita la pasa al chiquitín y el resto acompaña el encendido. |
| Un segundo de trébol | Julius deja una gota en cada par de manos. Al soltarlas entre todos, florece un trébol. |
| El viento prestado | Yuno da altura al barrilete. El guía y el de la camisita se pasan el hilo antes de que el pequeño lo lance de nuevo. |
| El correo de papel | Una ola de Noelle lleva la carta de los hermanos hasta Yami. |
| El desempate | Los hermanos dan la salida y arbitran la carrera de Asta y Yuno con dos banderas. |

## Tres perfiles sobre el lago

**Valle.** El agua del deshielo baja a dos alturas por la superficie de la sierra y converge en los remansos. Se dejan claros entre los bancales de flores y espigas para ver a los habitantes. Las golondrinas cruzan por encima de los árboles.

![Dos brazos de agua entre laderas del Valle](791/valle.webp)

**Reino.** El muelle de madera y las casas llegan hasta la primera muralla. Desde la puerta del puerto salen 35 peldaños hacia las terrazas. Cipreses, faroles y tres banderas marcan las curvas. El jardín retoma las hojas del trébol.

![Las murallas sucesivas y el puerto del Reino](791/reino.webp)

**Remiendo.** Una fractura oblicua separa el glaciar de la caldera. El puente tiene apoyos distintos a ambos lados de la grieta. Delante, las puntadas de latón se aferran a los dos cortes de la loma.

![El puente roto, las cascadas de hielo y la roca volcánica de Remiendo](791/remiendo.webp)

## Cómo se comprobó

- `tests/nada_flota.mjs` recorre el jardín completo hasta el último bancal. En el Reino verifica que el cristal y el mosaico forman una pieza suspendida y vuelve a revisar los apoyos de cada decorado en las once funciones. Comprueba por separado que los destellos y el libro de Yuno vuelen dentro del escenario.
- `tests/paisajes_de_la_villa.mjs` comprueba los apoyos, la geometría y las normales en dos niveles de detalle. Se midieron 519 apoyos en el Valle, 598 en el Reino y 263 en Remiendo. El horizonte y el jardín se agrupan en dos dibujos por mapa.
- `tests/mirador_del_reino.mjs` recorre la cartelera, las órdenes seguidas, el descanso, los cambios de escala, el saludo, las hojas negras y el salto. La distancia entre las superficies de la palma y la pata al saludar fue de 1,07 y 3,02 mm según el detalle. Las pruebas de cámara proyectan también la cara de Puppy.
- `tests/segunda_funcion.mjs` compara las dos variantes y vuelve al primer acto para detectar restos de la segunda. `tests/retos_prado.mjs` verifica las seis visitas, el calendario y la salida de la fila. `tests/entrada_mirador.mjs` maneja la interfaz y simula la pérdida del archivo diferido.
- `tests/pasos_de_fiesta.mjs` reproduce los encuentros en que se cruzaban las rutas, incluido el pie derecho del osezno sobre el canto de la rampa en el segundo 61,67 de los tamales. Para volver a ver la vuelta larga se puede ejecutar `MUNDO=reino node valle3d/movimiento.mjs --diciembre --fino --talla 2026-12-24 --segundos 180 tamales` desde la raíz del proyecto.
- Las ilustraciones proceden de capturas de revisión. Los planos del mirador aíslan la función sobre el decorado del propio Reino con cámara fija. Las comprobaciones de geometría y de la interfaz se ejecutan por separado.

### Desplazamiento del pie en contacto con el suelo

Mediana de la distancia recorrida durante un apoyo en carrera sostenida en la ronda de la fuente. Se midió el recorrido de las superficies de los pies. Los tiempos de inicio, de frenada y de giro se analizaron aparte.

| Personaje | Antes | Después | Percentil 95 final |
|---|---:|---:|---:|
| Puppy | 48,61 mm | 2,52 mm | 5,69 mm |
| Osezna | 86,51 mm | 2,79 mm | 8,17 mm |
| Osezno | 95,17 mm | 3,07 mm | 7,94 mm |

Queda deslizamiento en algunos cambios de dirección. El máximo acumulado durante un apoyo en la salida de Puppy hacia la orilla fue de 299 mm. En los arranques y las frenadas de la osezna y el osezno los máximos fueron de 209 y 178 mm. Esas cifras miden todo el apoyo. El control de tirones mide cómo cambia la velocidad entre fotogramas consecutivos. Pueden pasar todos los controles de tirones y aún quedar un pivote visible.

### Referencias de composición

Para el Reino se consultaron [la geografía de los reinos](https://bclover.jp/world/) y [la presentación de la obra](https://www.shonenjump.com/j/rensai/bclover/). Las cinco referencias de vestuario las aportó el propietario. Para el contraste entre territorios de Remiendo se consultaron [Doomsday](https://movies.disney.com/avengers-doomsday) y [Secret Wars](https://prhcomics.com/book/?isbn=9780785198956). Los paisajes, las prendas y las escenas se construyen con geometría de la villa. Las páginas de referencia no se cargan al abrir la aplicación.

## Los juegos, los paisajes y el mirador

| Decisión | Elección | Otras opciones | Motivo |
|---|---|---|---|
| D401 | Desplazar el final del recorrido de la venada 35 cm en vertical y recalcular dos de las tres rutas de pastoreo. | Volver a tapar al pequeño con la rama o colocar la piedra en otro lado. | La cría puede volver sin cruzarse con su madre. Las tres vueltas alcanzan los 37 puntos. |
| D402 | Elegir para la ardilla un itinerario con más tiempo en movimiento. | Acelerarla o acortar sus pausas para comer. | Conserva los saltos y el gesto de roer en el tocón. |
| D403 | Separar el paso de los hermanos durante el avioncito y guiar cada palma al punto de encuentro con el otro. | Encoger las orejas, separar las manos o quitar el balanceo. | Las manos siguen juntas y las orejas quedan libres al andar. |
| D404 | Rodear la mata del Reino por dentro del óvalo. | Retirar el arbusto o desplazar todo el juego hacia el fondo. | El prado mantiene su vegetación y el juego vuelve a su punto inicial. |
| D405 | Tender el barrilete en arco y plegar los seis lazos desde el nudo según su altura. | Acortar la cola, esconderla o levantar toda la escena. | El último lazo cae suavemente y la cola deja de atravesar el suelo. |
| D406 | Apoyar el carrete en el canto con el hilo hacia arriba. | Tensar el hilo como una barra o dejar que se hunda. | Mantiene su curva y toca el suelo con el borde de madera. |
| D407 | Diferenciar el paisaje en primer plano y a lo lejos, con énfasis en Remiendo. | Limitar los cambios a quioscos y mobiliario o recolorear todo el mapa de una vez. | El dueño quiere reconocer el cambio al entrar, y que cada mapa mantenga su personalidad. |
| D408 | Tratar las referencias como una guía de composición y de oficios para cinco osos de la villa. | Tres, para igualar a los guardianes del cielo, o diez, como el grupo de cada plaza. | Cinco papeles permiten tres escenas individuales y dos en pareja sin reunirlos todos en pantalla. |
| D409 | Hacer que la panadera y el cartero reciban por turnos al torogoz. En la segunda función se intercambian el saludo. | Un aplauso simultáneo. | Se siguen viendo ambas caras y se reconoce a la pareja al regresar el ave. |
| D410 | La abuela cuenta con la mano las tres gotas de mayo. La osezna se endereza al ritmo del cántaro. | Moverse solo al florecer. | El gesto explica qué hizo brotar la flor. |
| D411 | Alternar los brazos mientras los dos vecinos siguen el eclipse. | Abrir y cerrar las dos manos a la vez. | Las caras de perfil quedan libres en los dos cruces. |
| D412 | Mantener levantada la primera pata del búho entre dos golpes y esperar a que se abran los postigos para contestar. | Hacer más lentos los tres golpes. | Se entiende quién imita a quién y se conserva el ritmo de la caja. |
| D413 | Al retirar el carro, los dos artistas juntan las manos y miran al público. | Repetir la llegada al revés. | En los cinco segundos de retirada el saludo invertido aceleraba las muñecas. |
| D414 | Levantar el escenario sobre una gema con dos faroles al fondo, un medallón de latón y un disco libre de 5,4 m de radio. | Un templete cubierto, una carpa o cinco puntos separados por todo el castillo. | Se ve el emblema desde abajo y se puede seguir el gesto de cada pareja de frente. La plaza conserva sus paseos. |
| D415 | Seguir con el agua las caras de la montaña de la otra orilla. | Dos tubos con puntos fijos o una franja pintada. | El primer cauce se escondía en la roca y de perfil quedaba un tramo al aire. |
| D416 | Rodear el observatorio del Reino con tres terrazas de cipreses, muros escalonados y torres azules. | Una segunda fortaleza tan grande como la principal o un fondo de torres aisladas. | La vista aérea conserva la jerarquía del castillo y la plaza de abajo recibe el mismo dibujo de jardín. |
| D417 | Dar a Remiendo dos riscos inclinados con volcanes, hielo facetado, hilo, lava, un paso quebrado y esquirlas a distintas alturas. | Un segundo planeta o una mera grieta en el cielo. | La colisión de paisajes se lee también al lado izquierdo y queda intacto el cielo de los guardianes. |
| D418 | Modelar dos lomas bajas entre el prado y la playa. | Elevar toda la orilla o cubrirla con una ilustración plana. | Quedan libres el paso de los venados en vertical y el pie del cartel. El suelo se puede rodear. |
| D419 | Usar amapolas, margaritas y espigas ladeadas en el Valle. | Un campo homogéneo o grandes árboles en primera fila. | El viento se lee cerca de la cámara y la plaza sigue a la vista. |
| D420 | Formar los tréboles del jardín con boj, flores y bordillos de piedra. | Setos altos recortados o un escudo plano sobre la hierba. | Hay volumen y se reconoce la forma desde arriba. |
| D421 | Coser dos tonos de ladera en Remiendo con puntadas de relieve y brotes de cristal. | Llevar el fuego y la lava al frente o pintar todo el prado de azul. | El hilo continúa la idea del mapa sin poner fuego junto a la familia. |
| D422 | Reutilizar el índice de suelo de la vegetación y una malla adicional por jardín. | Pedir un rayo a todo el terreno por flor o crear un objeto por tallo. | Se conoce el triángulo de apoyo y el movimiento resulta barato. |
| D423 | Mover la explicación del cielo de Remiendo junto al código del sombreador, fuera del texto que viaja a la tarjeta gráfica. | Reducir el arco de pedazos, quitar una escena o subir el límite. | El código fuente conserva la explicación y se ahorra descarga sin perder detalle. |
| D424 | Empezar con cinco siluetas de oficio y ensayar luego las capas y herramientas de héroes. | Repetir la altura y distinguirlos solo por color. | La primera prueba se parecía demasiado al uniforme del pueblo. Se conserva como muestra del proceso. |
| D425 | Adoptar el orden y los cinco vestuarios que el dueño aportó después del ensayo. Usar en pantalla Asta, Yami, Julius, Yuno y Noelle. | Guardar los alias del ensayo o mostrar nombres completos y rangos. | El dueño pidió que se reconociesen y que se evitasen los adelantos de trama. |
| D426 | Contar cinco historias propias con magia vinculada al objeto que maneja cada oso. | Recrear pasajes de la serie o reproducir chispas iguales en todos los turnos. | Se entiende lo que hace cada pareja sin conocer el manga. |
| D427 | Ensayo retirado en D436. Se probó un compañero de juguete con llave y ruedas para el saludo de Asta. | Llevar allí al compañero real o mostrar otro cachorro idéntico. | Se intentó evitar la duplicación del compañero. El dueño señaló que el muñeco no era Puppy. |
| D428 | Reservar la sexta coreografía para el duelo y recuperarla con un botón. La cartelera definitiva se describe en D473. | Dejarla en cada ronda o reservarla para un día de la semana. | El encuentro sucede una vez por cada dos rondas. Quien busca las espadas puede verlo al llegar. |
| D429 | Resolver el reto en tres tiempos con una parada, una respuesta y un choque a media altura. | Una sucesión de golpes o un vencedor fijo. | El espectador distingue las intenciones y ambos conservan su carácter al hacer la reverencia. |
| D430 | Dar a la hoja ligera una guarda curva y al mandoble una cruz recta y un lomo ancho. | Dos hojas iguales con cambios de color o solo el mandoble. | El tamaño, la silueta y la postura cuentan qué pesa cada arma. |
| D431 | Aplicar la corrección del dueño y usar negro en ambos aceros y ambas empuñaduras. | Los primeros ensayos llevaban madera y rojo. | El bisel de grafito y la luz del entorno recortan las siluetas. La estela es un efecto que dura parte del gesto. |
| D432 | Anclar la ráfaga a la palma, el desvío al filo y el choque entre los dos. | Trazar un rayo fijo a la altura media. | La mano y la espada pueden girar sin dejar atrás la magia. |
| D433 | Mover las sombras de los duelistas con sus pasos. | Sombras centradas en la posición inicial. | El retroceso de cada uno se aprecia también contra la piedra. |
| D434 | Recoger detrás de la función un telón de dos hojas con pliegues. | Fundir a negro toda la pantalla o cambiar de actor a la vista. | El pueblo conserva su luz durante el cambio de reparto. |
| D435 | Distanciar los destellos de la mano de Yuno y afinar los extremos de la luz de Yami y de la corriente de Noelle. | Cortar cada trazo al cruzar un extremo. | El color se extingue antes de reaparecer al otro lado. |
| D436 | Retirar el perro de cuerda del ensayo D427 a petición del dueño. Usar el cuerpo, la talla, la cola y el esqueleto originales de Puppy. | Repintar el juguete o reducir el modelo de un oso. | Puppy mantiene sus rasgos en la función y en el prado. |
| D437 | Sentar a Puppy junto a la campana durante el ejercicio y acercarlo tras el barrido. | Dejarlo al lado de la mano durante la demostración. | La espada corta tapaba su cara desde la cámara del juego. |
| D438 | Medir el apoyo real de la malla mientras Puppy se incorpora. | Desplazarlo en línea recta o esconder el hueco con una almohada. | La parte que toca el suelo cambia de las patas al asiento. |
| D439 | Reorganizar el horario del Reino en los descansos de los juegos. | Duplicar los hermanos como espectadores del mirador o reemplazar sus juegos. | Los visitantes proponen una prueba y la familia sigue desde su propia fila. |
| D440 | Dejar espacio al cartero en las palmas y a los oseznos al salir hacia el vuelo y el villancico. | Cambiar la velocidad de todos o el ancho de las rutas. | Solo esperan los que compartían un cruce. |
| D441 | Mover en bloque los tres intérpretes de los adornos de Nochebuena 2,4 m hacia el borde de la plaza. | Cambiar la carrera habitual de Puppy. | Se conserva la distancia entre las esferas y las manos. |
| D442 | Reservar bajo la ceiba el punto donde baja el que trepa al acabar la clase. | Mover la rama o cerrar ese camino en todas las siestas. | La maestra rodea la bajada y los demás turnos mantienen sus recorridos. |
| D443 | Hacer seis visitas de 26 segundos en el prado, con el mismo reparto de la familia. | Trasladar la función del balcón o añadir otros cinco osos fijos. | Cada visita parte de una pausa real del juego y se interrumpe si falta alguien. |
| D444 | Repetir dos veces los cinco encuentros antes de que los hermanos arbitren el desempate. | Un sorteo independiente en cada ronda o el duelo cada seis visitas. | Se reconoce el regreso de los amigos y el duelo sigue siendo especial. |
| D445 | Repartir el protagonismo entre las campanas, los dos faroles, las gotas, la cometa, la carta de papel y las dos banderas. | Dar a todo el grupo el mismo saludo o repetir la magia exacta del mirador. | Las miradas y las manos de los cinco tienen un motivo en cada encuentro. |
| D446 | Apoyar las patas de Puppy en el tablado y usar su palma real en el saludo. | Un juguete semejante o hacer coincidir solo los centros de las manos. | El mismo peluche que acompaña a los hermanos conserva ojos, parche, orejas y postura. |
| D447 | En las vistas de conjunto, reservar a Puppy para sus hermanos cuando están presentes y cerrar el telón mientras bajan los invitados. | Admitir dos Puppys o esconder a la familia. | Desde el mirador se conserva la función completa y desde el prado se ve una sola compañía. |
| D448 | Desviar los afluentes del Valle a dos alturas y hacer que pasen por tres remansos. | Dos hilos simétricos de la misma longitud o un único salto recto. | Los senderos de agua siguen las paredes y se distinguen alrededor de los pequeños bosques. |
| D449 | Alternar espigas altas y flores bajas en arcos incompletos. | Parcelas de flores iguales o llenar el claro de plantas. | Los cambios de altura acompañan la loma y dejan sitio a los animales y al marcador. |
| D450 | Dar a Yuno un paso lateral y una esquiva en el aire, y a Asta una guardia que retrocede al bloquear. | Dejarlos en dos marcas fijas o hacerlos cruzar entre sí. | Se ve la respuesta de ambos y cada uno conserva su lugar. |
| D451 | Recoger la sombra de Yuno al saltar y separarla de dos estelas bajas que se abren al caer. | Una sombra del mismo tamaño o un destello de pantalla. | Las botas se leen contra el piso y se aprecia la altura del salto. |
| D452 | Ajustar a 1,47 m el radio del aro del remate. | Conservar 1,53 m, acortar a 1,50 m o desplazar al rival. | En las dos primeras medidas el borde tocaba la nariz de Yuno. |
| D453 | Animar golondrinas en el Valle, tres banderas en el Reino y hielo y brasas en Remiendo. | Extender el mismo vaivén a los tres mundos o cambiar solo la iluminación. | El movimiento identifica el lugar y comparte su reloj y su malla. |
| D454 | Tallar el deshielo sobre una superficie continua con afluentes, nieve irregular y arbolado en la pendiente. | Montar conos con cintas de agua por delante o proyectar una textura en una pared. | Las dos alternativas se aplanaban al verlas de frente. El cauce nuevo comparte aristas al llegar al remanso. |
| D455 | Dejar un claro en el aire delante de la sierra de fondo. | Subir la saturación de toda la escena o quitar la bruma. | Conserva la profundidad y la niebla baja sigue cubriendo ambas orillas. |
| D456 | Dar 0,35 s de margen al músico para dejar pasar a la panadera. | Retenerla a ella o cambiar el horario de la procesión. | Deja libres ambas rutas y conserva la hora de las palmas. |
| D457 | Tallar las tres murallas en una isla de basalto con huertos, gradas y repisas para los árboles. | Gradas concéntricas sobre un tambor vertical o pintar la roca en la pared. | Se aprecia el pie del cerro al girar la cámara y la hierba sigue la pendiente. |
| D458 | Comunicar puerto y puerta por 35 peldaños con dos curvas y faroles. | Una escalera recta o dos caminos simétricos. | Los rellanos cuentan la distancia y guían el ojo de noche. |
| D459 | Volver a la pizarra azul y al sillar de las casas de la villa. Dar un balcón de madera al puerto, con una barca amarrada de dos velas. | Pintar todos los tejados de dorado o levantar una cuarta torre de vigilancia en la orilla. | Cada tela tiene botavara o mástil y el casco indica dónde comienza el agua. |
| D460 | Componer el suelo del mirador con caliza, una rosa de ocho puntas e incrustaciones verdes. | Dejar un disco de un solo color o levantar los adornos sobre la tarima. | A la distancia de la cámara de función se aprecian la veta y las juntas. El piso conserva exactamente la cota de las botas. |
| D461 | Sacar los dos faroles a ménsulas de piedra y unir los balaustres con latón y esmalte. | Acortar las cubiertas o estrechar el recorrido del telón. | Las puntas de las cubiertas quedan fuera de la tela al cerrar. |
| D462 | Añadir ménsulas curvas, engastes y seis valvas de latón al trébol frontal. | Pintar el relieve o repetir el trébol por todo el borde. | El grabado se reconoce desde la plaza y los soportes se leen desde abajo. |
| D463 | Separar las dos mitades de Remiendo con una falla oblicua, un puente partido y dos arranques de arco de la misma fábrica. | Dejar dos discos simétricos o una pasarela completa. | Se entiende que ambas mitades compartieron un camino. El cristal del centro tiene espacio para oscilar. |
| D464 | Usar una caldera erosionada con dos desagües de anchura cambiante y una repisa de lava. | Dos tubos amarillos, un cono o una pared de fuego. | La escoria se acumula en las orillas y la lava recorre los pliegues del terreno. Sigue ahí vista de lado y por detrás. |
| D465 | Modelar el glaciar con aristas de cristal, bosque inclinado hacia la hondonada y una cascada que se estrecha. | Cuatro hebras idénticas o una lámina plana de hielo. | La otra mitad se distingue por su forma y su movimiento, incluso sin color. |
| D466 | Repartir los fragmentos en distintos planos y levantar la falla sobre la copa de la isla vecina. | Órbita elíptica regular, mover el árbol o repetir la misma posición a menor escala. | Evita que parezcan apoyados en la copa y conserva las dos islas enteras. |
| D467 | Pasar de 40 a 80 secciones a lo largo de las mangas elásticas del inventor. | Sesenta, que dejaban un pico de 9,83 con un límite de 9, o acortar el alcance. | Conserva el recorrido de las manos hasta la estrella y distribuye el estiramiento solo donde se necesita. |
| D468 | En la segunda visita de Asta, dibujar la huella de Puppy con estrellas sobre la campana. | Una campana de otro color o un segundo saludo idéntico. | Un detalle del compañero pasa a ser el final de la función. |
| D469 | Convertir los dos faroles de Yami en un juego de sombras con un gato que levanta la cabeza. | Un tercer farol o un apagón. | Se entiende por qué Yami mira hacia el suelo. |
| D470 | Hacer que Julius gire el reloj y que la arena remonte el estrechamiento entre las ampollas. | Repetir las seis gotas en otro orden. | El giro anuncia el cambio de sentido antes de que suba el primer grano. |
| D471 | Sacar tres mariposas del libro y hacer girar el molino a la inversa. | Un remolino mayor o más hojas alrededor de Asta. | Se lee el sentido del viento sin perder las caras. |
| D472 | Hacer saltar a tres peces junto al puente de Noelle y llevar al pequeño hacia las estrellas. | Otra barquita o una ola que ocupara todo el escenario. | Yami puede seguir al más pequeño sin moverse de su extremo. |
| D473 | Reservar el duelo para el puesto once de la cartelera, con acceso directo de día. | Un enfrentamiento después de cada número o una fecha anual. | Permite ver ambas versiones de cada historia entre desafíos. |
| D474 | Dar volumen a los broches con cabujón, engaste y borde de luz. | Textura pintada o discos del mismo radio. | El perfil de cada joya se distingue también de lado. |
| D475 | Cruzar las correas sobre la curva del torso. Dar al cuero canto, pasador, agujeros y pespuntes donde quedan a la vista. | Bandas rectas con un solo color o fundas flotantes. | El cinturón y el libro parecen sujetos al personaje cuando gira. |
| D476 | Dejar en cada vértice un tinte calculado con los pliegues del traje y las piezas próximas. | Una sombra pintada siempre en la misma dirección o un filtro a pantalla completa. | Se distingue el volumen bajo la barbilla y junto al borde de la capa sin otra pasada sobre la pantalla. |
| D477 | Levantar los pétalos y curvar las hojas alrededor de los tallos. Hundir sus raíces en los triángulos visibles del terreno. | Dos láminas cruzadas o bases a la altura media de la loma. | Las flores conservan espesor en las vistas oblicuas. |
| D478 | Difuminar la sombra de contacto de las plantas sobre el terreno con una trama compartida de 448 por 128 celdas. | Una sombra geométrica por tallo o un disco oscuro bajo cada ramo. | Los pies del jardín se funden con la pendiente por 56 KiB de datos de un canal. |
| D479 | Cerrar cada copa de pino con una punta compartida. | Varios vértices coincidentes en el extremo de un cono. | Se eliminan normales nulas en la nieve y las agujas. |
| D480 | Hacer que Puppy compense con cada pie el radio interior y exterior de la curva. | Reducir la velocidad del juego o acortar el recorrido. | Mantiene su carrera y el encuentro con los pequeños. |
| D481 | Dar a las botas de los dos oseznos un apoyo breve, con más giro de punta al salir que de talón al entrar. | Giro simétrico, elevar el quiosco o apartar la rampa. | El talón entra casi plano cuando roza el canto de la rampa. |
| D482 | Al entrar durante un giro, reconstruir los cinco pasos de simulación anteriores para el actor en plena ronda. | Iniciar el primer fotograma en reposo o adelantar toda la escena. | La dirección de la zancada ya es coherente al aparecer, sin presentar imágenes adicionales. |
| D483 | Mantener los instantes en que ambas patas se despegan durante el impulso. | Adelantar el apoyo para acortar el vuelo. | En el ensayo esa alternativa multiplicaba el arrastre al arrancar y detenerse. |
| D484 | Reservar sitio para el texto arriba en vertical y a la izquierda en horizontal. Medir la caja del cartel y la de los mandos. | Mantener el escenario siempre centrado en la pantalla o tapar el decorado con un panel fijo. | La cámara deja la zona de actuación dentro del espacio disponible. |
| D485 | Mostrar Otra, Duelo y Cumbre en la fila corta del teléfono y conservar las etiquetas completas para el lector. | Tres filas de enlaces largos o botones sin texto. | Se reduce la altura sin perder el significado ni el manejo por teclado. |
| D486 | Mostrar la entrada al mirador solo al disponer del reparto y conservar el recorrido por la cumbre si falla la descarga. | Bloquear el mapa hasta que llegase el reparto o dejar siempre el botón. | Se puede seguir visitando el Reino con una conexión irregular. |
| D487 | Suspender el mirador sobre un cristal verde unido al mosaico y dejar que el libro de Yuno y las chispas vuelen dentro del círculo. | Prolongar un pilar hasta la muralla o fijar el libro en un atril. | Desde abajo se distingue la punta del cristal. La plataforma puede desplazarse al cambiar el encuadre sin atravesar los árboles y Yuno dirige el molino con el libro en el aire. |
| D488 | Conservar en cada mapa el relieve modelado de la otra orilla cuando se simplifican las piezas lejanas. | Reducir los triángulos de la roca por separado o adelantar la cascada para que sobresalga. | La reducción ocultaba parte del salto de agua desde la plaza. Adelantar el cauce lo despegaría de la pared al girar la cámara. Se mantiene la optimización del resto de las piezas. |
