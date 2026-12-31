# La cámara del tiempo

Boceto privado de TV, separado de la aplicación y de la propuesta #294. Los tres paisajes cuentan el mismo recuerdo de **un libro de ensayo**.

## Cómo verlo

Descomprime el paquete y abre un HTML en un navegador de escritorio con WebGL 2. Cada archivo contiene su mundo y la tipografía. Funciona sin conexión. El primer arranque puede tardar mientras se construye el paisaje.

- En `valle.html`, la cámara llega a la cabaña entre un pino, flores y tejas de barro.
- En `reino.html`, el mago saluda junto al libro. La inscripción azul y dorada queda frente a la muralla y la cascada.
- En `remiendo.html`, el Remendado cose la montaña con hilos de colores. La tabla cuelga del puente dorado.

El viaje de 40 segundos se repite para poder compararlo. Toca la imagen o pulsa espacio para pausar o reanudar. Las flechas avanzan o retroceden cinco segundos, R vuelve al principio y F cambia a pantalla completa. Con movimiento reducido, la escena se abre detenida en el saludo. Al ocultar la pestaña se suspende el viaje.

Por defecto se dibuja a 1920 × 1080. Para probar a 1280 × 720 con el detalle del teléfono, añade `#ligero` al final de la dirección del archivo. El reproductor limita el avance a 30 fotogramas por segundo. En equipos lentos alarga la visita para evitar saltos bruscos.

## De dónde sale el recuerdo

El **14 de enero de 2026** una compra de ensayo alcanzó el primer campamento. La tabla dice «Llegaste al primer campamento». El presente del ensayo es el **12 de diciembre de 2026**. El atardecer sirve para distinguir el pasado. La hora exacta de la compra se desconoce.

Para elegir el día se pidió un hito de `historia`, una compra en esa fecha y la confirmación de que el día anterior aún faltaba para llegar. Se usó la misma escala para calcular las dos posiciones de Tú con `satsEn`, `escalaMontana` y `altitud`. El calendario cambia con `otroDia`. Los faroles siguen las semanas que ya existían a cada fecha.

Al quitar la compra de enero o sustituirla por una venta, el 14 dejó de ser elegible. También se descartó ese día con el libro vacío, con las compras previas al campamento o al situar el presente en el propio 14.

Los archivos solo incorporan las dos fechas, el texto, las posiciones relativas y los indicadores semanales del escenario de prueba. Se excluyen los movimientos individuales, los importes y los datos personales. El navegador tiene bloqueadas las conexiones de red y el calendario usa preferencias vacías.

## El viaje

| Tiempo | Acción |
| --- | --- |
| 0 a 4,6 s | Partimos de hoy. La cámara baja al inicio del sendero mientras se apaga la luz actual. |
| 4,6 a 18 s | El paisaje se viste de enero. La luz recorre el sendero hasta la posición de Tú en esa fecha. |
| 18 a 32 s | La tabla termina de girar y el oso saluda. La cámara sigue moviéndose despacio mientras se lee. |
| 32 a 40 s | La cámara sube. Con el personaje fuera del encuadre regresa el presente y se recupera la vista inicial. |

La cámara vuela dentro del mundo 3D. Se aprovechan el oso de la aplicación y las piezas del letrero de TV de cada mapa. La fecha y la frase tienen tablas distintas. En los dos cambios de calendario la cámara se detiene medio segundo. El último fotograma de la fecha anterior se disuelve sobre la escena viva para suavizar el cambio de ropa y de adornos.

En el primer encuadre del Valle, un pino y una roca tapaban el final de la frase. Abrir el plano permitió leerla entera y reconocer la cabaña. En el Reino se separaron el bastón del mago y el farol. Dos zócalos de piedra anclan las patas a la pendiente en ambos mapas.

En el Remendado los postes atravesaban el camino. El tablero cuelga del quinto y el decimotercer eslabón del puente. Para despejar la boina se muestra al oso al 81,2 % de su tamaño durante el recuerdo. La figura conserva las proporciones y su lugar en el sendero. Recupera el tamaño habitual antes de volver a entrar en plano.

## Para una futura integración

El HTML ensaya una sola visita. Estas prioridades quedan como propuesta para la TV de la aplicación.

- Reservar un turno de 40 segundos cada diez minutos. Omitirlo si falta un movimiento que acredite el hito. Una compra nueva tiene prioridad. Al volver se consulta de nuevo el libro para mostrar el estado actual.
- En Visitas se omite la selección de recuerdos. Si se activa durante el viaje, retirar fecha, frase y progreso, descartar el fotograma guardado para el fundido y mostrar directamente la escena pública. De noche mantener el descanso.
- Mantener la deriva continua de cámara al entrar y salir para evitar imágenes fijas y saltos. Respetar el movimiento reducido.
- Conservar la vista 2D de la aplicación cuando falte 3D. El archivo independiente necesita WebGL 2.
- Diseñar y validar un encuadre para cada hito adicional. Este boceto solo cubre el primer campamento.
