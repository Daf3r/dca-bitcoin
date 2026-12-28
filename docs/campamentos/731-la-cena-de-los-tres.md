# 731 · La cena de los tres hermanos

> **Desde el [764](764-la-cumbre-para-cinco.md)** cenan cinco: Puppy sirve de pie, baja al tablado y come con el más chico. La tabla y las fotos de aquí son de cuando eran cuatro; sigue valiendo lo demás.

Todos los días de **18:47 a 19:20**, antes del cuento, Puppy les sube la cena a los tres osos de la cumbre. Los que no, en el [734](734-cuando-sale-puppy.md).

![La cena en el valle](../pulido-visual/el-peluche/cena.webp)

| Desde las 18:46:48 | Qué pasa |
|---|---|
| Un minuto antes | Sale de detrás de las casas con la charola y entra por la bodega |
| 2 s | Los tres se arriman, uno detrás de otro, y se abre la trampilla |
| 4 s | Sube la escalera, pisa la nieve y se sienta en la almohada del chiquitín |
| 14 s | Reparte: de la charola al chiquitín, de él al guía y del guía al de la camisita. Después, el suyo |
| 27 s | Comen los cuatro, cada quien a su paso |
| El último medio minuto | Le devuelven los tazones por el mismo camino, se levanta y baja |

- **El reparto va de mano en mano** porque así están sentados: nadie estira el brazo por delante de otro. Cada tazón recorre la fila hasta su dueño.
- **El final es el principio al revés**, menos la vuelta que da para bajar de frente.
- **Los tazones se vacían** mientras comen y llegan a la charola ya vacíos.
- **En los tres mapas es la misma**: los sitios se cuentan desde la manta y la trampilla de cada uno. En el reino la trampilla queda más lejos y todo lo que sigue se corre ese segundo de más (`MAS`). En el remendado llega derecho desde el paso de cebra.
- **Es un rato más de los tres**: `cenan`, en `hermanos-3d.js: ratosDe` y en `tres-lugares.js: RATOS`. Con `/?hermanos=0` no hay cena, y tampoco cocina.

| Reino | Mundo remendado |
|---|---|
| ![](../pulido-visual/el-peluche/cena-reino.webp) | ![](../pulido-visual/el-peluche/cena-remiendo.webp) |

## Cómo se mira
```bash
node valle3d/movimiento.mjs --fino cena                                              # con MUNDO=reino o MUNDO=remiendo, los otros
node valle3d/hermanos.mjs salida.png --hora 18:46:51 --cada 2.3 --n 12 --entero
```
Ojo: `cena` es también el momento de la Nochebuena en la plaza (`fin-de-ano.js`). En `--fino`, `cena` es la de los tres.
