# Séptima expedición · Un día en seis obras

12 de diciembre de 2026 · Esta rama, `rediseno/galeria-del-valle`, parte de la [sexta expedición](sexta-expedicion.md) presentada en el [PR 158](https://github.com/Daf3r/dca-bitcoin/pull/158). Los campamentos 154 a 162 abarcan la galería y las banderas. La [cuarta](cuarta-expedicion.md), la [quinta](quinta-expedicion.md) y la sexta mantienen tres pruebas físicas pendientes, descritas en [Pruebas en aparatos](pruebas-aparatos.md).

## Un recorrido corto

En Historia, abre **Constelación** y pulsa **Dibujar una constelación**. Une tres estrellas o elige **Más brillantes**. El aro rodea la estrella que estás mirando. El total solo suma las estrellas unidas. **Guardar cielo sin cifras** descarga el dibujo en el aparato.

Pulsa **Otra obra** y elige **Partitura**. Queda marcada la figura del día de la estrella. Abre **Tocar a dos voces**, delimita un fragmento y escucha **Eco**. La primera melodía sigue el precio del bitcóin. La respuesta sigue los sats de esas mismas figuras. **Otra obra** permite encontrar ese día en la manta o volver a las estrellas.

En Resumen, toca una bandera. Las flechas recorren los campamentos visibles. Al llegar a uno con fecha, **Revivir la llegada** abre la película detenida en ese día. Al salir, el foco vuelve a la bandera correspondiente.

## Campamentos

| N.º | Lugar | Cambio y criterio de comprobación |
| --- | --- | --- |
| 154 | Atril | «Suena» identifica el avance. «Ver selección» mantiene la compra elegida aunque la música pase a otra pauta. El lector recibe los avisos de inicio y fin. |
| 155 | Tronco | El árbol crece con el tiempo, gana ramas en meses con compras y cambia de estación. Muestra hasta doce frutos por las compras extra del mes. La ficha conserva el número exacto. La barra y «Mes con más sats» vuelven al anillo mensual o anual correspondiente. |
| 156 | Constelación | Se puede dibujar, deshacer y elegir hasta siete estrellas de mayor importe. Repetir un punto no duplica sats. La postal SVG conserva la forma y los tamaños relativos, sin importes escritos, nombres, fechas ni notas. |
| 157 | Piedras | Elige un cuarto, la mitad, tres cuartos o el total de lo comprado. La primera piedra que cruza esa marca queda iluminada. La compra bruta y el saldo son medidas distintas. Cada grupo de hasta diez piedras levanta un mojón para que se distinga el volumen. |
| 158 | Manta | El hilo enlaza semanas con compras, incluso al cruzar el año. Se puede tejer una racha, recorrer las demás o visitar un hueco. Una trama de hasta 45 semanas se desplaza con el cursor. Los totales abarcan la racha entera. |
| 159 | Estratos | Dos muestras comparan compras, ventas o saldo. La diferencia se calcula restando la izquierda a la derecha. El oro ya forma parte de las compras. Si hay un único mes, se compara con el inicio del libro. |
| 160 | Partitura | La ventana admite de una a dieciséis figuras de la pauta actual, con voces de precio y sats por separado o consecutivas. Solo suena al pulsar. Se detiene al cambiar de voz, mover los extremos, ocultar la página o cerrar. |
| 161 | Banderas | Un oso recorre la pendiente según el avance hacia esa bandera. Al llegar, una escena con el grabado da acceso a la película, al libro de cumbre y a los mensajes según los permisos existentes. Sin fecha conocida no hay salto a la película. |
| 162 | Otra obra | Una misma fecha viaja entre las seis representaciones. Cuando hay varias compras en una pieza se sigue el primer día de compra, o el día que ya se estuviera siguiendo si está en el intervalo. Si hay varias compras ese día, se ilumina la primera pieza que lo contiene. |

## Límites y cuidados

- Los talleres se cargan al abrir el primero, con la misma versión de archivos que Historia. Se reutilizan los grupos de cada obra, incluidos los años, semanas, meses y piedras que reúnen varias compras.
- La actividad de cada taller dura hasta su cierre. Escape descarta el recorrido y conserva la selección de partida. El botón de regreso lleva la selección a la obra. Los controles de teclado ofrecen las acciones de toque.
- El dibujo descargado revela la forma y la distribución relativa de las estrellas. Conviene revisarlo antes de compartirlo. La aplicación no lo envía a un servidor.
- El refugio se crea bajo demanda y se retiran sus dibujos al cerrar. El prado del lago deja sitio al agua incluso mientras cambia el tamaño de su contenedor. Se conservan las animaciones y el ajuste de efectos.
- Las herramientas de la galería se abren en Historia. La sala de TV mantiene su navegación propia. El mando real sigue en el protocolo de aparatos.

## Repetir las comprobaciones

Con el entorno de pruebas de la aplicación y Chromium instalados, desde la raíz del repositorio se puede ejecutar lo siguiente.

```sh
node tests/septima_galeria.mjs
node tests/cuarta_galeria.mjs
node tests/quinta_pauta.mjs
BLOQUE='banderas con historia' node tests/test_ui.mjs
BLOQUE='campamento 13C' node tests/test_ui.mjs
BLOQUE='campamento 15A:' node tests/test_ui.mjs
BLOQUE='campamento 19:' node tests/test_ui.mjs
```

La prueba de la séptima usa tres libros desechables. Comprueba el foco, los permisos, las medidas en pantallas estrechas, los anuncios de la partitura, la lectura de la postal fuera del libro y el viaje de una fecha. Incluye un perfil de lectura de 320 px con 5.000 compras, contraste alto, letra muy grande y efectos desactivados. El emulador no acredita el rendimiento físico.

La [octava expedición](octava-expedicion.md) continúa en las obras de entrada, el Diario, el certificado, los comprobantes y el rendimiento.

## Ideas para una próxima salida

Los campamentos 151 a 153 siguen descritos en la sexta. Estas dos propuestas quedan abiertas.

| N.º | Idea | Qué probar primero |
| --- | --- | --- |
| 163 | El cielo en la tele | Mostrar el dibujo elegido sin cifras y seguir sus líneas con el mando. Revisar el aumento, la pausa y el regreso a la sala sin guardar el trazo. |
| 164 | Una llegada en dos estaciones | Comparar el paisaje del día de llegada con el de hoy desde la bandera. Distinguir el calendario de la ilustración y los datos históricos disponibles. |
