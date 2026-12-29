# 770 · Anotar y volver al libro

El problema más delicado era que, tras escribir una cifra y sustituirla por una frase con una errata, Intro todavía enviaba la cifra anterior. También se podía anotar un traslado en el sentido contrario o pulsar Guardar al intentar abrir los detalles en una pantalla pequeña.

## La operación que se lee es la que se guarda

| Caso | Qué cambia | Cómo se comprueba |
|---|---|---|
| U01 | Mientras se lee o corrige una frase, el botón y el teclado esperan. El texto sigue a la vista si se estrecha la ventana. | Cambiar «20000 sats» por «50000 satss». Cero altas. Corregir a «50000 sats» y comprobar un único envío de 50.000. |
| U05 | Si se indican tres cifras, el precio que se deduce de los dólares y los sats debe cuadrar con el declarado. | Con 30.000 sats y 80.000 dólares por bitcoin, 30 dólares da error y 24 coincide en el aviso, la respuesta y Movimientos. |
| U06 | La nota de la frase se retira al borrarla y se recupera la nota manual anterior. | Quitar la nota pegando otra frase y con retrocesos. Comprobar el envío y el movimiento. |
| U13 | «De» y «desde» indican origen, «a» y «para» indican destino. Se comprueban ambos extremos, también al nombrar una billetera. | Devolver 5.000 de los 12.000 de Mi wallet. Quedan 7.000 allí y 29.578 en Quantfury. |
| U14 | El lector distingue un mes omitido de un cero escrito. | Rechazar 12/0 y 12/00 con y sin año. Conservar «el 12», enero y el 29 de febrero de un año bisiesto. |
| U03 | Tus datos usa las mismas compras, ventas y transferencias que Movimientos para calcular cuánto queda en cada billetera. Si faltan datos, se espera para archivar. | Comprar en una billetera y vender desde otra. Únicamente la que queda vacía se puede archivar. Repetir con la carga de traslados fallida. |

## Una hoja de la que se puede salir

- **U07 y U11.** Con Anotar abierta, el fondo queda inerte. Tab y Mayús + Tab recorren los controles visibles y habilitados. Si se abre una confirmación encima, el primer Escape cierra esa confirmación. Al girar, la hoja se desplaza lo justo para que se vea el campo activo por encima del pie.
- **U18.** El pie fijo es opaco también en colores forzados. La prueba coloca «Más detalles» debajo de Guardar, verifica el fondo y vuelve a poner la palabra a la vista antes de tocarla. Comprueba que se abran los detalles y que no haya altas.
- **U09.** Cada cuenta guarda la compra, la venta y el traslado en tres claves independientes del navegador. Antes, una pestaña podía guardar una copia atrasada de las otras fichas y borrar la nota recién escrita en otra pestaña. Al abrir un borrador antiguo se separan sus fichas y se respeta la caducidad de cada una. La copia común conserva el formato anterior y solo desempata el orden de apertura. Si dos pestañas editan el mismo tipo a la vez, prevalece la última escritura. La prueba retrasa una escritura de la compra hasta después de completar la nota de venta. Comprueba las dos notas al recargar y que una copia atrasada tampoco recupere un descarte.

## Qué se ve en cada pestaña

- **U02 y U08.** Al terminar el cambio de mapa se comprueba si se activó la cubierta durante el cierre de las nubes. El fragmento `#discreto` la conserva al llegar y al recargar. Un enlace 3D con efectos Esenciales muestra la foto del mapa elegido. Los enlaces al dibujo siguen abriendo el dibujo.
- **U10.** La preferencia del título se comparte en el aparato al cambiarla y se comprueba de nuevo al regresar a una pestaña. Cada una aplica su propia cubierta antes de mostrar importes. Si el navegador bloquea el almacenamiento, se conserva la preferencia en memoria.
- **U17.** En la tele, P pausa el álbum. Los atajos de Anotar y de búsqueda se quedan fuera. Al salir vuelve el foco al libro y P vuelve a cubrirlo. Se comprueba con ambas clases de cuenta y con un borrador pendiente.

## Cotización, Gráficos e Historia

- **U04.** El conversor acepta 1,50 y 1.50 como el mismo importe y conserva la agrupación en 1,500.00. Ante un signo negativo, un exponente o una mezcla de texto y números, conserva lo escrito, explica el formato y borra el resultado anterior.
- **U12 y U15.** La cotización se vuelve a colocar al cambiar de tamaño, incluso sin histórico. «Ver en Gráficos» enfoca el título del precio tanto por pestañas como en Todo junto, incluso después de consultar Valor.
- **U16 y U19.** Al abrir Año por año, Simular aportes o La red con el teclado se enfoca el título y Tab entra en la tarjeta. Al cerrar un comprobante o un gráfico ampliado tras girar, se comprueba si la fila o el botón de origen están a la vista. Sin giro se conserva el punto de lectura.
- **U20.** En una Historia estrecha se reserva espacio para el título de la cordillera en dos líneas. La prueba recorre los seis años con letra muy grande y compara los rectángulos de cada línea con cada cifra, incluida 65B, antes y después de mover la sierra.

## Al arrancar con el libro aún en camino

«Constancia» tiene nivel dos en el índice, también si «Próxima etapa» aún no aparece. Mantiene la letra y el foco. En la auditoría con avisos simulados, el dueño de un dispositivo nuevo espera la oferta antes de cerrarla. Así, aunque la carga tarde más de tres segundos, se examina la página prevista y el diálogo no tapa el botón «Más». Con lector se conserva el turno de bienvenida.

## Repetir los recorridos

Con las dependencias de pruebas instaladas en `tests` y el entorno de Python del libro activo, desde la raíz se ejecutan de uno en uno.

```sh
node tests/hoja_segura.mjs
node tests/portada_segura.mjs
node tests/lectura_segura.mjs
```

Los tres recorridos usan libros de prueba y Chromium. `CAPTURAS` permite elegir una carpeta para las imágenes. Se comprueban centros de controles con `elementFromPoint`, cambios de foco, importes y solicitudes al servidor de prueba. Los giros y los colores forzados se emulan en el navegador. El teclado virtual de un teléfono físico queda fuera de esa emulación.
