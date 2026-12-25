# Campamentos 441 a 457 · La app con el valle en 3D (23 dic 2026)

«Recorrer absolutamente toda la app»: menús nuevos para el monitor y las ilustraciones, con los mismos osos del valle. Aquí está qué cambió, qué archivo lo hace y cómo se rehace una foto.

## Lo que cambió, por campamento

| | Qué | Dónde |
|---|---|---|
| 441 | **«Tu cuenta»** en un panel con portada, buscador y grupos; el ajuste «Valle en 3D» | `cuenta.js`, `index.html` |
| 442 | **El precio abre su panel**: periodos, tu costo promedio y de dólares a sats | `precio.js` |
| 443 | En el monitor, el gráfico a todo el ancho y las columnas parejas; las siete insignias de sección y las fotos de las tarjetas | `styles.css`, `foto.js` |
| 444 | **Anotar** en dos columnas en el monitor | `styles.css` |
| 445 | **Mapa de metas** con el sendero encendido hasta donde va el libro | `styles.css`, `rumbo.js` |
| 446 | **Recorrer el valle**: la cámara vuela de un lugar a otro | `recorrido.js` |
| 447 | La entrada con el valle a su hora y el osito que se tapa los ojos. No enseña ningún dato | `login.html` |
| 448 | El almanaque, con cada fiesta fotografiada; maquilishuat en flor y cumpleaños | `fechas-3d.js` |
| 449 | Equipo del guía (siete trajes, que también se ven en el sendero 3D) y Vigías | `equipo.js` |
| 450 y 451 | Álbum, medalla, certificado, comprobante y cuatro estaciones | `postal-llegada.js` |
| 452 | Los ositos sueltos de la interfaz, la cubierta de privacidad y los filtros en tinta | `ositos.js` |
| 453 | **Modo ambiental** en 3D y el recorrido a pantalla completa | `ambiente-3d.js` |
| 454 | Fondos de pantalla, «El valle aquel día» y la sala de la tele | `fondos.js`, `cartas-luz.js`, `sala.js` |
| 455 | Los seis lugares de «Próxima parada», con lo que se mueve en cada uno, y su postal de llegada | `arte-paradas.js` |
| 456 | **Cuaderno de campo** con quince animales y su paseo nocturno | `cuaderno.js` |
| 457 | **«Dos años en el valle»**: el mismo prado de día y de noche, un pino por mes con compras y el refugio en su etapa | `arte-postal.js: panoramaBosque` |
| 458 | **La milpa del valle**, con sus cinco etapas y su faena; los azacuanes de octubre y abril, y el pez que salta. La milpa es el séptimo lugar del recorrido; en el teléfono, su barra enseña los dibujos y solo el nombre del elegido | `temporada.js`, `dia-3d.js: cartelDeMilpa` |
| 459 | **Pulso de la red**: el maquinista, el oso del vagón de carga y el del reloj de la emisión son retratos del valle, blancos. La barra de «Para estar en cero» lleva su marca en cada etiqueta. **Observatorio**: el astrónomo sujeta el telescopio de la cabecera y la serie elegida va en marfil. **Constancia**: las flechas de la semana quedan a media altura y no se mueven. **Recuerdos**: la cuenta de cada fila, a la derecha también en el teléfono | `arte-red.js: retrato`, `arte-observatorio.js: astronomo`. `[data-fuera]` (el buscador de «Tu cuenta») se acota a `.d-cuenta`: escondía la cámara del valle, que usa el mismo atributo |
| 460 | **El guía de los refugios**, retratado: va de camino con el objeto de cada lugar en la mano y saluda al llegar (tarjeta del campamento y los nueve refugios altos). **Resumen en el monitor**: el mes baja junto a «Constancia» cuando las medallas van a la derecha, y las dos columnas terminan a la vez | `arte-osos-poses.js: guiaDeAltura`, `pestanas.js: colocarMedallas` |
| 461 | **Movimientos**: cada mes lleva en su cabecera la fiesta que le toca (año nuevo, la Amistad, el maquilishuat, Semana Santa… la Navidad) en lugar del mismo lago. Al abrir el mes, la foto se acerca un momento | `arte-archivo.js: sierraDelMes`, `foto-meses.webp`, `valle3d/fotos.py: MESES` |
| 462 | **Postales de familia** (Anuario → Familia): floración, arcoíris y luciérnagas, retratadas en 3D junto a la laguna; se guardan como foto con su borde de papel. Al celebrar una cumbre salen los tres en 3D, y los osos de «Por fecha», las veladas, la calle viva y la tele pasan de marrones a blancos | `arte-postal.js: postalFamiliar`, `postal-llegada.js: laFamilia`, `cumbres.js`, `arte-familia.js`, `arte-calle-viva.js`, `foto-familia-*.webp` |
| 463 | **Los controles de los diálogos, a la medida**: unos cuarenta botones que medían de 40 a 46 px suben a `--toque`; los redondos de cerrar, redondos de verdad. En el mapa de metas lo elegido va en tinta y la acción en naranja (antes, verde menta). Postales, fondos, «El valle aquel día» y «Cuatro estaciones» tienen su versión con el teléfono acostado | `styles.css`, `barrido_ui.mjs` |

