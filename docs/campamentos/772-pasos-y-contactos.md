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
