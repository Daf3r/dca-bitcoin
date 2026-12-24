# 492 · La bodega

Idea 92 de [la próxima versión](../proxima-version.md). En «Movimientos», cada compra es un saquito y hay una repisa por mes (`bodega.js`).

## Qué se ve
- **El tamaño del saquito son sus sats.** Es un bulto, así que lo que crece es el volumen (raíz cúbica): el doble de alto son ocho veces los sats. La vara es una
  compra grande de las de siempre (nueve de cada diez son menores), no la más grande de todas: con esa, una sola compra enorme dejaba a las demás en migas.
- Una **venta** es un saquito que ya no está: queda su sitio marcado con una raya punteada. Un **traslado** no junta ni saca, y no sale.
- Tocar un saquito abre su comprobante. El cartel de arriba dice «La bodega» y, al señalar uno, su fecha y sus sats. Al señalar una fila de la lista se asoma el suyo.
- La compra recién anotada **cae en su sitio** la primera vez que se entra.
- Cuenta lo que la lista enseña: respeta la búsqueda, los filtros y las fechas. No sale ordenada por monto o por sats, porque ahí la lista no va por meses.
- Como la franja del año [475], no lleva precio ni compara montos con palabras: es una forma de encontrar una compra, no un marcador.

## En cada pantalla
- **Monitor (1400 px o más)**: un mueble de tres repisas al lado de la lista, que se queda quieto y la acompaña. Cuando el mes que se lee ya no está en las repisas,
  pasan los tres siguientes; su placa se enciende. Caben dos filas por repisa, los más viejos detrás.
- **Teléfono y tableta**: las tres últimas repisas encima de la lista, que se deslizan. Una fila por repisa; si no caben todos están los más nuevos y un cartelito dice
  «y 9 más». Aquí no persigue a la lista.
- **Teclado**: una sola entrada con el tabulador; ← y → de saquito en saquito, ↑ y ↓ de repisa en repisa, Inicio y Fin.
- De noche el cuarto queda a la luz de sus dos faroles (`html[data-cielo="noche"]`): es la misma foto, con un velo cálido y dos resplandores en CSS.

## Las fotos
El mueble y los saquitos están modelados en `valle3d/fuente/bodega.js`, que no entra en la app. Para rehacerlos:

```bash
cd valle3d && node retratos.mjs bodega.json <carpeta>
python valle3d/fotos.py <carpeta>
```

Salen `foto-bodega.webp` (el mueble), `foto-bodega-repisa.webp` (una repisa recortada de él, para el teléfono) y `foto-saquitos.webp` (los tres saquitos en una tira).

## Lo que muerde
- Los sitios de las repisas van en porcentaje sobre la foto (`.bo-repisa:nth-child`): si se cambia la cámara o el alto del mueble, se vuelven a medir.
- La repisa vacía se ve desde el primer momento (`.bo-via:empty`) mientras llega `bodega.js`: sin ella, la lista daba un salto al abrir la pestaña.
- El ancho de la página en Movimientos va en `rem` desde 1600 px (`max(1450px, 90.625rem)`): a 2560 la letra crece, y con píxeles fijos la lista se quedaba tan estrecha que plegaba los filtros.
- Las repisas llevan `data-mes`, igual que la franja del año: en una prueba, `.fr-mes[data-mes=…]`.
- `franja-ano.js: avisarMes` es quien dice qué mes se está viendo. La bodega solo escucha.
- Los saquitos son un botón con dos `::before`/`::after`, sin nodos de más: con mil compras `test_ui` no deja crecer la página más de 1100.

Pruebas: `node tests/bodega.mjs` y las cuentas en `tests/test_lib.mjs`.
