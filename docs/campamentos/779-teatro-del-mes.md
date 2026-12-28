# 779 · Teatro del mes

A las 6:50 del 18, 19 y 20 de enero de 2027, en la plaza, se ve primero una pista, luego el ensayo y por último la función de un baúl que silba. Del 25 al 27 vuelve a pasar. Una pluma que sale de ese baúl da sentido al último mes del año.

| Mes | Obra | En qué fijarse |
|---|---|---|
| Enero | El baúl que silba | La pluma |
| Febrero | Las flores gemelas | El maquilishuat |
| Marzo | El mango que pesaba dos | La balanza |
| Abril | El cangrejo bajo el puente | El recorrido de cuerda |
| Mayo | La primera cantarera | Las tres gotas y el brote |
| Junio | Un eclipse de cartón | La sombra de los dos discos |
| Julio | Dos caracoles y una meta | La salida a destiempo |
| Agosto | El baile de los gigantes | El saludo |
| Septiembre | Huellas de añil | El rodillo |
| Octubre | ¿Quién llamó tres veces? | El tercer golpe |
| Noviembre | El ensayo de las alas | Qué ala empieza |
| Diciembre | El regreso del torogoz | A quién pertenecía la pluma |

La segunda vuelta cambia los papeles de los vecinos. En enero de 2028 hay una única serie, del 27 al 29. Fuera del primer bienio, los días de fiesta pueden reservar parte del turno. En noviembre la maestra cubre al tallador mientras a él se le puede ver en la cabina. La reposición usa el mismo mecanismo.

## El mueble y el reloj

`caja-de-teatro.js` reúne las piezas rígidas que giran juntas. En `funciones.js` cada mecanismo tiene sus propios ejes. `compania-teatro.js` sincroniza la mirada, las patas y el mecanismo. El ensayo dura doce segundos y la función ocho. En julio y diciembre hay cinco segundos más para recoger el carro, con un descanso en cada extremo. Los aplausos de la carrera se reservan para la ida. La cámara da más sitio a los vecinos que animan a los caracoles.

`node tests/plaza_viva.mjs` comprueba el volumen del retablo, el límite de mallas, la vuelta del movimiento y las seis fases del programa. Para ver la llegada de una pareja, `node valle3d/movimiento.mjs --fino --llega retablo7 retablo11`. Para repetir la navegación, `node tests/viaje_plaza.mjs`.
