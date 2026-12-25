# La montaña · análisis antes de prototipar

24 dic 2026. El dueño, por la sesión del lote 7: «Si apruebo todo pero siento que la montaña se podría hacer mejor primero dile que analice bien antes de prototipar». Esto es **solo análisis**: ni modelos ni fotos nuevas. Las cifras salen de `node medir-montana.mjs`, de otras mediciones sueltas de hoy y de leer el código. Lo que es estimación mía lo dice. La página todavía no recoge nada de esto.

## En corto
- Las cuatro parecen la misma porque **lo son**: cambié la silueta y los colores, y dejé el mismo trazo de camino, el mismo río y los mismos rellanos. El camino de cada valle se aparta del de hoy **entre 1.4 y 2.5 metros**, de unos 175.
- **El pie se queda igual para todas y de unos 8 metros para arriba cada montaña es otra**: su camino, su agua, su roca y su llegada. Así las escenas del pueblo no se tocan.
- Cabe de sobra: el terreno entero son **17,388 triángulos**, cerca del 1 % de la escena.
- Cuesta más de lo que dije: de 6.5 lotes a unos **9** hasta el bitcoin. Sigue siendo uno solo el que corre prisa.

## 1. Qué ata la montaña al mapa
**El camino se calcula proyectando un dibujo desde la cámara de la portada** (`terreno.js: cinta` y `toca`). Por eso siempre se ve entero, y por eso nunca puede pasar por detrás, entrar a un túnel ni cruzar un vacío. El río y los rellanos salen igual. Es la causa de casi todo lo que se señaló.

Además, el terreno guarda **una sola altura por punto**: no puede tener un arco, una cueva ni una pared a plomo. Eso va en piezas aparte, como ya van la boca de la cueva y el puente.

| | Qué es |
|---|---|
| **Se mueve solo** si cambia el camino, porque lo lee de ahí | «Tú», su compañero y sus pisadas, el tramo encendido, los faroles por semana, los letreros de etapa, la acampada, las chispas, la bajada de las Gemínidas, el camino dibujado en la sábana del cine y el claro que dejan los árboles |
| **Se mueve solo** si cambian los rellanos | La cabaña, la torre y la cumbre, sus banderas y sus rótulos, los tres de arriba, la poza con la boca de la cueva, la nevada, la vista desde la cumbre |
| **Son números fijos** y hay que darlos por valle | Los seis rellanos, el perfil de frente (uno para todas: por eso todas son conos), las dos estaciones y las dos torres del teleférico, el lado por el que va la cámara de la película (`GIRO`), dos escondites del gato (cabaña y estación), la altura donde empieza la roca |
| **Conviene no mover** | La salida de la plaza, la escuela con su mural, la laguna, la milpa, la desembocadura del río, la vía y el túnel de la playa |
| **No sigue** | El dibujo de respaldo, que tiene su propia montaña. Y las fotos: unas 200 de las 344 tomas enseñan la parte alta |

De los lotes que vienen (ninguno estaba en `main` al escribir esto):
- **10**: la cueva y la vista desde arriba leen la poza y la cumbre. Siguen solas.
- **11**: el viaje en teleférico y el globo están medidos contra esta ladera. Si la estación de arriba cambia, se repiten sus pruebas (`los_paseos.mjs`). El globo pasa junto a la montaña por una ruta fija.
- **17**: la maqueta deja ver la montaña **por los doce lados**. Una pared o un puente tiene que aguantar por detrás. Su talla de la espalda sirve para todas, con su zona protegida por valle.

**Dos cámaras mandan.** En el monitor se mira de frente; en el teléfono de pie, desde la izquierda y más alto. Cada montaña se diseña para las dos. En 1920, el saldo ocupa hasta la x 860: la izquierda va baja, y el sitio para crecer está **a la derecha**.

