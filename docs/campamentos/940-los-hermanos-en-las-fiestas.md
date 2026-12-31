# 940 · Los hermanos en las fiestas

El dueño lo vio el 31 de diciembre a las 10 de la mañana: el pueblo barría la plaza y los cinco seguían en la cumbre. No estaban trabados. `hermanos-3d.js` solo los dejaba salir los días corrientes, y esa fecha hay fiesta de la mañana a la noche.

## Qué cambia
Del 24 de diciembre al 6 de enero, y el 3 de enero, la fiesta es **en la plaza**. El prado, el muelle y la escuela quedan libres, así que bajan a lo de siempre: los juegos, la pesca (o la poza), la escuela, el gato y el atardecer. Pasan fuera unas nueve horas y media; antes, ninguna.

| Qué | Dónde está |
|---|---|
| Qué fiestas les dejan libre el prado | `hermanos-3d.js: EN_LA_PLAZA` |
| A qué juegan de 12:21 a 14:03, que esos días no hay mesa ni siesta con la abuela | `hermanos-3d.js: SIN_MESA`; los juegos salen de la misma rotación y no repiten ninguno del día |

Las cartas, la librería, el almuerzo y la siesta siguen sin salir esos días: ahí es donde está la fiesta. La lluvia y el circo mandan igual que antes, y un día corriente no cambia en nada.

## Qué se revisó
- En imagen, en el valle y en la tortuga: mientras barren (31 de diciembre, 10:00), con la foto de fin de año (16:05) y el 1 de enero a las 8:30. No tapan a nadie.
- Al salir en la mañana y al volver en la tarde no pasan cerca de ningún vecino (`hermanos.mjs --roces`).
- `los_cinco_juntos` recorre esas fechas en los cuatro mapas; `dia_de_los_cinco` comprueba que bajan.

## Lo que falta
El resto de las fiestas del año. Se miraron doce (la Cruz, el Día de la Madre, el del Maestro, el del Árbol, agosto, el 14 y el 15 de septiembre, el 1 de octubre, noviembre, el 12 y el 23 de diciembre y el Sábado de Gloria) y en todas el prado está vacío. Entran con las actividades nuevas de la plaza, donde los cinco también ayudan en la fiesta.

## De paso: la cámara del gato

`tomas_tele` en el reino falló dos veces en el CI, y no por este cambio: al seguir al gato a las 10:12 del 14 de diciembre, la cámara pasaba a 73 cm de la ventana de piedra que prueban en la plaza. Dependía del segundo en que arrancaba, y una máquina rápida y una lenta veían cosas distintas.

- Con los demás, la cámara sube antes de llegar a algo bajo (`acompana.js`, `tapa.encimaDe`). Con el gato eso estaba apagado, porque va cerca del suelo. Ahora también lo hace, y le deja 1.3 m en vez de 1.9.
- La prueba arranca siempre en el segundo 15.5, que era el que fallaba.

Al mezclarlo, `main` volvió a fallar en el reino con el mismo gato y otra razón: a esa hora los vecinos cambian de actividad, todos cruzan la plaza y uno llenaba el 33 % del cuadro (el límite es 25 %). Según el segundo en que se había abierto la app, tres arranques de seis se pasaban.

- La toma del gato espera, hasta 20 segundos, a que los vecinos lleguen a su sitio (`actos.js`, `toma`). Con eso, en nueve arranques nadie pasa del 20 % y el más cercano queda a unos cuatro metros; antes, a 1.6.

Y en la tortuga falló un rato con los hermanos: dándoles la vuelta mientras juegan, a unos diez metros por segundo, la cámara cruzaba a medio metro de la espadaña de la escuela. La ruta se busca con la altura que en ese momento se piensa llevar, y esa altura cambia después.

- La cámara mira por dónde va a pasar en los próximos tres segundos y, si hay un techo, empieza a subir desde antes (`acompana.js`, `porArriba`).

`ventanas` también falló una vez en el CI: miraba cuadro por cuadro si una ventana se ve irse, y con la máquina muy ocupada se iba entera entre dos cuadros. Ahora mide lo que tarda. La app no cambió.

Y `la_maqueta` se cansaba de esperar: el valle entero tardó más de un minuto en abrir en una máquina ocupada. Lo que tarda en abrir lo miden otras dos pruebas (`arranque_3d` y `arrancan_los_mapas`); esta le da dos minutos y medio.
