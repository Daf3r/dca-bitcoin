# Duodécima expedición · La estación y el mirador

Continuación de la [undécima expedición](undecima-expedicion.md). Cinco campamentos con un libro de muestra y servidores locales desechables. El rendimiento de un teléfono con batería baja y las [comprobaciones en aparatos reales](pruebas-aparatos.md) se llevan por separado.

| Campamento | Cambio | Comprobación |
| --- | --- | --- |
| 211 · La estación | El tren llega una vez a la plaza y se detiene detrás de la fuente. Viajan tres pasajeros y un vagón de flores, café, maíz o regalos. El alero sigue protegiendo a la familia cuando llueve. | Visitar la plaza en febrero, marzo, agosto y diciembre. La animación termina en 4,8 s. Con los efectos desactivados se ve el tren ya en la estación. Al cambiar de parada se retira. |
| 212 · Postal del mirador | El botón de cámara de Constancia abre la ilustración. Se puede elegir día, ocaso o noche y encuadre cuadrado o panorámico. | Descargar las seis variantes. Las cuadradas miden 2048 × 2048 px y las panorámicas 2560 × 1440 px. Escape devuelve el foco y el modo discreto cierra el diálogo y oculta la cámara. |
| 213 · Huellas en la nieve | Medición de las posiciones candidatas para los tres osos. El instrumento solo se carga en la prueba. | Comparar las coordenadas de cada dibujo antes y después de girar la pantalla, con texto ampliado a 320 px. |
| 214 · Confirmación al volver | Si se cierra Anotar durante un envío incierto, el borrador pide revisar Movimientos antes de repetir la operación. | Retener una respuesta 201, cerrar la hoja y cortar la conexión. Recuperar, cambiar de cuenta, volver y descartar. Se conserva una sola compra en el servidor local. |
| 215 · Una hora en todo el valle | La torre, las ventanas y los faroles de la plaza ampliada obedecen a los turnos de la montaña. La elección manual se refleja en las dos vistas hasta el relevo de luz. | Comprobar la transición de las 17:00 a las 17:45, las 18:00 y las 18:15. Cerrar y abrir la plaza, cambiar el tiempo y pasar a la siguiente parada. |

## Qué se corrigió al recorrer la plaza

La vista ampliada encendía todo al cambiar el color del cielo. La montaña ya distinguía la iglesia, la calle y las casas. Ahora comparten el horario. Se conserva el dibujo al cambiar solo las luces para que el tren y los caminantes no vuelvan a empezar. Un cambio de luz o el modo discreto descartan el ajuste manual.

El tren ocupa el fondo. Se evita una segunda travesía delante de la familia, el reparto del pan y la fuente. El servicio ordinario va de las 6 a las 19 h. Se respeta el refugio de la lluvia y se dejan en silencio las jornadas de recogimiento. El dibujo usa los datos de estación y las señales del reloj ya presentes en el valle.

La postal reutiliza el guardabosques de la tarjeta. Su insignia cambia con las fiestas, la floración y la temporada de lluvias. El plano ancho revela una cabaña al otro lado del sendero. El exportador genera el SVG en memoria y lo convierte en PNG en el dispositivo. La prueba examina dimensiones, opacidad, paletas, ausencia de texto incrustado y metadatos, foco, ampliación y contraste. La ilustración queda separada del DOM de la tarjeta y de los movimientos.

## Cuánto busca la montaña

El diagnóstico ejecuta la función de colocación original y otra instrumentada con las mismas entradas. Se verificó igualdad en 15 dibujos completos. El número de intentos puede superar el de candidatos porque una posición puede evaluarse en varias zonas.

| Pantalla al inicio | Candidatos | Posiciones visitadas | Intentos | Borde | Texto | Apoyo | Sendero | Silueta |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 320 × 740 con letra ampliada | 5 402 | 5 477 | 5 520 | 438 | 2 391 | 2 574 | 0 | 99 |
| 390 × 852 | 6 000 | 6 073 | 6 125 | 0 | 2 376 | 3 625 | 0 | 103 |
| 1440 × 900 | 10 028 | 10 055 | 10 142 | 0 | 4 667 | 5 251 | 0 | 190 |

