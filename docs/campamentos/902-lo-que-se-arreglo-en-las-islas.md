# 902 · Lo que se arregló en las islas

La revisión que quedaba pendiente del [900](900-islas-del-cielo.md): lugar por lugar, con las herramientas de [LEEME](../../valle3d/LEEME.md) y las pruebas que ya recorrían los otros mapas. A la tripulación no se le tocó ni el aspecto ni los gestos.

| Qué se veía | Qué se hizo |
|---|---|
| Al gato de la cabaña le quedaba el torno encima | Va delante, en el borde de las tablas, y baja al pasto: `islas/mundo.js: GATO` |
| Un árbol crecía alrededor del palo de las velas | Se corrió: `SEPARA_RAICES` |
| Las flores del borde quedaban en el aire donde el suelo baja | Siguen el suelo: `islas/milpa-plano.js: alBorde` |
| El dibujo de adoquines se colaba debajo de la madera de la plaza | La plaza es de tablas y nada más: `islas/suelo-plaza.js` |
| En la parada de los barriles, el osezno metía la patita detrás del farol y el canal parecía un charco cerrado | Se corrió el osezno, y el canal llega hasta el lago: `islas/barriles-y-nubes.js` |
| Tres pinos tapaban a la maestra en la obra y en la inauguración, y al osezno en la siembra | No crecen ahí: `islas/milpa-plano.js` |
| El pasto tapaba una esquina de la tierra del huerto | El huerto, un metro más cerca del camino: `islas/mundo.js: HUERTO` |
| Tres faroles de la subida quedaban detrás de un pasamanos o de un poste | Van del otro lado del camino: `islas/postes.js: DEL_OTRO` |
| Una cabina del teleférico pasaba a 24 cm de la loma | El cable cuelga menos: `islas/teleferico.js: carro` |
| Entre las tablas y la popa de los techos con forma de casco se veía el valle por una rendija | La popa sigue la misma curva: `islas/casas.js: popa` |

## Qué se miró
- **Las 105 escenas de la plaza**, de día, a media llegada y ya puestas (`hojas.mjs`): nadie encima de nadie.
- **Cómo se mueven**, cuadro por cuadro (`movimiento.mjs --fino`), en las islas y en el valle: los vecinos dan lo mismo en los dos, y los tres momentos del puerto salen sin un aviso.
- **La subida entera** (`MUNDO=islas node tests/la_subida.mjs`): los 70 faroles y la cara de «Tú» se ven desde el monitor y desde el teléfono; ni el globo ni las cabinas rozan nada.
- **Por dentro** (`tests/islas_del_cielo.mjs`): las manos y los útiles de la tripulación, sus tres visitas, la orilla que llega de una vez y la cámara de cada rincón.
