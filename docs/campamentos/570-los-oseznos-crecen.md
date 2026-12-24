# 570 · Los oseznos crecen

Lote 12, idea 52. El valle ya tiene escuela. En el marco de su puerta quedan las rayitas de lo que miden los oseznos, con su fecha.

## Qué se ve
- **La escuela** está en lo plano de la loma, entre la primera vuelta del sendero y el río. Desde la portada se ve en el monitor y en la tele; en el teléfono, a pie, el encuadre se corta justo antes, y se llega por Recorrer o el Modo ambiental.
- **Los oseznos** miden cada día lo que toca: cerca de un 4 % más al cabo de un año, y cada año un poco menos. Nunca alcanzan a los mayores. María y José, los de las posadas, son ellos dos y crecen igual.
- **Las rayitas**: la osezna a la izquierda y el osezno a la derecha, desde 2024. Donde dos fechas se encimarían, queda solo la raya.
- **El día de medirse** es el 15 de enero, de 8:00 a 12:00; si cae en fin de semana, el lunes. Es la escena `mide`. Si llueve, se miden adentro: la raya sale igual.
- **«Escuela»** es una parada de Recorrer, del Modo ambiental, del modo foto y de la ventanita. Su cartel dice cómo va el mural.

## Cómo está hecho
- `app/static/escuela-3d.js` tiene las cuentas: `talla`, `rayas`, `diaDeMedirse`. Todo sale de la fecha. No se guarda nada, no hay datos del libro y un viaje a otro día enseña a los oseznos de entonces.
- `valle3d/fuente/escuela.js` es la escuela. Lo quieto se funde con el pueblo y todo lo escrito y pintado va en un solo lienzo: una llamada de dibujo. Para no gastarla de más, el bordillo de la plaza pasó a fundirse también.
- `valle3d/fuente/patio.js` tiene las dos escenas del patio. Quien va a la escuela sale por el prado, pasa por delante de la milpa y sube a la loma (`camina.js: LOMA`).
- `vida.js: crecen` cambia la talla y el paso de cada uno.

## Decidido
- **La escuela es un edificio nuevo** y no una casa de la plaza: necesitaba una puerta con marco ancho y una pared larga para el mural.
- **La clase de la mañana sigue en la plaza**: ahí se ve mejor, y el lote 14 trabaja con la maestra.
- **Se mudó antes de estrenarse.** Primero estuvo a la izquierda del sendero, detrás de la plaza, donde el lote 13 levanta la biblioteca y siembra el huerto. Como ese lote entró antes a `main`, se movió la escuela. El sitio nuevo
  es mejor: se ve entera desde la portada, con el mural completo, y no tapa la milpa, el circo ni la laguna. La carpa de la próxima parada tampoco se pone delante (`montar.js: buscaSitio`).
- **El primer año es 2024**, para que la puerta no empezara vacía.
- **Cada escena de la escuela tiene su encuadre** (`montar.js: AFUERA`): la puerta cuando se miden y la pared cuando pintan.

La prueba es `tests/escuela.mjs`.

## La talla nueva, en las escenas de siempre
Se revisaron todas con la talla de hoy y con la de 2035 (1.19 veces más altos). Donde uno de los dos va pegado a alguien, la distancia sale de su talla (`s.crecio`): bajo el paraguas de la
abuela y en los hombros del cartero. En el desfile, la antorcha y los farolitos van más separados, y el globero mira desde un lado en vez de cruzarse. Una escena nueva con los
oseznos se mira con las dos.

## De paso: nadie se topa al caminar
Con la escuela tan lejos de la plaza, quien vuelve se cruza con más gente. Al planear una caminata (`momentos.js: sal`) ahora también se rodea a quien **no** cambia de
sitio y se cuenta con lo que cada quien sigue andando después de llegar (el cartero en su ronda, la maestra de un osezno al otro). Antes se le daba por parado en la raya.
