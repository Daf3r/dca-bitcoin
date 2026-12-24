# 591 · El reloj del precio

Idea 79 de las cien. Las últimas 24 horas del precio dadas la vuelta como un reloj: arriba el mediodía, abajo la medianoche y detrás el cielo de cada hora. En Gráficos, junto a la luna del
halving. La línea va más afuera cuando el precio era más alto; la manecilla, con el sol o la luna en la punta, marca la hora de El Salvador.

- **Qué dice en texto**: el precio de ahora (el mismo de toda la app, `precioVigente`), lo más alto y lo más bajo de la vuelta, cada uno con su hora. En el dibujo los marcan ▲ y ▼, derechos como en el texto: por la forma, no por el color. Si caen bajo la manecilla (lo más alto o lo más bajo es ahora), se corren unos grados.
- **Se lee hora por hora**: con el ratón, el dedo o el teclado (es un `slider`; flechas, AvPág, Inicio, Fin y Escape). La cifra grande cambia a la de esa hora; al salir o tocar el centro vuelve a la de ahora.
- **Lo más alto y lo más bajo** son los de dentro de cada hora, no los de la hora en punto: por eso las marcas quedan un poco fuera de la línea, en la banda clara que la rodea.
- **Si falta una hora, la línea se corta** y el texto lo dice. No se rellena. Si la hora acaba de cambiar y la vela nueva aún no llega, no cuenta como hueco (la lectura vale diez minutos).
- **Sin precio de ahora**, la vuelta acaba en la última hora en punto. Sin nada, un renglón.
- **Sin verde ni rojo**, y sin decir si es buen momento.

## De dónde salen las horas
El libro solo guardaba un cierre al día. El lote 7 aprobó una lectura nueva, `GET /api/precio/horas`:

- Coinbase y, si falla, Kraken, con `_get_json`. Las 24 velas de una hora que acaban en la hora en curso: `[hora, abre, mínimo, máximo, cierra]`. **No se guardan en la base**: cada proceso tiene su copia.
- Se piden cuando la tarjeta se acerca a la vista (500 px), en segundo plano y de una en una. Valen diez minutos y, tras un fallo, se esperan cinco.
- Si aún no llegan, contesta `cargando` y la app pregunta dos veces más, no en bucle. Con la tarjeta a la vista, se renuevan a los diez minutos.
- Mismo permiso que `/api/precio`: ni la entrada ni un pase de visita la ven.

## Cómo está hecho
- `cuentas-vivas.js`: la vuelta, los grados y «ayer hacia las 9 p. m.», sin página. `reloj-precio.js`: la tarjeta. La línea es SVG; todo lo demás son fotos.
- La foto es un despertador con el cielo de cada hora (los colores de `horas.js`), un vallecito redondo en el centro y el maquinista, que compara la hora con su reloj de bolsillo. La cámara mira
  de frente para que la carátula sea un círculo exacto: la escena mide 330 × 300, con el centro en (199, 156) y 100 de radio, y con esas medidas van la línea y la manecilla.
- El sol y la media luna de la manecilla van **por dentro del aro**: a ninguna hora tapan un número.
- Pesan 79 KB el reloj y 3 cada manecilla. Solo se mueve la manecilla: da una vuelta entera al llegar, con «todos».

```bash
cd valle3d && node retratos.mjs reloj.json <carpeta> && python3 reloj.py <carpeta>
```

Revisado por seis lados, de cerca (la mano con el reloj, el vallecito y las campanas) y en su tarjeta. Al hacerlo se corrigieron las patas, que flotaban; la luz del aro, que salía al revés, y el reloj de
bolsillo, que parecía un teléfono junto a la cara. Después, con seis días de velas reales de Coinbase: la luna, que era una bolita y tapaba el 9; las marcas, y «hacia la medianoche».

Pruebas: `graficos_vivos.mjs` (las cuentas; ratón, dedo y teclado; con huecos y sin red) y `test_api` (591).
