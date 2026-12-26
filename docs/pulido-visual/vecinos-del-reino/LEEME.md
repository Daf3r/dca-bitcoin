# Los vecinos propios del reino (bocetos)

Diez habitantes que solo viven en el reino, con el oficio que les da el mapa. Toman el turno de los vecinos de siempre: **no se suman osos**.
Todo es blanco de pelo, de diseño propio y modelado por todos los lados. No toca a los tres hermanos ni a «Tú».

**Estado:** los cuatro primeros, hechos y puestos en la plaza. Falta el visto bueno del dueño para seguir con los otros seis.

## Los diez

| Quién | De dónde sale su oficio | Silueta |
|---|---|---|
| **La reina** (hecha) | El castillo. Baja con la canasta y reparte el pan ella misma | Cuello de abanico, corona y falda de campana |
| **Quien pesca libros** (hecho) | La biblioteca de los libros que vuelan | Un libro abierto por sombrero y una red en alto |
| **La escudera y su caracol** (hechos) | Las murallas: les da la vuelta y talla la piedra | Una olla por casco, montada en un caracol con almenas y torrecita |
| **La aguadora** (hecha) | La cascada: llena la fuente y riega | Ancha: balancín y dos cubos; va descalza |
| La vidriera | El vitral del castillo | Un rosetón redondo a la espalda |
| El cantero | La capital en gradas | Cuadrado, con barba y un sillar al hombro |
| La colmenera | La lavanda y la milpa | Muy mayor y chiquita, con velo y colmena de paja |
| El heraldo | Las puertas y el tren | El más pequeño, con una trompeta más larga que él |
| El juglar | La plaza y el teleférico | Gorro de dos puntas y tres pelotas |
| La halconera | La peña y el muelle | El brazo en alto, con el halcón |

Los animales que solo viven aquí: **el caracol de la muralla** (hecho; de noche se le encienden las ventanas) y el halcón.

## Las láminas

| Archivo | Qué enseña |
|---|---|
| `seis-lados.webp` | Los cuatro, el caracol solo y la escudera montada, por seis lados |
| `siluetas.webp` | En color, en negro y al tamaño de un teléfono |
| `andando.webp` | Ocho cuadros de un paso de cada quien; abajo, el caracol se esconde |
| `plaza-dia.webp`, `plaza-noche.webp` | Puestos en la plaza, 1920 × 1080 |
| `portada-dia.webp`, `portada-noche.webp` | Como se ven en la portada, a 1920 |
| `telefono-dia.webp`, `telefono-noche.webp` | En un teléfono de 390, al doble de resolución |
| `muralla-dia.webp` | La ronda, al pie de la puerta grande, junto al guarda |

En las fotos dejan su turno la maestra, el globero, la abuela, el cartero y los dos oseznos. Se quedan la panadera, el músico y el pescador.
Es una foto de muestra: en la app se turnan, y las cartas, el pan, la música y la escuela siguen con quien las hace hoy.

## Cómo se ven y se miden

Nada de esto está en la app. `con-los-diez.mjs` los mete en las herramientas de `valle3d/` sin cambiarlas. Desde `valle3d/`, con sus librerías instaladas:

```bash
B=../docs/pulido-visual/vecinos-del-reino
export MUNDO=reino
node --import $B/con-los-diez.mjs $B/laminas.mjs seis hoja.png reina ronda     # seis lados
node --import $B/con-los-diez.mjs $B/laminas.mjs fila hoja.png reina ronda     # color, negro y teléfono
node --import $B/con-los-diez.mjs $B/laminas.mjs tira hoja.png reina caracol:1:1:esconde
node --import $B/con-los-diez.mjs $B/laminas.mjs pesa - reina ronda panadera   # dibujos y triángulos
python3 $B/tomas-1.py tomas && node --import $B/con-los-diez.mjs postales.mjs tomas/plaza-dia.json fotos
```

- `fuente/costura.js`: los tonos del reino y las piezas de tela, madera y metal que comparten.
- `fuente/gente-reino.js`: la ropa y el objeto de cada quien, y `LLEVA`, cómo carga lo suyo al andar.
- `fuente/bichos.js`: el caracol y la ronda (la escudera montada).
- `fuente/los-diez.js`: la entrada del archivo aparte.

## Lo que pesan

| | Dibujos | Triángulos |
|---|---|---|
| La reina | 2 | 83,600 |
| Quien pesca libros | 2 | 67,500 |
| La aguadora | 2 | 71,200 |
| La escudera, a pie | 2 | 54,200 |
| La ronda (escudera y caracol) | 4 | 101,800 |
| *La panadera, de siempre* | 2 | 73,300 |
| *El globero, de siempre* | 2 | 67,500 |
| *La maestra, de siempre* | 2 | 51,600 |

El código de los cuatro y el caracol ocupa unos 12 KB comprimido, en su archivo aparte: `valle-3d-reino.js` no crece.

**El relevo de la foto no pesa más**: los seis que ceden su turno suman 323,400 triángulos en 16 dibujos; los cuatro nuevos, con el caracol, 324,100 en 10.

**El reino ya va justo sin ellos.** `peso-mundo.mjs`, con todo el detalle y sin los nuevos, en Nochebuena a 390 × 844: 244 llamadas y 2.96 M triángulos;
con el pueblo lleno, 263 y 3.89 M, que ya pasa de 3.6 M. Falta medirlo como corre en la app (`VIVO=1`), con el detalle según la distancia.

## Lo que falla o falta

1. **La ronda es lo más pesado**: cuatro dibujos y casi el doble de triángulos que un vecino. Sale sola, nunca con otra pieza grande.
2. **La canasta, los cubos, la red y el cepillo van cosidos a la mano.** No se pueden soltar. Para que la aguadora ande sin balancín hará falta un segundo traje.
3. **Los cubos no cuelgan**: van firmes con la mano, sin mecerse.
4. **Al esconderse, los ojos del caracol se aplastan** en vez de meterse. Se corrige con los gestos.
5. **El cepillo montado es largo**: si la ronda pasa por delante de la panadería, le cruza la cara a la panadera. Su camino tendrá que ir por la orilla de la plaza.
6. **La cabeza de la reina se pierde en negro**: el cuello se la come. La salvan la corona y la falda.
7. **De perfil, el palo de la red cruza la cara** de quien pesca libros. En la plaza irá siempre de frente o de tres cuartos.
8. **Sin revisar todavía**: `movimiento.mjs --fino`, `caras.mjs` y `holgura.mjs` (miden guiones, y aún no los hay), la lluvia, la ropa de Navidad, un aparato con tarjeta gráfica y un teléfono real.
9. **Para el lote**: en la app, `valle-3d-los-diez.js` ya es el archivo del mundo remendado, y `montar.js`, `movimiento.mjs`, `holgura.mjs` y `peso.mjs` lo piden por ese nombre fijo. El del reino necesita nombre propio, y esa búsqueda tendrá que ser por mapa.
