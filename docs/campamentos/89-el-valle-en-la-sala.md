# Campamento 89 · El valle en la sala

[Expedición](../expedicion.md) · [La tele de la sala](21b-tele-de-la-sala.md) · [Paisaje para visitas](87-ambiente.md)

## Dos pantallas para dos situaciones

El modo TV del libro enseña datos a la familia, incluidos los años, movimientos y saldos. Con gente de visita, elegir **Modo visitas**. Abre el paisaje independiente de `/ambiente`. El documento para visitas carece de módulo del álbum, controles de navegación familiar y llamadas de datos financieros. Mantiene su propio reloj, descanso y salida. La sesión sigue abierta.

## El mando y la plaza

| Gesto en el modo TV de la familia | Resultado |
|---|---|
| Álbum o → | Desde el valle se abre la postal del último año con compras. Si el libro está vacío se ve la plaza. |
| ← o → | Avanzar o retroceder entre los años y los dibujos disponibles en Historia. Desde el valle, ← lleva a la última lámina. |
| Intro sobre Pausa o Continuar | Detener y reanudar el pase de 18 segundos. Las flechas conservan la pausa. |
| Volver o Esc | Dejar el álbum y retomar la tele. Se devuelve el foco al botón Álbum y se espera 40 segundos antes de mostrar otro marco automático. |
| Salir de pantalla grande | Volver al libro. En pantalla completa el navegador puede reservar para sí la primera pulsación de Escape. |

El mando se ofrece en pantalla y por teclado. Al salir, cambiar de movimientos o comenzar la fiesta de una compra se retiran la lámina, el texto y los temporizadores. Los periodos sin visibilidad no se descuentan del pase. El movimiento respeta los efectos y la animación de la montaña se pausa detrás del álbum.

A las 18:01 de El Salvador el puesto de la plaza baja la persiana y los faroles se encienden, una vez por tarde con la tele visible. Acompañan la escena el osezno de la mochila y el de la carta. Con efectos reducidos se ve la plaza ya iluminada. No se cambia el horario del atardecer ni el de los dibujos de cada diez minutos. Con el valle en 3D se mueve solo la luz ([816](816-nada-estorba-en-la-tele.md), punto 5).

## Prueba de salida en Chromium · 12 dic 2026

Se usaron una base ficticia de un año y un mando simulado con teclado. Se ensayaron el ocaso, la noche, las 00:01 y el amanecer del día siguiente, así como la salida. En visitas se verificaron por separado el descanso, la recarga y la ausencia de datos del libro (87). La noche se simuló adelantando el reloj del navegador. No representa ocho horas reales de consumo de un televisor.

### Lectura desde el sofá

| Pantalla | Alto del dígito | Margen izquierdo en la muestra | Contraste mediano del saldo, 12 h y 19 h | Tamaño angular estimado |
|---|---:|---:|---:|---:|
| 1280 × 720 | 65 px | 36 px | 11,02 y 14,23 a 1 | 70,8′ |
| 1920 × 1080 | 77 px | 348 px | 10,72 y 14,58 a 1 | 55,9′ |
| 3840 × 2160 | 114 px | 1008 px | 10,08 y 15,20 a 1 | 41,4′ |

Se midieron los dígitos con la fuente cargada y el cielo debajo del saldo en la misma zona al ocultarlo, muestreando un píxel de cada nueve. El percentil 1 de contraste más bajo de las seis tomas fue de 7,99 a 1. Las medidas cambian con el cielo y el saldo. El cálculo angular supone un panel 16:9 de 55 pulgadas a 3 m con el área completa visible. Hace falta un televisor físico para evaluar reflejos, recorte y comodidad de lectura desde un sofá.

En los tres tamaños, ninguna tarjeta invadió el sendero, los hitos, la cumbre, los controles ni los importes. La posición del saldo se desplazó como máximo 12 px por eje desde el centro de su recorrido, conservando el tamaño de las cifras. Se revisaron otras cuatro orientaciones, hasta 320 × 568. Seis revisiones con axe en la postal y el kiosco sin infracciones detectadas.

### Continuidad y memoria

Tras recorrer las nueve páginas cuatro veces a 720p, el recuento de descendientes de la escena volvió a 1.453 tras cada cierre. La primera postal tuvo 1.549 en cada vuelta. Con el inspector de Chromium y recolección de basura, el espacio usado por JavaScript pasó de 13,47 MiB antes de abrir el álbum a 13,89, 14,00, 14,07 y 14,07 MiB en los cierres. Incluye la instrumentación y axe. No mide memoria gráfica ni consumo eléctrico. Se cortó y restableció la red. La siguiente consulta de compras confirmó que los datos seguían vigentes (HTTP 304). El marco automático pasó por el tronco, la constelación, la torre y la manta. Se comprobó la salida al libro después de la madrugada.

Para repetir los recorridos automatizados, usar `BLOQUE="campamento 89:" node tests/test_ui.mjs` y los bloques 87, 21B y D.

## Presupuesto de la tele

Una primera pasada llegó a 35 animaciones simultáneas de noche. Se sincronizaron luces y aurora, se concentró la brisa en el plano medio y se conservaron el movimiento de nubes, el humo y los actores del primer plano. Al subir el oso, las marcas del camino cambian juntas para evitar once transiciones simultáneas.

Con `SOLO=tele` en `tests/banco_rendimiento.mjs --rapido`, las 20 escenas a 1920 × 1080 registraron entre 12 y 20 animaciones visibles, dentro del límite original de 24. Pasaron las 22 comprobaciones de interfaz del 89, las 113 del 21B, las 10 de D y las 33 del 87.
