# 533 · La noche que se va la luz

Idea 40 de las cien. Una o dos noches al año se apagan los postes y las ventanas del pueblo, salen las candelas y el farolero lo resuelve.

- **Cuándo**: `cielo.js: apagon(f)`. Una noche entre mayo y octubre y, la mitad de los años, otra entre febrero y abril. El sorteo sale del año, así que es la misma en todos los aparatos. Es siempre
  una noche cualquiera: sin luna, sin lluvia por la tarde, nunca en viernes (la fogata) ni en semana de fiesta, con visita o con una historia. Las que vienen: 8 de febrero y 26 de septiembre de 2027 y 15
  de octubre de 2028. Se apaga con `COSTUMBRES.apagon`.
- **A qué hora**: `fechas-3d.js: sinLuz`. De 20:30 a 21:30 está todo a oscuras (`apagon`) y, hasta las 22:00, el pueblo le aplaude al farolero (`heroe`). Si esa noche alguien cumple años o se celebra
  una meta, la luz no se va.
- **Las luces** (`luces.js`): la corriente parpadea dos veces y se corta. A los seis segundos sale el farolero y hace la misma ronda de todos los días; en lo oscuro, su farol le alumbra el camino. Al volver, las
  ventanas se encienden casa por casa. Las bombillas de colores y el kiosco van con la corriente (`cuerda`, en `camino.js`); los postes, no: son del farolero. En cada ventana queda una
  candela que tiembla (`uPueblo.w`).
- **La ronda, sin toparse con nadie** (vale también para la de todos los días): la ruta deja 1.85 m a quien está parado (`HOLGURA`) y esquiva la vuelta que corren los oseznos en la fuente
  (`FUENTE`). El farolero mira tres segundos adelante y, si alguien se le va a cruzar, frena, se queda con los pies en el suelo y espera. Camina con el farolito bajo (`LLEVA`), lo arrima
  al pecho si pasa junto a alguien (`RECOGE`) y solo lo alza para prender. El bordillo lo sube en un paso.
- **El camino a la cumbre sigue encendido**: sus faroles son de las semanas del libro y no dependen del pueblo.
- **El cielo** (`uVia`, en `cielo.js` de `valle3d/fuente`): la Vía Láctea con su grieta oscura y muchas más estrellas. Entra y sale en cinco segundos.
- **La plaza**: con cada farol que prende, los oseznos brincan y los demás alzan la candela (`luces.js: RECIEN`).
- De paso: un farol o una ventana apagados de noche se ven oscuros; antes el vidrio se quedaba blanco. Y el valle se entera también de las medias horas (`data-media-hora`), así que la serenata de
  la luna llena termina a las 23:30 en punto.

Con «menos movimiento» no hay ronda: los faroles están prendidos según el minuto.

En la demostración, `?hora=noche&turno=apagon&apagon=0.01&ronda=30` (los segundos de la ronda) y `?hora=noche&turno=heroe`. En la app, con `libro.dia` y `libro.hora`.

Pruebas: `cielo_y_estaciones.mjs` (diez años de noches) y `valle_3d.mjs`.
