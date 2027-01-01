# 900 · Islas del Cielo, del muelle a la cubierta

La rama parte de `d33ecd2f`. La segunda revisión continúa el paisaje de `219a73e9`. Los modelos, la animación y las texturas viven en `valle3d/fuente/islas/`. El atlas común se usa a 0,75. Los osos conservan la piel lisa y el tejido en su ropa.

## Cómo repetir la revisión

Con las dependencias de `tests` y `valle3d` instaladas y Chromium disponible para Playwright, desde la raíz del repositorio se puede ejecutar lo siguiente.

```sh
cd valle3d
node fuente/islas/comprobar.mjs
node fuente/islas/comprobar-encuadre.mjs
node --import ./fuente/islas/revision.mjs postales.mjs fuente/islas/seis-vistas.json /tmp/islas-lluvia
node --import ./fuente/islas/revision.mjs peso-mundo.mjs islas
```

La precarga selecciona las Islas y reúne las entradas diferidas de la tripulación, los oficios, la orilla y las fiestas en el proceso de prueba. Las seis cámaras usan el mismo instante y lluvia de 0,70 a 1920 × 1080. El destino de las fotos se puede cambiar por cualquier carpeta fuera del árbol de trabajo. La prueba de peso recorre diez situaciones en monitor y teléfono en ambas orientaciones. Para repetir una sola se puede anteponer `DIA=corriente` al último comando.

## Qué mirar

| Lugar | Comprobación |
|---|---|
| Salida del arroyo | El agua sigue unida a la boca. El caudal abre las hebras y las rompe en gotas. Mirar a ras del agua cómo la espuma pierde opacidad al hundirse. El rastro de burbujas y la estela de la laguna se separan del pie del salto. |
| Cuatro caños | Seguir cada desagüe desde el labio hasta las gotas. Tres caen en la laguna y el de proa termina en la pila de piedra de la ladera. Al escampar cesa el chorro. |
| Laguna y roca | Con cielo gris baja la saturación. Las ondas se abren en el agua y la espuma bordea la roca en capas. Al anochecer la superficie toma el color del mar. Mirar la estela de la luna, los destellos azules de los cristales y los reflejos cálidos de los faroles. |
| Metas | Los tres paños naranjas llevan los dos picos, con los pies parejos, también a medio izar. El banderín de la cofa cumple otra función. |
| Camino | Las tablas del muelle se distinguen entre sí y las cuerdas llegan a ambos lados. Queda paso al taller. La subida conserva las juntas entre tablones y los travesaños hasta el descansillo. Las rocas con musgo quedan por debajo. |
| Familia y capitán | El hermano mayor puede echarse atrás bajo la sombrilla. Las dos patas del capitán descansan sobre el mirador y el mascarón queda libre. |
| Tripulación | En miniatura se ven las orejas y las mejillas de los cinco de pelo oscuro. Revisar la cesta del vigía con la vela al viento. |
| Campo | Los frutales llevan hojas plegadas. Se comprueba el arranque de las 289 hojas de las dos copas contra las caras del follaje. Entre los grupos de árboles se ven flores sobre surcos irregulares que siguen la altura de la ladera. Las seis farolas de las curvas son distintas de los marcadores de semanas. Las cinco gaviotas vuelan y vuelven a sus posaderos al anochecer. |

### La bandera y el letrero de «Tú»

El límite superior se mide desde el borde inferior del renglón completo de ganancia hasta el remate de latón del mástil. La prueba anterior solo comparaba el saldo con la cifra de meta. El paño llegaba más arriba y pisaba el texto. Ahora `acomoda.js` reserva el hueco a partir de la posición real de ambos. Aleja el encuadre desde el pie de la plaza y deja margen para el vaivén. El ajuste desaparece durante el viaje. El desembarco, la luz y el muñeco de invierno siguen en cubierta.

En la portada, el teléfono y el plano general de la tele, «Tú» recupera los 7,60 m del Valle. A 36 m de distancia o menos mide 3,50 m. Entre 36 y 118 m se interpola según la raíz cúbica de la distancia, con arranque y frenado suaves. Así la apertura de la lente en la compra de la tele no lo hace retroceder en pantalla. La base se apoya en el mismo punto y la zancada se ajusta solo al tramo que acaba de caminar.

La app vigila las dimensiones del lienzo en `paisaje-3d.js`. Al cambiar de letra sin girar el teléfono el saldo puede ocupar otra línea sin que se redimensione el lienzo. En las Islas, cada cámara vuelve a consultar el margen que el Libro ya le da a la maqueta al cambiar la preferencia. Se comprueba también el regreso a letra normal. No se modificó el observador común.

`comprobar-encuadre.mjs` monta la escena real con medidas del Libro de muestra. Verifica el margen, la zona que se toca para visitar la cima, el sitio del letrero lateral, el apoyo y tres viajes de 61 cuadros cada uno. Para comprobar el renglón y la etiqueta completos hace falta abrir también la portada con el mapa registrado en una copia local de la aplicación.

Para el barrido se tomaron 1.374 medidas del Libro de muestra. Son los 449 anchos enteros entre 320 y 768 px, más nueve proporciones adicionales, con letra normal, grande y muy grande. Al proyectar cada disposición con la cámara de las Islas se midieron ocho posiciones del puntero alrededor del centro, además del reposo. Los mínimos de separación fueron 25,34 px, 25,62 px y 25,87 px respectivamente. En los viajes se compararon trece puntos del camino, en monitor, en teléfono y durante una compra en la tele. La mayor reducción de altura en pantalla al acercarse fue de 0,04 px.

