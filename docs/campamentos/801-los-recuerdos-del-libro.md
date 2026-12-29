# 801 · Los recuerdos del libro

Qué días vuelven a la tele y a la Historia. Los dice `app/static/tele-recuerdos.js` con las compras del libro, sin inventar ninguno.

- **La primera compra y cada etapa que se cruzó**, con su fecha de verdad y la altura que tenía ese día en la montaña de hoy.
- **Tienen al menos un mes.** Lo de la semana pasada todavía no es un recuerdo.
- **Si dos caen el mismo día, queda el más alto.** Una venta nunca es un recuerdo.
- **La tele habla con la voz del libro**: «Primer campamento». En la app, «Tu primer campamento», y a quien solo mira, la del libro.
- **Nada de dinero.** Ni lo que se pagó ni lo que vale.
- La hora de aquel día no se sabe, así que la luz es siempre la última de la tarde.

## Desde dónde se ve cada uno
`valle3d/recuerdos.mjs` recorre el camino de cada mapa cada cuatro metros y mide, contra las formas de verdad, desde dónde se ve a «Tú» entero, con los pies y el camino encendido a la vista, y con cielo para las letras. Lo que escoge queda en `fuente/recuerdo-plano.js` y en los de `reino/` y `remiendo/`. Donde no hay buena toma (un puente techado, por ejemplo) se usa la más cercana. Si cambia el camino de un mapa, se vuelve a correr.

`tests/tele_parrilla.mjs` comprueba las cuentas.
