# 774 · Tres objetos del libro

El Diario guarda flores prensadas, en Anotar un carro señala adónde van los sats y en Historia se puede abrir una montaña de papel. Se usan en el dibujo, la foto y los mapas en 3D. El libro sigue funcionando si no se descargan las ilustraciones.

## Dónde probarlos

- **Resumen → El Diario del Libro → Herbario.** El pronóstico guarda dos hojas. En época seca se ve primero el maquilishuat y en la lluviosa, la flor de izote. Al compararlas, el izote queda a la izquierda y el maquilishuat a la derecha. Los nombres acompañan a las flores. El orden depende de `data-epoca`, incluso sin nota familiar. Abrir y cerrar conserva la fecha y el texto de la edición.
- **Anotar → Traslado.** A la izquierda está la billetera y a la derecha, la caja de Quantfury. Entre billeteras aparece un segundo bolsillo. Al invertir el recorrido, los objetos conservan su sitio. Los nombres de Entrega y Recibe se leen en ese orden aunque la flecha apunte hacia la izquierda. La miniatura carece de controles y queda fuera del recorrido del teclado. Para anotar el traslado hay que pulsar Guardar.
- **Historia → Álbum → Entre las páginas.** Separa las láminas para ver la orilla, el pueblo, la cumbre y el cielo. Al juntarlas vuelve a encajar el camino. El pliego conserva el año y las fechas del álbum. En la foto se pasa directamente de una posición a la otra.

Los dos pliegues son `details` con su propio `summary`. Se abren con un toque, Intro o la barra espaciadora. Las imágenes son decorativas. El texto contiene los nombres y las acciones. Los desplazamientos usan solo `transform`, se detienen al acabar el gesto y se omiten con movimiento reducido, sin efectos o en modo ligero.

## Del texto al envío

`trayectoTraslado` en `hoja.js` da los nombres, los identificadores y el sentido a la frase, el carro, el recibo y la petición. La billetera principal tiene el puesto 0 y una nueva queda a la derecha de las existentes. Entre dos billeteras se conserva a la izquierda la de menor identificador. La posición en la ilustración nunca decide de qué cuenta salen los sats.

Si faltan saldos, hay una frase a medio corregir o falta elegir un extremo, se esconde el recorrido. Al cambiar a mano el nombre de una cuenta nueva se retira la frase anterior. Después de crear esa cuenta se toma su identificador antes de enviar el traslado. El formato de la petición y la comprobación de envíos pendientes se conservan.

## Las maquetas

`valle3d/fuente/interiores.js` arma las seis variantes con Three. Cada hoja, carro o lámina se desplaza sobre su guía sin cambiar de escala. Una cámara ortográfica permite fotografiar las partes por separado y reproducir la misma traslación con porcentajes del encuadre. Las sombras propias se calculan en el estudio. En la aplicación solo se desplazan las partes rígidas, sin volver a calcular la iluminación.

| Tira de `app/static` | Filas, de arriba abajo | Desplazamiento |
|---|---|---|
| `foto-herbario.webp` | Guía, izote, maquilishuat | Cada hoja recorre el 22,5 % del ancho. |
| `foto-traslado.webp` | Bolsillo y caja, dos bolsillos, carro a la izquierda, carro a la derecha | El centro del carro pasa de −4 % a +4 % o al revés. |
| `foto-relieve.webp` | Tapa, cielo, cumbre, pueblo, orilla | El cielo y la orilla recorren el 9,375 % del ancho en direcciones opuestas. Las otras dos láminas recorren un tercio de esa distancia. |

Las tiras son independientes y se piden con la versión del libro cuando se muestra su sección. El presupuesto de las tres juntas es de 72 KiB y el de cada una, 32 KiB. El lector no necesita cargar Three, una animación de vídeo ni los archivos GLB para usar estos objetos.

## Repetir la comprobación

Con las dependencias de desarrollo de `valle3d` y `tests`, Chromium de Playwright y el entorno Python del libro activos, desde la raíz se ejecuta lo siguiente.

```sh
node valle3d/interiores.mjs /tmp/objetos-del-libro --revisar
CAPTURAS=/tmp/objetos-del-libro/pantallas node tests/interiores_libro.mjs
```

El estudio siempre genera las tres tiras y comprueba normales, triángulos, base y encuadre. Busca partes aisladas por sus cajas y comprueba que se unan en pantalla los tres tramos del camino al cerrar el libro. Con `--revisar` añade seis GLB animados, seis vistas por variante, siete instantes ilustrados y `medidas.json`.

En 31 puntos del recorrido comprueba la separación entre las piezas móviles y las posiciones tras volver a abrir cada GLB. Mide el apoyo de ambas hojas en sus guías, de las cuatro ruedas en la vía y de las ocho bisagras en el álbum. Las separaciones se miden en unidades de la maqueta y la proyección, en porcentajes del encuadre.

Antes de sustituir las tres tiras de `app/static`, revisar los seis lados y los extremos de cada recorrido. Si se mueve la cámara o se cambia la longitud de las guías, actualizar también los porcentajes de `styles.css` a partir de `proyeccion`.

La prueba del libro usa cuentas ficticias en Chromium. Recorre el teclado, la pantalla táctil emulada, los colores forzados, el movimiento reducido, el texto, las fechas y cuatro traslados. Comprueba qué imágenes se piden, el foco y las superficies visibles y contrasta recibos y solicitudes con las respuestas del servidor local. También ejecuta las comprobaciones automáticas de accesibilidad de axe sobre los tres objetos.
