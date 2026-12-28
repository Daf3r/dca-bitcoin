# 771 · Las cuentas al volver a abrir el libro

## Anotar y corregir

- Al recuperar una compra del Baúl se conserva el importe original, incluidos los decimales que la portada redondea para leerlos. Si la wallet está archivada, la hoja conserva el destino hasta que se elija uno disponible. Se puede reactivar en Tus datos con su misma historia.
- El promedio que se anticipa al anotar una compra usa el coste que queda invertido. Al fecharla antes de una venta se recalcula también cuánto coste retiró esa venta. El gráfico actualiza todos los puntos afectados y sigue la compra seleccionada al cambiar de posición.
- Al cambiar de día se renuevan las opciones del calendario y el límite superior. La fecha que ya había elegido la persona sigue en el borrador. En el gráfico, una cotización viva que llega con la fecha siguiente en UTC cierra el intervalo de hoy en El Salvador.
- Las compras extra quedan fuera del mínimo de tres habituales para mostrar el recordatorio semanal. Los días se cuentan por fecha civil y los aniversarios del 29, 30 o 31 llegan el último día del mes cuando ese día falta. La medalla y su contador usan el mismo criterio, también en el servidor.

## Vender sin borrar la historia

Historia guarda la primera llegada a cada sello. La montaña y Gráficos trazan el recorrido que falta con el saldo actual. Un regreso a la misma cima conserva la primera fecha. Cuando ya se vendió todo, el valor de lo que queda es cero y el resultado realizado sigue visible aunque falle la cotización. El lago espera a que vuelva el precio.

El Diario suma entradas y resta salidas durante siete días. Si el saldo bajó o quedó igual, el detalle permite ver ambos importes y el aviso del domingo dice «Movimientos en el libro esta semana». El teléfono bloqueado sigue sin mostrar cifras.

## Dos pantallas y un libro

La nota rápida, la edición completa y Deshacer usan los controles de [769](769-integridad-del-libro.md). Tras importar cualquiera de los CSV se vuelven a leer las tres listas. Un error al refrescar indica que se debe volver a consultar el libro, sin repetir la carga.

En un equipo compartido solo cuenta la actividad de la persona. Antes de comprobar una sesión vencida se cubre el contenido, se suspende la interacción y se oculta el título. Si otra pestaña renovó la sesión se puede continuar. El plazo de la respuesta se cuenta desde que salió la consulta. Una respuesta que tardó más que su propio plazo tampoco descubre la pantalla. Si expiró, vuelve la entrada. La casilla de la entrada lo dice: «4 h, o 1 h sin uso». Decidido por el dueño el 28 dic 2026, no se vuelve a preguntar.

## Pruebas

Las cuentas se comparan en `test_lib.mjs` y `test_api.py`. En navegador, `cuentas_al_guardar` cruza el cambio de año con el formulario abierto, `cambios_entre_sesiones` enfrenta dos ediciones y dos intentos de reposición, `copia_en_pantalla` recupera una wallet y carga los CSV a 320 píxeles, y `sesion_de_paso` separa las lecturas automáticas de la actividad y comprueba la cubierta durante una respuesta lenta.
