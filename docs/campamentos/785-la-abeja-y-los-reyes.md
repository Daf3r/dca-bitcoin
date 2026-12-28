# 785 · La abeja y los Reyes

En la ficha de la abeja salía una flor por delante del cuerpo. La toma del álbum ahora coloca una sola abeja en vuelo sobre los pétalos. El recorte cuadrado de la tira se centra un poco más arriba y deja sitio para las alas. Al volver a revelar un solo animal se recompone la tira a partir de las quince fotos individuales.

En la víspera y en la mañana de Reyes el perro tiene un lugar propio en el primer plano. La fotografía usa el mismo modelo que corre por la plaza. Se escoge su posición y su giro en cada toma para que se distinga de las capas y de los pies de la comitiva.

Se renovaron cuatro imágenes por mapa. Para repetirlas se usan las entradas de `valle3d/fauna.json` y `valle3d/fechas.json`, las sustituciones de cada mundo y el revelado de `valle3d/fotos.py`. Al revisar la abeja hay que mirar tanto la ficha de 720 × 480 como su pequeña celda en la tira. En Reyes conviene mirar las patas delanteras del perro y las siluetas de los tres viajeros, de día y de noche.

`node tests/postales_del_prado.mjs` abre las fotos WebP, mide el hueco entre las patas y los pétalos y busca las rayas en la séptima miniatura. Para Reyes proyecta las mallas de la comitiva y del perro con la cámara de cada postal. En los tres mapas quedan más de 26 píxeles de separación el día de Reyes y más de 56 en la víspera, sobre el original de 1200 píxeles de ancho.