## 2. Qué hace grande a una montaña
| | Qué pasa hoy | Qué se toma, y de dónde |
|---|---|---|
| **Escala** | La cumbre está a 59 m y «Tú» mide 7.6: la montaña son **ocho ositos**. Los pinos de la ladera miden de 2 a 7 m, menos que él | El [Matterhorn de Disneyland](https://en.wikipedia.org/wiki/Matterhorn_Bobsleds) mide 45 m y parece enorme: los árboles se achican hacia arriba. Los ositos no se tocan; se achica **todo lo demás** al subir: pinos, piedras, barandas y el ancho del camino |
| **Profundidad** | De día, la cumbre lleva 7 % de aire y el pie 2 %: casi el mismo color | Tres planos: un cerro oscuro delante, el cuerpo y otra masa detrás, más clara y azul. Una franja de nubes que deja la punta suelta, como en [Huangshan](https://whc.unesco.org/en/list/547) |
| **Silueta** | Se aparta de la de hoy entre un 4 y un 14 % de su alto. Probé contornos más atrevidos y suben solo a entre 7 y 16: la silueta sola no alcanza | Que se reconozca en negro y del tamaño de una estampilla. Un hueco o un corte vale más que otro pico |
| **Descanso** | La misma faceta, del mismo tamaño, por todos lados | Caras grandes y lisas junto a zonas quebradas. El detalle, cerca del camino, que es donde se mira |
| **Tamaño en pantalla** | De 20 m para arriba, la montaña llena cerca del 7 % del monitor y del 16 % del teléfono | Más cuerpo hacia la derecha, sin mover la cumbre |
| **Luz** | Muchas caras medianas, sin una que mande | Un lado al sol y otro en sombra, con una arista que baje de la cumbre |

**Cada roca se rompe distinto**, y eso se lee antes que el color: el granito en torres con grietas a plomo; el basalto en [columnas, casi siempre de seis lados](https://www.bgs.ac.uk/discovering-geology/maps-and-resources/office-geology/the-giants-causeway-and-causeway-coast/); el acantilado de creta en capas, con bandas oscuras; la nieve en planos lisos, y el hielo en grietas y bloques.

## 3. Cómo se sube cada una
**Una regla que las ordena: «Tú» siempre se ve.** Dónde va dice cuánto hay ahorrado. Lo medí: dando una vuelta entera al volcán, el camino se esconde **el 32 % en el monitor y el 39 % en el teléfono**. La espiral queda descartada.

En cambio, un túnel corto sí cabe, con esta solución: **los tramos escondidos no cuentan para el saldo**. «Tú» los cruza caminando, pero nunca se queda ahí.

| | Los pinares | La piedra negra | La costa | La nevada |
|---|---|---|---|---|
| **De dónde sale** | Huangshan: torres de granito con pinos en la pared | El [Ilamatepec](https://mitur.gob.sv/travelsite_eng/?p=2567), con su laguna turquesa, y las columnas de Irlanda | [Étretat](https://en.wikipedia.org/wiki/%C3%89tretat): paredes de hasta 90 m, arco y aguja | El Mont Blanc: glaciar, túnel y filo |
| **Silueta** | Tres torres con cielo en medio | Ancha y tendida, con la boca abierta y mellada | Sube suave por la izquierda y **cae a plomo** en el mar, a la derecha | Una herradura de agujas con el glaciar en medio |
| **Camino** | Tres diagonales largas, de torre en torre por dos puentes; al final, gradas | Cruza la ladera, pasa un túnel de lava y **rodea la boca** | Por el prado; se asoma dos veces al borde y sigue por gradas | Por la izquierda, un túnel de hielo y **el filo** hasta arriba |
| **Agua** | Un hilo que cae en dos saltos entre las torres | La laguna rebosa por la mella: desde abajo se ve la caída y se adivina lo de arriba | Un ojo de agua a media ladera; el mar pega abajo | Una lengua de hielo azul que se vuelve río en el salto |
| **Llegada** | Una terraza con un pino viejo, de copa plana, y un techito | El borde de la boca, con una banca y la laguna detrás | La casa blanca del vigía, con su veleta | Un refugio de madera amarrado a la cuchilla |
| **Solo suyo** | El puente colgante, los pinos de la pared y el mar de nubes | La laguna, el muro de columnas y el túnel de lava | El arco con su aguja, las gradas talladas y las aves en las repisas | La lengua de hielo, el túnel azul y el filo con su cuerda |

Medido con un trazo a mano alzada **sobre las laderas de ahora**, no sobre la forma final:

| | Largo | Se aparta del de hoy | Se ve en el monitor | Se ve en el teléfono |
|---|---|---|---|---|
| Hoy | 178 m | | 100 % | 100 % |
| Los pinares | 271 m | 22 m | 100 % | 100 % |
| La piedra negra | 260 m | 27 m | 100 % | 90 % |
| La costa | 238 m | 33 m | 100 % | 91 % |
| La nevada | 169 m | 26 m | 97 % | 90 % |

Lo que cambié de los ejemplos que me llegaron:
- **La costa, sin otro faro.** El de la isla ya late con cada bloque; dos confunden.
- **La laguna del volcán no se ve desde la portada**: esa cámara mira hacia arriba. Se ve desde la cumbre, el globo y la maqueta. Sin humo: «Izalco humeante» está descartado.
- **La nevada es la más empinada** (22° de media, 57° en lo peor): lleva gradas talladas o el trazo se tiende.

Lo propio que ya está dibujado (salón, beneficio, ramada, refugio y transportes) sigue sirviendo. El pino abuelo, el arco de lava, el molino y los cristales estaban puestos en la ladera; el arco pasa a ser la boca del túnel; el pino, el de la terraza; el molino y los cristales se quedan.

## 4. Las de receta
Hoy varían en silueta y colores. **Entre la 14 y la 23 la silueta cambia un 5.8 %**, y todas llevan el mismo camino. El color no arregla eso. Propongo que la receta escoja en este orden:

1. **La subida**: las cuatro de arriba y la de hoy.
2. **El agua**: dos saltos, laguna que rebosa, ojo de agua, lengua de hielo o cascada larga.
3. **La llegada**: terraza, borde de boca, casa del vigía, refugio u observatorio.
4. **Cómo se rompe la roca**: torres, columnas, capas, bloques o facetas.
5. **Dónde está la masa** y hasta dónde sube el bosque.
6. Al final, los colores.

Las cuatro primeras dan 625 montañas antes de tocar un color. **Dos seguidas nunca comparten subida, agua ni llegada.** Y la receta se revisa sola: si el camino se ve menos del 85 % en alguna de las dos cámaras o la silueta toca el saldo, pasa a la siguiente combinación.

Las piezas salen de las cuatro hechas a mano; por eso las de receta siguen sin costar un lote.

## 5. La montaña de hoy
Su silueta, su cumbre y su bandera no se tocan. **El relieve de adentro sí puede cambiar sin moverlas**: el terreno ya recorta todo lo que se pase de la silueta, y el lote 17 lo comprobó por detrás con 0 puntos de diferencia.

| Qué | Cómo está | Qué ganaría |
|---|---|---|
| **El camino por subir** | Asfalto negro con raya blanca, de carretera | Piedra clara, con el corte arriba y un muro abajo. Es lo que más se nota. No encontré ninguna decisión sobre el asfalto |
| **La escala** | El camino mide 2.3 m abajo y arriba | Que se angoste hasta 1.5 y que pinos y piedras se achiquen más |
| **La roca** | Facetas de un solo tamaño | Tres o cuatro caras grandes y lo quebrado entre ellas |
| **La nieve** | Corta por altura, con un borde al azar | Que se quede en las repisas y deje limpias las paredes |
| **El aire** | 7 % en la cumbre | Más aire en lo alto y una franja de nubes detrás |

Sería **medio lote**, y lo heredan todas las demás.

## 6. Cuánto cuesta
- **Llamadas**: la portada de los pinares está en 289, de 320. Lo nuevo se funde en las mallas que ya hay; columnas, laguna y nubes suman de 3 a 6 (estimado). Quedaría cerca de 295.
- **Triángulos**: el doble de terreno y unos 30,000 de piezas (estimado) suman menos del 3 % a la escena, que ronda 1.8 millones.
- **El dibujo de respaldo** se queda con la forma de hoy y los tonos del valle. Rehacerlo cuesta más de lo que vale: lo ven los aparatos sin tarjeta gráfica.
- **Fotos**: se rehacen las del momento actual (espera, fondos, vistas), unas 40 o 50 (estimado). Las de los recuerdos se quedan con su montaña, que es donde pasaron.

| Lote | Antes | Ahora |
|---|---|---|
| 1. El pueblo crece | 1 | Igual |
| 2. La cumbre espera | 1 | Igual. Con banderas cada 2.5M son tres refugios antes de la cumbre; el tercero va en el mirador del puente, que ya existe |
| 3. El segundo valle | 1 | **2**: primero, que cada montaña se lea de su propia ficha y la de hoy salga idéntica; después, los pinares |
| 4. El viaje y la app vestida | 1 | Igual, con la cámara de la película y las fotos por valle |
| 5. El calendario de los pinares | 1 | Igual |
| Piedra negra, costa y nevada | ½ cada una | **1 cada una** |
| Las de receta | 0 | 0 |
| **Hasta un bitcoin** | **6.5** | **9** |

## 7. Mi recomendación
1. **El pie igual, y de 8 metros para arriba otra montaña**, con su propia subida. Es lo que las hace distintas sin rehacer el pueblo.
2. **Prototipar solo los pinares**, en tres vistas: la portada en el monitor, el teléfono y la cumbre. De las otras tres, nada más el contorno en negro con su camino. Si los pinares convencen, el resto sigue el mismo método.
3. **Mejorar también la de hoy por dentro**: es la que se ve todos los días.

**Cómo sabríamos que quedó**: las cinco en negro y del tamaño de una estampilla se distinguen; los cinco caminos solos, sin montaña, también; «Tú» se ve en el 85 % del camino o más desde las dos cámaras; el saldo queda libre; ninguna pasa de 320 llamadas; y cada una se mira por los doce lados de la maqueta.

### Lo que hace falta que conteste el dueño
1. **¿Cuál montaña se podría hacer mejor?** Las nuevas, la de hoy o las dos.
2. **¿El camino por subir deja de ser asfalto y pasa a ser piedra?** Cambia la app que ya usa.
3. **¿Vale 9 lotes en vez de 6.5?** Si es mucho, la piedra negra y los pinares a mano, y la costa y la nevada por receta: 7. La receta tendría entonces menos piezas de dónde escoger.
