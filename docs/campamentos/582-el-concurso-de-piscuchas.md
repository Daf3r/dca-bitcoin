# 582 · El concurso de piscuchas

Idea 36 de [la próxima versión](../proxima-version.md). En octubre y noviembre, cuando sopla: diez piscuchas en el aire, una que se enreda en la ceiba y un ganador distinto cada año.

## Cuándo (`fechas-3d.js: concurso`)
Cuatro tardes al año, de 14:30 a 17:00: **los dos últimos domingos de octubre** y, en noviembre, **el segundo y el cuarto sábado**. Se eligieron con el calendario delante:
- En octubre todavía llueve por las tardes; los domingos, no. En noviembre ya sopla y está seco, y los domingos suelen traer visitas.
- Manda lo que ya estaba: una fecha especial, un cumpleaños, una visita o la lluvia van antes. A las cinco el viento se calma y se recogen.

## Qué pasa (`valle3d/fuente/concurso.js`)
Todo da la vuelta en 74 segundos y sale del reloj, así que en todos los aparatos se ve lo mismo.

| Segundo | Qué se ve |
|---|---|
| 0 a 15 | Las diez vuelan, cada una a su compás |
| 15 a 18 | La del osezno pierde el viento y cae en la ceiba |
| 18 a 41 | Queda de lado en la copa. El osezno tira del hilo con las dos patitas, se suelta y vuelve a subir |
| 47 a 67 | Las demás bajan un poco; la del ganador sube, da dos vueltas y su dueño brinca. La abuela toma la cinta de la mesa y la alza |

- **Quién gana**: cada año uno (`ganador`), en un orden revuelto. En ocho años ganan los ocho. En 2026, el cartero; en 2027, la panadera. La cinta lleva los colores de su piscucha.
- **Los hilos** salen de la patita que se alza y bajan al carrete de la otra. El viento sopla hacia la derecha y nadie está debajo del hilo de otro: se midió todo el ciclo, y el que pasa más cerca de alguien le
  queda a más de 80 centímetros.
- **Dos vienen de los patios**: su hilo sube de detrás de los techos. Así son diez sin llenar la plaza.
- Al llegar a pie, primero suben desde la patita, una tras otra. Al abrir la app ya van arriba.
- **La cámara de la plaza** mira esa tarde un poco más abajo y con más cielo (`MIRADOR_CONCURSO`). En el teléfono se ve el centro de la plaza, con la ceiba y casi todas las piscuchas.
- **Lo que pesa**: las diez piscuchas van en una llamada y los dieciocho tramos de hilo en otra. La cola la dobla el sombreador.

En la app: `libro.dia` = `2026-11-14` y `libro.hora` = `15.5`. Pruebas: `valle_3d.mjs` (las fechas y el ganador) y `movimiento.mjs --fino --segundos 76 concurso`.
