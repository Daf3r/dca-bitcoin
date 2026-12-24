# 583 · Flores y Palmas

Idea 30 de [la próxima versión](../proxima-version.md). En mayo, como en Panchimalco: palmas cargadas de flores, en procesión desde la iglesia hasta el pie de la montaña.

## La fecha, comprobada
Es **el primer domingo de mayo**, con la procesión a las tres de la tarde [1] [2]. En 2024 y 2025 cayó en el primero; en 2026 fue el domingo 10, porque el primero era el 3, Día de la Cruz [3]. Aquí se queda la
regla del primer domingo, y no se mueve: el próximo que cae en 3 es el de 2037.

De 15:00 a 17:45 (`fechas-3d.js: palmas`). Esa tarde va antes que el partido, el globero de visita y las demás costumbres del domingo. En la app los domingos de mayo no llueve; si alguien elige lluvia para ese día, no salen.

Fuentes: [1] [Flores y Palmas no es solo de Panchimalco](https://www.elsalvador.com/entretenimiento/turismo/turismo-cultural-festival-flores-palmas-no-es-solo-de-panchimalco/1201693/2025/),
[2] [Mayo florece en Panchimalco](https://diario.elmundo.sv/escena/mayo-florece-en-panchimalco-con-su-festival-de-las-flores-y-las-palmas-2025),
[3] [La cofradía de Panchimalco, 2026](https://www.elsalvador.com/turismo/cultura-viva/panchimalco-cofradia-flores-palmas/1273637/2026/).

## Qué se ve (`valle3d/fuente/palmas.js`)
- **Las palmas**: un tallo largo del que caen veintidós varitas, ensartadas de flores de mayo, barbona, San José y veranera. Hay cuatro combinaciones de color y el aire las mece. Son más de ciento cincuenta flores
  por palma, y cada palma es una sola llamada de dibujo.
- **La vuelta**, de unos 80 segundos: salen de la iglesia, pasan entre el quiosco y la fuente, y llegan al arco de flores donde empieza el sendero. Ahí se detienen 14 segundos con las palmas en alto y caen más pétalos.
  Vuelven por delante de la plaza y descansan frente a la iglesia.
- **Quiénes**: la abuela al frente, con el traje de Panchimalco del [581](581-el-desfile-con-sus-trajes.md), y detrás la osezna, la maestra, la panadera, el osezno, el pescador, el globero y el cartero. En ese orden nadie se roza al irse a su casa; con otros, sí. El músico toca junto a la
  torre, donde la fila no lo tapa.
- **Las manos**: cada quien lleva la suya a plomo, con una patita, por fuera del hombro y un poco atrás. Más adelante, el tallo cruzaba por los ojos de los de la derecha vistos desde la cámara de la app; por eso mismo se
  corrió también el asta del desfile.
- **Del reloj**: quien abre la app a media tarde los ve por donde van, igual en todos los aparatos. Al llegar esperan formados unos 40 segundos, porque el pescador viene desde la laguna, y a las 17:45 acaban otra vez formados.
- **La cámara** de esa tarde mira un poco más a la derecha (`MIRADOR_PALMAS`), para que entre el arco.

**Decidido**: en Panchimalco la procesión lleva imágenes de la Virgen. Aquí no se modelan: la escena se queda con las palmas, que es lo que todos reconocen, y no pone a un osito a hacer de imagen sagrada.

En la app: `libro.dia` = `2027-05-02` y `libro.hora` = `15.5`. Pesa 249 llamadas de dibujo. Pruebas: `valle_3d.mjs` (las fechas), `movimiento.mjs --fino --segundos 100 palmas`, `--llega --segundos 60 palmas` y `--seguidos 39 tarde palmas vuelta`.
