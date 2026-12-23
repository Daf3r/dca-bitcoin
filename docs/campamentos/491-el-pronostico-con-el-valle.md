# Campamento 491 · El pronóstico con el valle

El Diario del Libro anunciaba el tiempo con un dibujo plano, siempre uno de tres, y solo a veces: hacía falta una pantalla ancha y que no hubiera «Hace un año». Al lado de la portada, que ya es una foto del valle, desentonaba.

## Qué hace
- Cada uno de los ocho pronósticos (`lib.js: PRONOSTICOS`) tiene su foto, con ese mismo tiempo, junto al tablón del pueblo. Sale en todos los tamaños.
- Sigue siendo el clima de la montaña según la época y la semana, **nunca el precio**.

| Pronóstico | Quién sale | El valle |
|---|---|---|
| Lluvias por la tarde | El guía con paraguas y el chiquitín | Lluvia |
| Nubes bajas por la mañana | El cartero con bufanda | Amanecer con neblina |
| Chubascos ligeros y mucha luz | La osezna con paraguas y el osezno | Doble arcoíris detrás de la montaña, junto al río |
| Tarde fresca, tierra mojada | La abuela y el osezno | Atardecer con el suelo mojado |
| Cielos limpios y brisa | El de la camisita y el chiquitín | Dos piscuchas al viento |
| Sol parejo | El pescador, sin la caña | Día claro |
| Mañana clara y tarde dorada | El guía y el de la camisita | Atardecer |
| Noche despejada | El astrónomo con su telescopio | Estrellas |

## Cómo está hecho
- `lib.js: diario` da `clima` como `época-semana` (`seca-1`), y `diario.js` pone esa clase en `#dia-tiempo`. Las fotos son fondos de clase, así que solo se baja la de esa semana (unos 45 KB) y, en el teléfono, solo al abrir el Diario.
- Las tomas están al final de `valle3d/tomas.json` (`foto-tiempo-…`) y se repiten con `postales.mjs` y `fotos.py`.
- El pescador va con `guarda` para que no pesque en el prado.

## Comprobado
`octava_imprenta` mira que salga la foto. Visto a 390, 1440 y 1920, en claro y oscuro.
