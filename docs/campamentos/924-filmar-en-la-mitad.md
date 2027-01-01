# 924 · Filmar el valle en la mitad

Sin tarjeta gráfica, dibujar un cuadro del valle toma cerca de un segundo, y eso es el 95 % de lo que tarda una revisión en video. Guardar la imagen son 45 milésimas.

Las sombras y el agua se rehacen cada dos o tres cuadros. Por eso `rodar.mjs` dibujaba tres por cada uno que guardaba: los dos de antes, enteros, y nadie los veía. Ahora en esos dos se dibujan solo las sombras y el reflejo, y la pantalla no (`reloj-de-cine.mjs`: `__aciegas = 'fuera'`). `un-dia.mjs` hace lo mismo.

| Filmar 2.4 segundos de la tele | Antes | Ahora |
|---|---:|---:|
| Reino | 162 s | 97 s |
| Tortuga | 156 s | 102 s |

Unos 40 segundos de cada una son abrir el valle, que no cambia.

**Que el cuadro sea el mismo.** Con el reloj parado, el mismo instante dibujado de las dos maneras: 20 de 20 iguales, punto por punto, en el reino y en la tortuga, de viaje y ya en el lugar. Comparar dos corridas aparte no sirve: dos iguales ya salen distintas, porque no empiezan en la misma milésima.

**Lo que se probó y no entró.** Quitarle al navegador el límite de cuadros en `tomas_tele.mjs`: 47 segundos contra 42, dentro del ruido.