## Las fotos

Son WebP hechos con el mismo valle. No hay modelos ni imágenes de fuera.

| Lista | Guion | Qué saca |
|---|---|---|
| `tomas.json` | `postales.mjs` | Tarjetas, almanaque, álbum, medalla, entrada |
| `fondos.json` | `postales.mjs` | Fondos, mirador y la tele |
| `fauna.json` | `postales.mjs` | Los quince animales y el paseo nocturno |
| `bosques.json` | `postales.mjs` | El refugio en sus cinco etapas |
| `pinos.json` | `retratos.mjs` | Los pinos de los meses, con fondo transparente |
| `graficos.json` | `retratos.mjs` | La cabina y el tren de los gráficos ([464](464-graficos-dentro-del-valle.md)), con fondo transparente |
| `red.json` | `retratos.mjs` | Dos osos de «Pulso de la red», el astrónomo del Observatorio y el guía de los refugios, con fondo transparente |
| `orilla.json` | `postales.mjs` | Los lugares del paseo y las postales de llegada (518) |
| (sin lista) | `lugares.mjs` | Los cuatro lugares de antes del paseo |

```bash
cd valle3d
node postales.mjs tomas.json <carpeta>
python3 fotos.py <carpeta>
```

- En la app se ponen por CSS (`.foto-…`) o con `foto()` de `foto.js`. **Un `background:` con id pisa la foto**: usa `background-color`.
- Una foto dentro de un módulo lleva su versión: `new URL('./foto-x.webp', import.meta.url)` con el `search` del módulo.
- Un `<image>` de fuera **no se ve** en un SVG que se convierte en Blob; para un PNG se dibuja en el lienzo (`postal-llegada.js: traer`).
- Una foto que se ve sin sesión va en `RECURSO_PUBLICO` (`server.py`).
- Cada foto se descarga solo al ver su tarjeta o abrir su hoja.

## Reglas de los menús en el monitor

- Dos columnas desde `min-width: 1000px` y `min-height: 620px`. El teléfono acostado tiene las suyas: `min-width: 610px` y `max-height: 520px`.
- La hoja crece con la ventana, pero su acción se ve siempre sin desplazar.
- Lo elegido va en tinta; el naranja relleno, solo para la acción.

## Se queda en dibujo, a propósito

- **«Ver montaña»** (las etapas grandes de la tarjeta de metas): su lámina tiene escenas animadas propias del [78](78-refugios-y-rutinas.md) y una foto quieta sería perderlas.
- La montaña de la barra de arriba y la cabecera del Diario, que son grabados.
- La postal del día de la red familiar.

## Pruebas

Las de cada hoja (`decima_cuaderno`, `tercera_bosques`, `paradas_del_valle`, `cuenta`, `trajes_del_valle`, `fiestas_red`…) se pusieron al día. `segunda_auditoria.mjs` falla en la máquina de trabajo **también con `main`**: el rodillo del saldo todavía gira cuando la prueba lo lee.