Los descartes por texto y por falta de apoyo dominan la búsqueda. A 1440 px, tras girar y volver, cambiaron los descartes por texto, apoyo y silueta a 5 122, 4 836 y 150. Se mantuvo la coincidencia entre ambos cálculos en cada dibujo. Una caché por ancho podría reutilizar posiciones incorrectas. Se conserva la geometría de producción. Estos conteos miden trabajo, no fotogramas por segundo.

## Un envío sin respuesta

La hoja abierta conserva la clave de idempotencia en memoria para un reintento manual idéntico. Si se cierra, esos datos dejan de existir. Antes de enviar se añade una marca al borrador. Al recibir la confirmación se retira el borrador. Si la respuesta se pierde, la siguiente apertura permite revisar y descartar o confirmar expresamente que falta anotarlo. El aviso se limita al tipo de operación afectado. La casilla se reinicia en cada apertura.

La marca indica incertidumbre. Dos compras legítimas pueden tener la misma fecha, importe y número de sats. Para ofrecer una confirmación concluyente después de cerrar haría falta una consulta autenticada de estado, acotada a la cuenta, que nunca vuelva a escribir por su cuenta. No se conservan claves de idempotencia en el almacenamiento persistente.

## Un dispositivo con dos autores

Antes de separar las cuentas, al cambiar de autor en el mismo navegador se recuperaba el importe de la primera persona. Cada autor recibe ahora su propio espacio de borradores al abrir la sesión. El identificador se deriva del registro del usuario, sin su nombre, y carece de permisos propios. La respuesta de la cuenta lectora se conserva intacta.

Con un solo autor se migra el formato anterior y se retira la copia antigua tras persistir la nueva. Con varios autores, incluidas las cuentas de escritura desactivadas, el formato antiguo queda sin atribuir en el dispositivo. Se omiten los borradores de siete días o más. Si el almacenamiento falla se usa la memoria de la pestaña. Esta separación evita la recuperación cruzada en la interfaz. Las personas con acceso al almacenamiento del navegador todavía podrían leerlo. En equipos compartidos conviene usar perfiles de sistema separados.

## Reproducción

Con las dependencias del repositorio y Chromium instalados, desde la raíz del proyecto.

```sh
node tests/duodecima_plaza.mjs
node tests/duodecima_postal.mjs
node tests/duodecima_confirmacion.mjs
node tests/diagnostico_duodecima.mjs
node tests/undecima_hoja.mjs
node tests/cuarta_envios.mjs
python tests/test_api.py
python tests/test_envios.py
```

Los tres recorridos funcionales de la duodécima están en el flujo de GitHub. El diagnóstico de geometría es manual. La variable opcional `CAPTURAS` indica una carpeta local para las imágenes de prueba. Los casos de escritura usan el servidor desechable, con dos cuentas ficticias en el escenario `autores`.

## Ideas para evaluar en otra salida

- **Andén en la sierra.** Coordinar un tren que sale de la montaña y llega al abrir la plaza en el mismo tramo horario. Comprobar con reloj simulado que no se vea en dos lugares y que la escena permanezca quieta sin efectos.
- **Pequeño observatorio.** Al tocar una estrella en el mirador de noche, destacar una constelación que exista en la Historia del libro. Mantener el modo discreto, el acceso por teclado y la postal libre de datos.
- **Nieve con menos búsquedas.** Descartar por adelantado puntos que no puedan tener apoyo. Comparar el resultado completo para varias semillas, rotaciones y letras antes de cronometrar en el aparato.
- **Consulta de confirmación.** Permitir comprobar el estado de una anotación sin repetir el envío. Probar dos compras idénticas legítimas y un cambio de autor. Tratar por separado la caducidad de los comprobantes y la de los borradores.
