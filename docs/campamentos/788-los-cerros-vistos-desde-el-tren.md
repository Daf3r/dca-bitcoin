# 788 · Los cerros vistos desde el tren

Los picos blancos del valle aparecían también en el reino al mirar el tren, el jardín, el nido y el teleférico. Se veían a plena luz, con los faroles y con los adornos de diciembre. Cambiar el reino en 3D dejaba intactas esas vistas.

## La franja tiene su propia cámara

Las fotos del [paseo](519-la-ida-y-la-vuelta.md) tienen dos orígenes. El faro y el molino actuales se retratan desde el mapa. Los cuatro lugares anteriores a ese paseo se siguen haciendo en `valle3d/lugares.mjs`. Su cámara ortográfica recorre seis tramos consecutivos de 18 metros. En `fuente/lugares.js`, la sierra del fondo añadía los mismos ocho picos y la misma nieve a los tres mapas.

Ahora la franja pregunta a `confines.js` por su horizonte, igual que el mapa pregunta por sus [castillos en la bruma](659-el-paisaje-del-reino.md). El reino reutiliza las cuatro construcciones de `VISTAS`, su piedra, sus cubiertas y sus ventanas encendidas. Deja dos collados para el sol y la luna. Las lomas se unen de nuevo a los 108 metros.

| Parada | Lo que se ve a lo lejos | En la app |
|---|---|---|
| Paso del pinar | Castillo sobre el vapor del tren | [Día](../../app/static/reino/foto-lugar-tren-dia.webp) · [Noche](../../app/static/reino/foto-lugar-tren-noche.webp) |
| Jardín de cristal | Torres y un puente roto de tres arcos | [Día](../../app/static/reino/foto-lugar-cristal-dia.webp) · [Noche](../../app/static/reino/foto-lugar-cristal-noche.webp) |
| Nido de nubes | Atalaya a la derecha de la bandera | [Día](../../app/static/reino/foto-lugar-nido-dia.webp) · [Noche](../../app/static/reino/foto-lugar-nido-noche.webp) |
| Teleférico | Tres torres por encima de la línea del cable | [Día](../../app/static/reino/foto-lugar-cabina-dia.webp) · [Noche](../../app/static/reino/foto-lugar-cabina-noche.webp) |

En la primera prueba las bases de las torres bajaban por la cara visible de la loma. En la segunda, la ladera alcanza su altura 1,4 m antes del borde bajo cada edificio. Ese rellano se funde en la pendiente a ambos lados. Los seis pilares del puente, incluidos los dos sueltos, apoyan en él.

## Las visitas y las firmas

El retrato de los tres osos tiene menos cielo que la postal cuadrada. Al proyectar en la foto de visita las mismas obras, el borde cortaba unos 53 px de la atalaya del nido. En los otros tres lugares sólo asomaban de 3 a 7 px de algunos cimientos.

Con `VISITA=1`, los rellanos del tren, del puente y de la cabina suben 30 cm. El puente roto se queda entero detrás del jardín y la atalaya del nido se ve más pequeña. La punta conserva espacio al recortar los 12 px de arriba para la firma. Los osos quedan a la misma distancia, en las mismas poses.

## Cuánto se vuelve a cargar

El relieve se genera al tomar las fotos. Se conserva el tamaño de cada imagen y se sustituye su archivo en `app/static/reino/`. Se sigue pidiendo la foto que corresponde a la hora, al mapa y al adorno del día por el mecanismo del [656](656-el-dia-del-cambio.md).

Se miraron 46 fotos y se sustituyeron 41. La visita al jardín y las firmas de día y noche del jardín y el molino conservan su archivo. La parte que llegaría a cambiar en ellas mide como máximo un 0,28 %.

| Imágenes sustituidas | Tamaño | Antes en bytes | Después en bytes |
|---|---|---:|---:|
| 32 vistas, cuatro lugares, cuatro luces, con y sin Navidad | 600 × 567 | 738.682 | 728.660 |
| 3 visitas, tren, nido y cabina | 1.544 × 788 | 302.696 | 300.864 |
| 6 firmas, estación, mirador y faro a dos horas | 960 × 480 | 270.630 | 266.664 |
| **41 en total** | | **1.312.008** | **1.296.188** |

