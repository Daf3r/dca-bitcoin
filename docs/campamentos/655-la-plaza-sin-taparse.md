# 655 · La plaza, sin taparse

Los puntos que dejó la revisión del PR 2. **Todos cambian también el valle de hoy**, menos los tres que dicen «solo en el reino». Están hechos antes del día del cambio, para que ese día solo cambie la montaña.

![Antes y después, en los dos mapas](../pulido-visual/655/antes-y-despues.webp)

## Quién tapaba a quién
| Dónde | Qué pasaba | Qué se hizo |
|---|---|---|
| Un día corriente, en el teléfono | El músico tenía un farol delante, y la abuela hacía columna con los oseznos junto a la fuente | El farol está 2.8 m más a la izquierda (con su luz, su guirnalda, su pendón y la ronda del farolero) y la abuela, un paso atrás |
| La fiesta de una meta | El músico le tapaba la cara a la maestra 54 segundos en el teléfono y al cartero en el monitor | Tiene su hueco en la fila, y solo va al centro mientras dura la rueda |
| Los farolitos | El cartero le tapaba la cara al de los globos 9 segundos | Quien se orilla se pone al final de la plaza, por donde no pasa la fila |
| La calabiuza | La fila tapaba al músico, **y pisaba el brasero al dar la vuelta** | El músico, al final de la plaza; el brasero, la abuela y la panadera, metro y medio atrás |
| Diciembre y los primeros días de enero | El techo del portal tapaba al de los globos | Mientras está el portal, se corre a la izquierda (`momentos.js: EN_NAVIDAD`) |
| Los tamales, los estrenos, la limpia y el recalentado | En su sitio de Navidad, al de los globos lo tapaba otro | Cada una dice en `aparta` adónde se corre él ese rato, y en los tamales el cartero da un paso a la izquierda |
| Los elotes de agosto | El músico rozaba a la abuela | Un paso a la izquierda |
| El teléfono, solo en el reino | El espliego del frente tapaba a quien pasaba por la fuente | Mide un tercio menos: lo mismo que el maguey de hoy |

## La ronda de la meta
Al medirla salió algo peor, que ya estaba en `main`: al pasar de la fila a la rueda **se atravesaban**, hasta 1.6 m una cabeza dentro de otra. Ahora la rueda se reparte en el orden en que ya están en la fila, así que nadie se cruza. Gira hacia un lado, se para y vuelve, como las rondas de verdad, y cada quien acaba junto a su sitio. Los pasos van con lo que se anda, y los brincos se dan enteros. (`guiones.js: vaEnRueda`, `camina`, `brincos`)

![La ronda, cada medio segundo](../pulido-visual/655/la-ronda.webp)

Para abrirse en rueda bajan antes la patita con la que saludan: si no, la panadera se la metía en la cabeza a la abuela al girar.

## Lo demás
- **Las gotas cuelgan de los aleros.** Había una lista de sitios de cuando las casas eran otras, y algunas quedaban en el aire. Ahora salen del borde de cada tejado y de cada toldo. (`detalles.js: BORDES`)
- **Quien cuida el árbol riega de verdad** (solo en el reino): se acerca a una maceta con un retoño, inclina la regadera, cae el agua y mira el árbol. Antes regaba el aire.
- **El teleférico lleva una torre** (solo en el reino): con dos, una quedaba delante de la muralla. Las cabinas pasan a 0.3 m de lo más cercano; en el de hoy, a 0.4.
- **La rana del vado** estaba dentro de su piedra y solo se le veían los ojos. Ahora está encima. (`lago.js`)
- **Una dirección rara no rompe nada**: `?mundo=constructor` abre el valle de siempre.

## Cómo se comprueba
- `node valle3d/caras.mjs --todo`: quién le tapa la cara a quién, un minuto de cada escena. **Ahora también mira la fiesta de la meta** (`meta`), que antes no salía, y un día corriente de diciembre (`navidad`); los turnos de Navidad se miden con el portal puesto; y la calabiuza y los farolitos dejan de estar entre las excepciones. Siguen el desfile, las palmas, la hamaca y la abuela que reparte: ahí pasan en fila o van juntos. En diciembre sale además el cartero, que al cruzar la plaza pasa 6 segundos por delante del de los globos: va de paso, y se deja.
- `node valle3d/movimiento.mjs --fino meta=campamento calabiuza farolitos plaza`: nadie dentro de nadie.
- `node tests/el_reino.mjs`: con «Esenciales» y con «Ninguno», aunque se pida el reino, se ve el dibujo entero y no se baja nada del valle en 3D.
- Las seis fiestas grandes se miraron cada cuarto de segundo, 4 segundos cada una (Navidad, Semana Santa, agosto, los farolitos, los difuntos y la meta). Aquí, el primer segundo de cada una:

![Las seis fiestas grandes, cada cuarto de segundo](../pulido-visual/655/las-seis-fiestas.webp)
