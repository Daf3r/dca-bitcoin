# Campamento 497 · La red y el Observatorio, en 3D (23 dic 2026)

Es el apartado 4 de [todo-en-3d.md](../todo-en-3d.md). «Pulso de la red», el Observatorio, la ventana del precio y la guía de la red dejan
los dibujos planos. **Los datos, las cuentas y los textos son los de antes.** Los números, los ejes y las líneas siguen encima, en SVG o en texto.

## Qué cambió

| Sitio | Ahora | Dónde |
|---|---|---|
| Reloj de los diez minutos (`#red-reloj`) | Un aro de bronce y esmalte con diez marcas; se enciende con el tiempo que lleva el bloque | `arte-red.js: encender` |
| El astro de dentro (`#red-sierra`) | El sol y la luna, modelados. La luna enseña la fase de esa noche y se pone cobriza en un eclipse | `arte-red.js: sierra` |
| La última hora (`#red-hora`) | La vía con sus durmientes y su balasto. Detrás del último vagón hay un resplandor de farol | `arte-red.js: viaducto` |
| El arco de la emisión (`#red-emi`) | Un arco de madera y bronce sobre su base. Dentro, el astrónomo entero, de noche y con la luna | `arte-red.js: observatorio` |
| Las tres fechas, el sello, la calculadora y la moneda | Objetos en 3D, en una sola tira (`.re-objeto`) | `red-objetos.webp` |
| La lámina de cada fecha y la de la guía (`.re-lamina`) | La plaza con lo suyo: dos ruedas dentadas en su bastidor, el globo del millón, la moneda partida en su pedestal | `arte-almanaque.js: laminaRed` |
| La medalla del millón de la guía | Una medalla de bronce con su cinta (`.re-medalla`) | `guia.html` |
| La cabecera del Observatorio (`#ob-lente`) | El cielo del valle y el astrónomo apuntando a la luna. El telescopio aún gira con el plazo | `arte-observatorio.js`, `.ob-*` |
| Las curvas del Observatorio y del simulador | La línea, sobre el lago de noche | `#ob-tendencia`, `.ob-resultado` |
| Las cuatro cuentas de «Cambio de valor» (`#ob-cuentas`, `#bm-cuentas`) | Objetos de la misma tira | `balance-mes.js` |
| La ventana del precio (`#d-precio`) | La línea, sobre el llano, de día o de noche según el tema; la moneda, en 3D | `.dpr-graf` |

## Cómo se enciende un aro sin tocar el dato

`red.js` escribe el avance en los trazos de siempre (`#red-va`, `#red-e-i`, `#red-e-a`). `encender()` pone encima dos fotos iguales, la apagada
y la encendida, y copia esos trazos dentro de una máscara: la encendida se ve solo donde ya pasó el trazo. `pinta()` repite la copia cada vez
que cambia algo. Los trazos quedan ocultos con `#red[data-fotos]`. **Si `arte-red.js` no llega, se ven ellos**; con colores forzados, también.

La luna usa el mismo camino: `dibujarLunaDelValle` dibuja la fase dentro de una máscara (`#re-fase`) y la foto se ve a través de ella.

## Cómo se rehace una foto

Las piezas están en `valle3d/fuente/piezas-red.js` (objeto `RED`). Las tomas, en `red-piezas.json` (fondo transparente) y `red-tomas.json` (en el valle).

```bash
cd valle3d
node retratos.mjs red-piezas.json <carpeta>
node postales.mjs red-tomas.json <carpeta>
python fotos-red.py <carpeta>
```

- El aro, el arco y la vía se retratan casi sin perspectiva y a las medidas del `viewBox` de la app. Si cambia una medida, cambia en los dos lados.
- El astrónomo de la cabecera y su tubo salen de la misma toma. El giro va sobre el trípode: `transform-origin` de `.ob-mira`.
- `fotos-red.py` les da la luz de la noche que tienen detrás.
- `UTILERIA` manda sobre `RED` cuando dos piezas se llaman igual. Por eso la moneda es `ficha`.
- `test_lib` cuenta las fotos, comprueba que cada una se usa y les pone un tope de peso: 62 KB las de escena y 35 KB las demás.

## Qué sigue en SVG, y por qué

- Las líneas, los ejes y las guías de los gráficos, el latido de la última hora y los anillos de porcentaje de las fechas: cambian con los datos.
- Las máscaras del aro, del arco y de la luna, que no se ven, y los puntitos que titilan en el cielo del arco.
- Los iconos de un trazo de los botones (cerrar, descargar, mes anterior y siguiente).
- El respaldo: los trazos del aro y del arco cuando faltan las fotos.
- `medallaMillon` (`arte-fiesta.js`) la usa todavía la celebración, que va en el 498.

## Qué se fue

`arte-almanaque.js` perdió el reloj del ajuste, la carpa y el escenario; `arte-red.js`, los símbolos de las fechas y el osito plano. También
se fueron `oso-telescopio.webp` y `oso-astronomo.webp`, que ya no usaba nadie, con sus tomas de `red.json`.
