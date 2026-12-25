# 584 · Noches de cuento

Idea 29 de [la próxima versión](../proxima-version.md). La maestra ya leía entre velitas las noches de luna llena. Ahora cada noche tiene su cuento, se puede leer en la app y el Cipitío lo oye detrás de la ceiba.

## Cuándo
- **Los martes**, de 20:00 a 21:30.
- **Las noches de luna llena**, de 20:00 a 20:30, como siempre (`cielo.js: tp-cuentos`); la más llena del mes se alarga hasta las 21:30.
- Cede a la fogata del viernes, a los farolitos del 7 de septiembre, a un apagón y a cualquier fiesta. La regla está en `noches-de-cuento.js: hayCuento`, y la llama `fechas-3d.js`.

Son unas 81 noches al año y hay **26 cuentos**. Los martes van uno detrás de otro; las demás noches leen otro, corrido para que ninguno se repita en menos de 48 días. Sale todo de la fecha: no se guarda nada.

## Los cuentos (`app/static/cuentos-del-valle.js`)
Los escribimos para esta app; no son de nadie más. Tienen entre 75 y 100 palabras y se leen en menos de un minuto. Hay ceiba, torogoz, cusuco, cortez y maquilishuat, y dos son del Cipitío. Nada que asuste ni que regañe: ninguno trae moraleja.
El Cipitío de la tradición tiene los pies al revés, y eso se cuenta en «Las huellas al revés»; en la plaza no se modela, porque de lejos parecería un error.

**Cuento nuevo**: su título al final de `TITULOS`, su texto al final de `CUENTOS` y su dibujo al final de `FIGURAS` (`valle3d/fuente/cuentos.js`). La prueba avisa si falta uno de los tres.

## Dónde se lee
- **En la plaza**: el cartel dice cuál toca («Hoy toca «El conejo que saludaba a la luna»») y trae «Leer el cuento». El título sale también en la tele y en el Modo ambiental (`dia-3d.js: cartelDePlaza`).
- **En el pueblo, en la Escuela**: «Leer un cuento» abre el último que se leyó, a cualquier hora y también sin 3D.
- La hoja tiene la foto de la plaza, letra de libro, «El cuento anterior» y, si el aparato tiene una voz en español, «Escuchar». Se pide al abrirla: no pesa al arrancar.

## Qué se ve (`valle3d/fuente/cuentos.js`)
Una página dura 32 segundos.
- **El dibujo**: 190 luciérnagas andan sueltas sobre la rueda; cuando la maestra levanta la vista del libro, se juntan sobre la copa de la ceiba y dibujan al personaje de esa noche. Son 26 dibujos y una sola llamada. Van contra la copa y el cielo: más abajo, los tejados con luz se comían la mitad.
- **La maestra lleva un solo libro**, el del cuento. Quien recibe algo con `lleva(…, 'libro', …)` no lleva `suyo: true`: su libro de siempre se quedaba abierto debajo.
- **El Cipitío** (`ropa-cuento.js`): sombrerote de palma con la orilla roja, pañuelo, camisa que no le alcanza y descalzo. Se asoma dos veces, de brinquitos, pide silencio y se ríe tapándose la boca. Escondido, el sombrero le sobresale por los dos lados del tronco.
  La osezna oye algo y voltea justo cuando ya no hay nadie.
- **La rueda** se abrió: antes los oseznos tapaban a la abuela y al cartero. Los dos están en su petate, y la abuela se queda del lado de donde viene (las pupusas), para no cruzar la plaza saludando con la copa en la mano.
- **La cámara** se acerca (`MIRADOR_CUENTOS`).

## Si esa noche se va la luz
El [apagón](533-la-noche-que-se-va-la-luz.md) cae a veces en martes (14 de abril de 2026, 18 de febrero de 2031): el cuento va de 20:00 a 20:30 y entonces se va la luz.
- **Nadie se mueve de la rueda**: la maestra guarda el libro y toma su candela, los oseznos siguen en su petate mirando las estrellas y las velitas son las mismas (`cuentos.js: TRAS_CUENTO`; el día lo dice con `trasCuento`, en `dia-3d.js`).
  Antes salían otras siete encima de las cinco y todos cambiaban de lugar a oscuras.
- **Una llama no se va con la corriente**: las velitas y las candelas usaban el vidrio de los faroles y con el corte salían grises, también en un apagón cualquiera. Ahora son fuego (`camino.js: brillo`, `cuerda: -1`).

De paso, en el [concurso de piscuchas](582-el-concurso-de-piscuchas.md) la panadera se corrió 80 cm: la patita de la maestra le quedaba encima.

En la app: `libro.dia` = `2027-02-16` y `libro.hora` = `20.2`. Pruebas: `noches_de_cuento.mjs`, `movimiento.mjs --fino`, `--llega` y `--seguidos 30 pupusas cuentos fresca`. El paso al apagón: `--seguidos 30 cuentos=3 apagon=cuento heroe` y `ronda=apagon:cuento`.
