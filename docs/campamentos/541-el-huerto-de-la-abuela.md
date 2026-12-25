# 541 · El huerto de la abuela

Idea 74 de [la próxima versión](../proxima-version.md). La abuela tiene un huerto cercado y cada mes da algo distinto. Una tarde al mes lo corta y reparte por la plaza.
Va al lado de la biblioteca y no detrás de su casa: ahí las casas lo taparían.

| Mes | Da | Mes | Da |
|---|---|---|---|
| Enero | Chiles | Julio | Ejotes |
| Febrero | Tomates | Agosto | Pipianes |
| Marzo | Rábanos | Septiembre | Chiles |
| Abril | La tierra descansa | Octubre | Güisquiles |
| Mayo | Se siembra | Noviembre | Tomates |
| Junio | Flor de izote | Diciembre | Rábanos |

- **El izote** florece con las primeras lluvias, de mayo a julio
  ([Universidad de El Salvador](https://revistas.ues.edu.sv/index.php/comunicaciones/article/download/1967/1831/5362)): por eso va en junio. El resto del orden es del valle, no de un calendario agrícola.
- **Qué día** (`app/static/en-el-pueblo.js: diaDelHuerto`): el primero, desde el 8, en que la tarde está libre: sin lluvia, fiesta, obra ni fecha especial. En mayo, desde el 3. Así la
  cosecha se ve siempre que se puede, y todos los aparatos eligen el mismo día. Si nadie tiene la tarde libre, se da por cortado el 15.
- **Cómo está** (`huertoDelDia`): `fase` 0, creciendo; 1, a punto, desde el 8; 2, ya cortado. Al fondo crece lo del mes siguiente, y la guía del güisquil trepa por la ramada de mayo a octubre.
- **El dibujo** (`valle3d/fuente/huerto.js`): `FRUTO` tiene cada fruto con el tamaño de la patita y se usa igual en la mata, en la patita y en el canasto. Todo el huerto es una sola
  malla y se rehace solo cuando cambia el mes o la fase.
- **La gente** (momentos `cosecha`, `siembra` y `reparte`): la abuela entra por el hueco de la cerca (`sube`, el mismo camino de la escalera del [540](540-la-obra-de-un-mes.md)). Los demás siguen en lo suyo.
- **La cámara** de la plaza va al huerto en la siembra y la cosecha, y vuelve para el reparto.

De paso, las caminatas de todos (`momentos.js: sal`) mejoraron en dos cosas: se rodea también a quien sigue parado en su sitio, y quien vuelve a una ronda que se mueve la alcanza a buen paso, sin correr.

Se puede mejorar: que lo cortado aparezca ese día en la mesa de las pupusas.
