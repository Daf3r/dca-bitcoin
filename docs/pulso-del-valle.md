# Pulso del valle

Los campamentos 216 a 218 continúan la [duodécima expedición](duodecima-expedicion.md). Las cuatro entregas suman 26 campamentos, del 193 al 218. Las comprobaciones físicas de la novena siguen en su propio registro.

## 216 · El tren de los bloques

En Gráficos, la rueda motriz señala los minutos desde el último bloque, hasta diez. Al subir la altura con la tarjeta a la vista se mece la campana, sale vapor y el maquinista saluda. El dibujo se carga al visitar Gráficos con nodo. Si falla la ilustración siguen disponibles el reloj, los bloques y las cifras.

El viaducto recorre una hora de izquierda a derecha. Las muescas sitúan las marcas de tiempo de los bloques. Un vagón puede llevar varios si están muy cerca. La placa del techo dice cuántos lleva y la luz señala el bloque de mayor altura. Tocar la franja o pulsar Intro despliega las horas locales hasta el segundo. El nodo envía las marcas en orden de altura y admite hasta dos horas de adelanto. Esas marcas se dibujan en el extremo derecho y se leen sin redondear en el detalle.

Debajo, los vagones de carga representan los bloques propuestos. Su nivel indica ocupación y la cifra inferior es la comisión mediana. Las tres tarifas se pueden convertir en sats escribiendo un tamaño virtual de 1 a 1,000,000 vB. El cálculo redondea hacia arriba. Por ejemplo, para 140 vB y 2 sat/vB se estiman 280 sats. La estimación no garantiza un plazo. El dato escrito vive en el campo y no se envía a ningún servidor.

## 217 · Saludos en la estación

Al frenar el tren se asoman tres viajeros. El primero levanta la pata y la familia contesta en tres tiempos. El gesto termina solo y conserva la versión quieta con movimiento reducido. El anuario y las postales mantienen sus propias poses.

## 218 · Saldo y cotización

La cotización queda junto a la cabecera con fuente, antigüedad y variación diaria cuando hay histórico. El saldo conserva el contador y el cambio entre sats, BTC y USD. El pequeño aro representa la parte recorrida desde el hito anterior. Al tocar la distancia restante se abre el detalle de la próxima etapa.

Desde tres compras, la franja de escritorio enlaza el costo promedio con su gráfico, la racha con Constancia y las compras con Movimientos. Los controles conservan el foco al repintar y esperan a que los destinos estén disponibles. El modo TV conserva su composición.

En teléfonos de poca altura se reservan dos líneas para el valor y la variación. Así se conserva el espacio para el oso en la nieve y para la inscripción de luna llena. Al girar el teléfono, la cifra deja sitio al borde y la flecha de la unidad. En horizontal hasta 410 px de alto, el saludo comparte la línea de la cuenta si cabe. En los teléfonos más estrechos la meta lleva un fondo translúcido para leerse sobre los cultivos. La sierra conserva la entrada animada con un recorrido de 4 a 18 px según la altura disponible.

## Comprobación local

Desde la raíz, con las dependencias de prueba y Chromium instalados, usar un libro ficticio.

```sh
node tests/pulso_valle.mjs
node tests/duodecima_plaza.mjs
node tests/pulso_resumen.mjs
```

- Pulso se comprueba a 320, 390, 760 y 1440 px, con ambas apariencias y roles. La prueba incluye cola sin tarifas, sincronización, desconexión, nodo ausente, hora vacía, millón de bloques y tamaños virtuales inválidos. En la muestra de 390 px hay ocho bloques y seis vagones. El horario conserva las ocho marcas.
- La estación se visita con flores, café, maíz y regalos. Se comprueban la lluvia, el horario de luces, el reposo y que los gestos se ejecuten una vez.
- Resumen se revisa a 320, 390, 430, 1280 y 1440 px. Se prueban las tres unidades, 1,000 BTC ficticios, estados de cotización, accesos por teclado, letra ampliada, cubierta discreta y axe.
- La prueba de Resumen gira el teléfono de 320 px a 568 × 320 con letra muy grande. La cifra y la unidad deben compartir renglón y la próxima etapa debe quedar por encima de la barra en las tres unidades. Los bloques de `tests/test_ui.mjs` sobre teléfono acostado, valle vivo y osos polares comprueban también el botón de Anotar, el grabado bajo la luna y el espacio de la familia en la cima.
- En el campamento 73 de `tests/test_ui.mjs`, a 844 × 390, se congela la sierra en su posición más baja al abrir. Antes de ajustar la entrada, el llano ocultaba los vagones en los tres puntos de control del puente. Ahora los tres quedan a la vista desde el primer fotograma.
- Las pruebas de Chromium no miden la batería de un iPhone ni sustituyen una sesión con un lector de pantalla físico.

## Propuestas posteriores

Desarrollo y pruebas en la [decimotercera expedición](campamentos/219-decimotercera-expedicion.md).

- 219 · Comparar el costo de la primera visita a Gráficos en un teléfono real y en escritorio, incluida la red lenta. Separar el dibujo del calendario, el viaducto y los gráficos.
- 220 · Ensayar un recorrido por las horas del viaducto con mando y lectura por voz. Comprobar marcas repetidas, horas adelantadas y cambios de día antes de ofrecer más controles.
- 221 · Estudiar un regreso al punto de partida tras usar los accesos de Resumen. Conservar el período de Gráficos y los filtros de Movimientos cuando el usuario vuelva.
