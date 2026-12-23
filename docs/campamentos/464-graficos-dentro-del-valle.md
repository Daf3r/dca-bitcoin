# Campamento 464 · Los gráficos, dentro del valle (23 dic 2026)

Cuatro tarjetas de «Gráficos» seguían en dibujo plano junto a otras con foto en 3D. Ahora viven en el mismo valle. Son las ideas 14 a 17 de
la página de ideas. **Los datos, las cuentas y las etiquetas para el lector no cambian**; cambia dónde se ven.

| Tarjeta | Qué se ve ahora | Dónde |
|---|---|---|
| «Sats por dólar» (`#spd`) | La línea es el cable y una cabina del teleférico va al día que se mira | `mercado.js`, `.spd-*` |
| «Pulso de la red» (`#red`) | El tren en el viaducto: cada vagón es un bloque | `red.js`, `arte-red.js`, `.red-*` |
| «Precio de BTC al comprar» (`#rep-ext`) | El más bajo, en la laguna; el más alto, en la cumbre | `reportes.js`, `.ext-postal` |
| «Año por año» (`#rep-anios`) | Un bosque por año: cada mes es un pino | `reportes.js: pintarAnios`, `.an-bosque` |

## «Sats por dólar»

- Al soltar el control, la cabina viaja por el cable hasta esa fecha. Mientras se arrastra, van con el dedo la línea y el punto.
- Se mece despacio solo con «todos» y con la tarjeta a la vista.

## «Pulso de la red»

- **Un vagón por bloque de la última hora, con la altura que dio el nodo.** El último va en bronce, el color del nodo. Si el nodo no dio la
  altura de un bloque, su placa dice la hora en que llegó: nada se inventa.
- Caben 3, 4 o 5 vagones según el ancho (`CABEN` en `red.js` y las `@container` de la hoja de estilos). Los que no caben quedan del lado de
  la locomotora; **el último siempre se ve**.
- **Al llegar un bloque** (`traerBloque`): el tren sale por la izquierda, vuelve por la derecha y el vagón nuevo llega solo y se engancha.
  Dura unos once segundos y va por Web Animations, solo con «todos» y la tarjeta a la vista. Con menos efectos aparece ya enganchado.
- **La última hora** sigue siendo una vía a escala: cada bloque en su minuto. Los que caerían encima de otro se agrupan con su número.
- **Los que esperan** son tolvas: la carga llega hasta donde dice el nodo. Es una foto llena sobre otra vacía, recortada con `--lleno`.
- El sol y la luna no están en la foto. Los pone la app dentro del aro del reloj, con la fase de esa noche.
- **Todo se mide en metros de la foto** (`--m`): el puente mide 30.2 m a lo ancho, el riel está a 2.7 m del borde de abajo y un vagón ocupa
  4.9 m. Para mover algo se cambia esa medida, no píxeles sueltos. La baranda es una tira aparte que pasa por delante de las ruedas.
- Las fotos se piden cuando la tarjeta está a 500 px (`data-cerca`).
- `oso-maquinista.webp` ya no existe: el maquinista va en la cabina de la locomotora.

## «Precio de BTC al comprar»

- Las dos fotos dicen cuál es cuál sin color de ganancia ni de pérdida. La señal de valle o de cumbre junto al título se queda.
- En la cumbre salen los tres de siempre, con el observatorio y la bandera enteros.
- Si todas las compras tienen el mismo precio, hay una sola tarjeta y ninguna foto.

## «Año por año»

- **La altura del pino, del pie a la punta, es lo que se juntó ese mes**, con la misma escala en todos los años. La estrella de diciembre
  queda por encima y no cuenta.
- El más alto de todos lleva su cifra: es la referencia para leer los demás. Si hay empate, ninguno la lleva.
- **Un mes sin compras es un claro con flores**, no un hueco. Antes de la primera compra y en los meses que aún no llegan solo hay prado.
- El mes en curso lleva su nombre más fuerte, es un pino más tierno con su tutor y crece más despacio. En diciembre lleva las luces. En el
  desplegable dice «en curso».
- Un importe pequeño nunca baja de 16 px: se ve un brote, y la cifra exacta está en el desplegable.
- El bosque crece una vez, al llegar a la tarjeta. No queda nada moviéndose.
- En el teléfono cada mes va con su inicial. Con más de 344 px de tarjeta, con tres letras.

## Rehacer una foto

Las tomas están en `valle3d/tomas.json` (`foto-dolar-*`, `foto-via-*`, `foto-mas-bajo-*`, `foto-mas-alto-*`, `foto-prado-*`); las piezas
sueltas, en `graficos.json` (la cabina y el tren) y `pinos.json`. Los modelos nuevos están en `valle3d/fuente/graficos.js` y `bosque.js`.

```bash
cd valle3d
node postales.mjs tomas.json <carpeta>
node retratos.mjs graficos.json <carpeta>
node retratos.mjs pinos.json <carpeta>
python3 fotos.py <carpeta>
```

- **Si se rehace `foto-via-*`, se rehacen las tres a la vez**: la baranda se recorta buscando los barrotes en la de día.
- Ninguna de estas piezas entra en `app/static/valle-3d.js`.
- Los pinos se rehicieron con las ramas cerradas; antes tenían una rendija. Los usa también «Dos años en el valle».
- Cada imagen pesa menos de 60 KB y se sirve solo con sesión, como las demás.

## Pruebas

- `lectura_del_libro.mjs`: el cable y la cabina, las dos postales y el bosque (alturas, claros, mes en curso y la cifra del más alto).
- `pulso_valle.mjs`: la foto de cada luz, los vagones con su altura, y que el tren vuelve con el bloque nuevo.
- `tren_de_carga.mjs`: las tolvas a tope sobre el riel, y su nivel. `dieciseis_mercado.mjs`: nada salta al llegar el dibujo.