## Vuelo y posaderos

Cada gaviota completa su aproximación a la hora de llegada. En la salida empieza a abrir las alas a la hora indicada. Entre ambas maniobras recorre curvas con variaciones por vuelta y hace descansos sobre su tabla.

| Poste | Sale | Se posa | Duración por maniobra |
|---|---|---|---|
| 1 | 04:43 | 18:19 | 6,8 s |
| 2 | 04:51 | 18:32 | 7,5 s |
| 3 | 05:04 | 18:25 | 7,2 s |
| 4 | 04:57 | 18:48 | 6,4 s |
| 5 | 05:16 | 18:40 | 7,8 s |

Para repetir el caso de la luz fija en TV, empezar a las 18:18:53,2 en el primer poste. El reloj del cielo se detiene al fijar la luz. La guardia conserva el paso de los segundos, de modo que las patas llegan a la tabla y se pliegan las alas a los 6,8 s. Con movimiento reducido las cinco aves permanecen posadas.

## Los cinco oficios

| Puesto | Qué seguir |
|---|---|
| Ferran | La manga enlaza con el antebrazo y la muñeca dentro del brazalete. En la primera etapa examina la quilla. Con la cuaderna o la borda en obra, da el golpe con el mazo del banco. |
| Zeno | Toma las dos mancuernas desde el suelo, las lleva arriba y vuelve a dejarlas al cerrar la serie. La pesa grande permanece en reserva. |
| Runa | Una pata levanta el borde y la otra recibe la hoja vertical. Se echa un poco hacia atrás al pasarla y mantiene libre el hocico. |
| Ulises | Se inclina hasta el ocular y la pata sigue el tubo mientras el catalejo pivota en el soporte. |
| Jiro | Las patas se turnan en los mangos. A las 07:24 se ven el espacio entre la rueda y el hocico y, detrás, Marina con su mesa. |

La prueba de apoyos usa los huesos y vértices del mapa. Incluye el caso en que la familia invita al prado a quien estaba usando un objeto. La herramienta tiene que volver a su lugar en ese mismo cuadro.

## Memoria y dibujo

Los lotes reúnen personajes de la misma talla por cercanía, con índices de dos bytes cuando caben. Piel y contorno comparten las normales. Los atributos enteros de las piezas rígidas ocupan un byte por componente cuando su rango lo permite. Las tapas de cilindros de un mismo color comparten el punto central. La compactación conserva los triángulos, los pivotes y las coordenadas de textura.

### Peso de la portada y de las vistas de revisión

WebGL 2 en Chromium con Mesa llvmpipe. Se midieron diez situaciones en cada tamaño de pantalla, con 89 combinaciones de lugar y vista. Cada columna de máximos se calcula por separado.

| Pantalla simulada | Máx. triángulos | Máx. llamadas | Geometría de día | Mayor geometría |
|---|---:|---:|---:|---:|
| Monitor, 1920 × 1080 | 3.561.256 | 282 | 160,12 MB | 169,88 MB |
| Teléfono, 390 × 844 | 3.300.588 | 297 | 132,05 MB | 149,20 MB |
| Teléfono, 844 × 390 | 3.320.332 | 297 | 145,26 MB | 154,31 MB |

La maqueta de Nochebuena con el pueblo lleno dio el máximo de triángulos en el monitor. El tope es 3.600.000 triángulos y 320 llamadas. La cuenta de geometría suma atributos e índices, con un millón de bytes por MB. Un atributo compartido puede contar en varias geometrías. En vertical de día la referencia del Valle dio 111,89 MB.

Con la compilación de revisión y gzip por archivo, el paquete inicial más el bloque de formas suma 69.579 bytes sobre el Valle. Al incluir fiestas, obras y guardia son 120.030 bytes, equivalentes a 117,22 KB de 1.024 bytes. Al contar también las diferencias de nueve entradas comunes sube a 120.817 bytes, o 117,99 KB. El límite es de 120 KB. Abrir la orilla pide otros 30,76 KB y lleva el total ampliado a 148,75 KB.

## Cuándo se pide la orilla

Con la portada abierta, `adelanta()` de `montar.js` da a la orilla turnos de 4 ms en modo ligero y 7 ms en monitor. En las Islas esos turnos solo adelantan el trabajo del prado que ya está disponible. Las obras del paseo se piden al entrar, al preparar la caminata de una compra o al tomar una foto de esa zona. La cámara espera el montaje antes de salir hacia allí.

El comprobador parte de una caché vacía y cuenta las solicitudes. Simula el trabajo de fondo y después la entrada al paseo en las dos calidades. También comprueba el montaje de una parada. Si se cambian los turnos del motor común, hay que revisar este contrato con `islas/orilla.js`. Un aviso explícito de preparación en segundo plano permitiría distinguir ambos casos sin depender de los milisegundos.

## Alcance de la rama

La ficha permite comprobar el mapa directamente desde el código fuente. El selector público y los archivos compilados quedan pendientes de la integración. Al registrar las Islas en la aplicación, incluir tanto `los-juegos` como `cueva` en `REPITE.islas`. Así se generarán `valle-3d-los-juegos-islas.js` y `valle-3d-cueva-islas.js` por separado de los del Valle. La precarga de revisión no escribe archivos de producción.
