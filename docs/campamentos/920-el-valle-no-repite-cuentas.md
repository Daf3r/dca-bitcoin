# 920 · El valle no repite cuentas

El dueño pidió optimizar todo el valle sin quitarle nada: ni gente, ni movimiento, ni luces, ni texturas. Se midió un cuadro por dentro y lo primero que salió fue trabajo repetido. En el reino, con todo quieto, se rehacían 6,231 matrices por cuadro para 1,687 piezas: cada una casi cuatro veces, se moviera o no.

## Qué cambió

| Dónde | Antes | Ahora |
|---|---|---|
| **El sitio de cada pieza** (`quietas.js`) | Se calculaba entero en cada dibujo, y el reflejo del agua lo volvía a calcular | Cada pieza recuerda su sitio, su giro y su tamaño, y solo se rehace si algo cambió. Se hace una vez por cuadro, antes de las sombras, el agua y el cuadro |
| **La clave de cada material** (`materiales.js`) | Se armaba un texto por pieza y por cuadro | Se arma una vez |
| **Quién se movió, para las sombras** (`sombras.js`) | Un texto con nueve números por pieza | Los nueve números, comparados tal cual |
| **El reflejo del agua** (`montar.js: reflejaAntes`) | A mitad del cuadro: la tarjeta soltaba el lienzo, pintaba el agua y volvía | Antes de empezar el cuadro. En los cuadros en que se rehacen las sombras sigue en su sitio de siempre |

## Cuánto

`tests/cuentas_del_valle.mjs` en la portada, el 9 de diciembre a las 10:12:

| Matrices por cuadro | Valle | Reino | Remendado | Tortuga |
|---|---:|---:|---:|---:|
| Con todo quieto, antes | 4,875 | 6,231 | 5,707 | 4,783 |
| Con todo quieto, ahora | 560 | 679 | 898 | 627 |
| Con el valle vivo, antes | 4,900 | 6,243 | 5,732 | 4,794 |
| Con el valle vivo, ahora | 977 | 1,183 | 1,370 | 1,034 |

Y en tiempo del procesador, que es lo que se siente. Cinco vueltas de cada lado, turnadas, a 1920 × 1080 y con la máquina sin nada más; la media de todos los cuadros:

| Milésimas por cuadro | Antes | Ahora | |
|---|---:|---:|---:|
| Portada, reino, 12:00 | 6.6 | 5.7 | −14 % |
| Portada, valle, 21:00 | 6.1 | 5.3 | −14 % |
| Tele, reino, 12:00 | 8.3 | 7.7 | −8 % |
| Tele, valle, 12:00 | 7.9 | 7.2 | −8 % |
| Tele, tortuga, 12:00 | 8.8 | 8.2 | −7 % |
| Tele, reino, 21:00 | 7.2 | 6.9 | −4 % |
| Tele, remendado, 12:00 | 7.3 | 7.2 | −1 % |

El remendado gana poco: es el que más piezas mueve a la vez. De una vuelta a otra hay hasta una milésima de ruido, así que las dos últimas filas son un empate. No hay ninguna en la que se pierda.

Una primera versión daba entre 10 y 19 %, pero se saltaba lo escondido y hubo que quitarlo (abajo se dice por qué).

## Que nada se quede congelado

Es el riesgo de no repetir una cuenta: si una pieza se mueve sin que se note, se queda donde estaba, y en una foto no se ve. Se buscó de tres maneras.

1. **La posición de todas las piezas contra la cuenta entera hecha aparte.** La prueba recorre 28 momentos del año y mira una de cada siete veces que se dibuja una escena. En los cuatro mapas, hasta 3,285 piezas y huesos por cuadro, y ninguno atrasado.
2. **La imagen, punto por punto, contra las matrices de siempre.** 721 imágenes de 1280 × 720 en los cuatro mapas y ninguna distinta: 221 en la portada, de día y de noche, dando saltos de tiempo y con la luz a medio cambiar; y 500 yendo de un lugar a otro, 244 de ellas con la cámara en pleno viaje.
3. **Una prueba de control**: el mismo cuadro dibujado dos veces con las matrices de siempre da la misma imagen, así que una diferencia no sería ruido.

