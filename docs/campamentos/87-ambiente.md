# Campamento 87 · Sonidos y visitas al valle

Para enviar el paisaje a otro teléfono sin dar acceso al libro, consulta [Compartir el valle](263-visitas-al-valle.md). El modo ambiental que se explica aquí funciona en la pantalla donde ya has iniciado sesión.

## Una tarde en la sala

Desde «Tu cuenta», abrir «Más ajustes de este aparato» y elegir «Modo ambiental». Se puede fijar como acceso rápido con el nombre «Paisaje». En modo TV, el botón «Modo visitas» aparece al tocar la pantalla o usar el mando. La dirección es `/ambiente` y requiere una sesión de la app.

El reloj conserva la hora de El Salvador y se desplaza unos píxeles para proteger la pantalla. El botón del sol y las flechas recorren ahora, alba, día, ocaso y noche. Solo se adelanta el paisaje durante la visita. El reloj se puede ocultar. La mirada de los osos, las luces del pueblo y la familia del primer plano cambian a lo largo del día. Los visitantes pueden encontrar al pequeño con el libro y la maceta, compartir pan con la familia o ver dormir a los osos al calor de la fogata.

Los controles se retiran en reposo. Un toque o una tecla los recupera. «Salir» vuelve al libro en un paso y Escape hace lo mismo mientras el navegador entregue esa tecla a la página. Algunos equipos reservan la primera pulsación de Escape para abandonar pantalla completa.

## Juego y sonido

Con el puntero, el dedo o el teclado se puede visitar la banderita de la cumbre, saludar a los osos, agitar el pino, tocar la campana, visitar las casas, levantar aves en las nubes y hacer saltar un pez en el lago. En el claro hay una visita a la familia y, de noche, una fogata. Cada reacción ofrece una frase accesible, también con movimiento reducido o sin audio.

El sonido se genera por Web Audio tras pulsar el altavoz. Se mezclan viento y agua filtrados, aves, lluvia, grillos y el crepitar de la fogata. La torre toca la campana. La cumbre y las festividades tienen su melodía. No se descargan muestras ni se guarda la preferencia. Al ocultar la pestaña, entrar en reposo, recargar o salir se corta el audio. Al volver, hace falta pulsar de nuevo el altavoz.

## Visitas del 89 · TV1

- La página usa los módulos de dibujo sin importar el estado privado, pedir la API o consultar el saldo. La montaña es igual para todas las cuentas. El título, la cumbre y la familia son independientes del libro. No hay avisos de compra, nombre de cuenta, iniciales, postales ni altura personal.
- Al recargar se conserva la dirección de visitas. El descanso nocturno y la hora comparten las reglas de la tele. Al dormir se detienen los fotogramas del motor, las animaciones del paisaje y los sonidos.
- El navegador requiere una notificación visible por cada envío push. Cuando el trabajador actualizado detecta una ventana de visitas solo muestra «Libro DCA», en silencio y sin detalle ni acción de compra. Al pulsar conserva la ventana de visitas. Los avisos anteriores y las notificaciones de otras aplicaciones siguen bajo control del sistema.
- La pantalla de visitas sirve para compartir el paisaje con la sesión abierta. No bloquea el dispositivo. Cualquier persona con acceso al mando puede salir al libro. Para una pantalla compartida conviene usar la cuenta de lectura.

## Prueba de salida

Se verificaron en Chromium el acceso desde «Tu cuenta» y TV, los controles, la recarga, las reacciones con el teclado y el tacto emulado, la salida en un paso y el modo de descanso. El test de visitas comprueba las solicitudes de recursos y la ausencia de contenido del libro. En la prueba del trabajador, una visita y una pestaña de libro abiertas a la vez recibieron un aviso sin detalle. No se envió ninguna notificación externa.

- 28 combinaciones con tamaños de 320 × 568 hasta 3840 × 2160, efectos completos o apagados y letra normal o máxima. Se comprobó que el centro de cada botón quedara libre y que el mando no chocara con el reloj. Se corrigió la zona de las casas junto al pino a 320 px. Cuatro pasadas de axe sin infracciones detectadas.
- 30 combinaciones adicionales con memoria de 2 GB simulada, seis tamaños habituales y cinco momentos del año entre el alba y la noche, incluida la temporada de lluvia y Nochebuena. Al emular la pestaña oculta se apagó el sonido.
- Se probó el reloj normal de la tele al pasar de 1920 a 1366, 1280 y de vuelta a 1920 px. Una reubicación que cruzara una cifra o una marca se aplica de inmediato. Las demás conservan la transición. Se reserva sitio para el acceso de visitas junto con el de salida.
- En el bloque completo `campamento 21B:` pasaron las 113 comprobaciones de navegador, también en 4K.

Estas pruebas verifican el estado del audio en el navegador. El volumen y la mezcla en altavoces físicos, un mando de TV real y la legibilidad desde un sofá quedan para la revisión con equipos. No se midió el consumo de energía de un panel real.