Son 15.820 bytes menos en el conjunto. En cada parada se sigue pidiendo una foto. En una compilación aislada respecto a `145b4015`, el código y la malla del reino pasaron de 162,788 a 162,844 KiB gzip por encima del valle. La diferencia creció en 57 bytes y sigue bajo el tope de 168 KiB. Los dos `.bin` y los módulos que se cargan aparte quedaron iguales.

La altura de cada cresta depende sólo de la posición horizontal. Al montar las tres lomas se calcula 4.503 veces en lugar de 202.635, con los mismos 396.000 triángulos de terreno. La costa, las cámaras y las figuras del primer plano se conservan.

## El letrero al pie de la vista

Al recorrer las paradas sin 3D se veía el nuevo horizonte, pero el alero verde tapaba los 55 px inferiores de cada foto. En 320 × 640 eso cubría un tercio de la imagen. Al girar un teléfono a 568 × 320 faltaba sitio para las dos tablas y el buzón junto al saldo.

Ahora el letrero empieza donde acaba la foto. La primera fila de la cuadrícula deja sitio para las dos tablas y los botones, y la imagen se ajusta a ese alto con la proporción original. En un teléfono corto y apaisado ocupa la columna de debajo del saldo. Así el otro lado queda para el letrero. En una pantalla cuadrada se usa la disposición vertical.

`MUNDO=reino PARTE=foto node tests/orilla_viva.mjs` mide el borde de la imagen, su proporción y el sitio que queda hasta el saldo y los botones. Comprueba también las dos caras del letrero con letra al 125 % al girar entre 568 × 320, 320 × 568, 640 × 640, 844 × 390 y 320 × 640.

## Cómo repetirlo

En Bash, desde `valle3d/`, con las dependencias de las herramientas de fotografía. Se trabaja en una carpeta temporal. Las fiestas y las estaciones sirven al paso que recompone las cabeceras de los meses en `fotos.py`.

```bash
tomas=$(mktemp -d)
revelado="$tomas/webp"
mkdir "$revelado"
horas=amanecer,dia,atardecer,noche
lugares=tren,cristal,nido,cabina
MUNDO=reino node lugares.mjs "$tomas" "$horas" "$lugares"
MUNDO=reino NAVIDAD=1 node lugares.mjs "$tomas" "$horas" "$lugares"
MUNDO=reino VISITA=1 node lugares.mjs "$tomas" "$horas" "$lugares"
for hora in dia noche; do
  MUNDO=reino VISITA=1 HORA="$hora" node lugares.mjs "$tomas" "$horas" faro,molino,tren,cristal,nido
done
cp ../app/static/foto-fiesta-*.webp ../app/static/foto-estacion-*.webp "$revelado"
MUNDO=reino FOTOS_A="$revelado" python3 fotos.py "$tomas"
MUNDO=reino FOTOS_A="$revelado" python3 fotos-sellos.py "$tomas" lugares
```

En las firmas entran también el faro y el molino de la franja. La opción `lugares` de `fotos-sellos.py` permite revelar esos recortes sin repetir el calendario ni los demás sellos. Sólo se trasladan las vistas, visitas y firmas que cambian visualmente según `todas.py`, con más del 0,35 % de píxeles que varían en más de 26 niveles de algún canal.

## Comprobaciones

- `node tests/cerros_reino.mjs` compara la banda del horizonte en las 32 postales de las cuatro paradas, las tres visitas y las seis firmas. Alinea primero el valle y el reino, que guardan las fotos a distinta escala. En las tres mallas de terreno mide la junta entre los dos extremos. En el reino lanza un rayo vertical por cada una de 14 torres y seis pilares hasta atravesar su cimiento.
- En cada una de las dos variantes del reino se midieron también los 156 puntos distintos del conjunto de cimientos. La menor profundidad se quedó en 18 cm. Las torres, la muralla y los pilares se apoyan en la misma cota de su respectivo rellano.
- En las cuatro tomas diurnas en PNG, a 880 × 830, ningún píxel de la mitad inferior varía más de 26 niveles en un canal. El máximo es de 22. La compresión con pérdida de las WebP vuelve a repartir detalle por toda la imagen.
- En el reino se recorrieron con el teclado los cuatro destinos sin 3D a 320 × 640, 390 × 844, 844 × 390 y 1.440 × 900. En los 16 casos se verificaron el foco, el nombre que se anuncia, la separación del saldo y la igualdad entre la foto servida y la de su carpeta.
- `node tests/la_malla.mjs` sobre la compilación actualizada comprueba el tamaño de cada mapa con sus mallas incluidas.