`tests/los_paseos.mjs` encontró otro caso cuando esto ya parecía terminado: en el teleférico, al preguntar primero por la cabina y luego por las manos de quien va dentro, las manos contestaban con el sitio de antes. Ahora una pieza también mira si quien la lleva se movió sin haberla avisado. En las 721 imágenes no se notaba: esa prueba pregunta sin dibujar, y dibujar lo ponía al día. La prueba de cuentas lo comprueba con todas las piezas: mueve una, pregunta por ella y luego por lo que lleva.

Las primeras tomas de la cámara de viaje no servían y hubo que repetirlas: comparar era lento, el reloj seguía andando y la cámara casi no se movía de su sitio. Se vio al mirar las tiras, no en las cifras, que salían en verde. Con el reloj en la mano la cámara sí llega.

La primera versión se saltaba lo escondido y ganaba más. Se quitó: los osos que se dibujan juntos usan los huesos de cuerpos ocultos y se quedaban atrás.

En esas mismas pruebas, adelantar el reflejo en un cuadro que rehace las sombras cambiaba entre 7 y 11 puntos de la imagen, porque el agua usaba la sombra del cuadro anterior. Por eso ahí no se adelanta. Y el reflejo adelantado vale solo para su cuadro: una foto pedida justo después, desde otro lado, se quedaba con el de la portada (654 puntos del lago, detrás de los arcos). Lo vio `valle_ligero` en el CI, solo a veces; ahora la prueba deja pintar 25 cuadros antes de la foto y el caso sale siempre.

## Qué se cubrió

| | Pieza por pieza | Imagen por imagen |
|---|---|---|
| Los cuatro mapas | sí | sí |
| La portada, «Tú», la cumbre, la orilla, la plaza, la calle, la escuela, la laguna, la playa, el tren, el claro, los tres y el mirador | sí | sí, de viaje y al llegar |
| Los paseos: gato, teleférico y globo | sí, en marcha | sí, en marcha |
| La maqueta | sí | sí |
| La cueva, que es otra escena | sí | no |
| La película y el Modo ambiental, que también es el de las visitas | sí, 72 segundos de cada uno | no |
| La tele | medio minuto en la hora que toca, en cada mapa; y al salir, la portada | no |
| Deslizar la página y subir hasta la cumbre | a medio viaje y al llegar | no |
| Las horas y el cambio de una a otra | de madrugada a medianoche | mañana, tarde y noche, y la luz a medio cambiar |
| Lluvia, nubes, neblina, nieve en la cumbre y la noche que se va la luz | sí | no |
| Gemínidas, Nochebuena, fin de año, Reyes, el circo, Semana Santa, la Cruz, julio, agosto, septiembre y Difuntos | un momento de cada uno | diciembre |
| La calidad automática | baja sus cuatro niveles y vuelve | no |

**Lo que no se miró así.** La casa por dentro, el faro por dentro y las fotos de las tarjetas son imágenes, no gastan. Cambiar de mapa vuelve a cargar la página: lo que se mira es cada mapa recién abierto. El 3D en un iPhone y en una tele de verdad no se puede probar aquí.

## Lo que apareció de paso

Una computadora dormida entre el 1 y el 6 de enero que despierta del 8 al 12 enseñaba un instante el portal y el circo a la vez, y el camino de los hermanos daba error. El portal salía de una marca de la página que ese día aún no se había puesto al día, y el circo, de la fecha. Ahora salen los dos de la fecha (`dia-3d.js`), y `tests/del_portal_al_circo.mjs` lo mira en los cuatro mapas.

## Para que no vuelva

`tests/cuentas_del_valle.mjs` corre en el CI en los cuatro mapas, con un tope por mapa. Cuenta las matrices, los programas que se piden a mitad de un dibujo, lo que sube a la tarjeta, lo que se arma de una vez y los materiales que se tiran. El reloj, los archivos que se bajan y el ayudante que aligera las formas van de la mano de la prueba, para que las cuentas salgan iguales con la máquina ocupada o libre. `tests/tele_no_crece.mjs` cuenta lo mismo con la tele dando un día entero. Lo que tiene que cumplir una pieza nueva está en [rendimiento.md](../rendimiento.md), «Lo que cumple una pieza nueva del valle en 3D». Un mapa nuevo lo hereda.
