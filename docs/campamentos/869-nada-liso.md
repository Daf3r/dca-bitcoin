# 869 · Nada liso: la textura de cada material

El dueño lo dijo así: que no se vea «todo liso, solo como modelado 3D». Hasta aquí cada pieza era de un color parejo. Ahora la cal tiene brochazo, la teja desgaste, la madera veta, la piedra junta y grieta, y el zacate, briznas. Las formas no cambian, y los osos y los animales tampoco.

**Decidido: la media (0.75), en los tres mapas.** Lo que sigue es la muestra con la que se escogió, solo en el valle; el reino y el remendado tienen el mismo juego, apagado (`texturas-mundo.js: fuerza: 0`), hasta que cada uno tenga sus materiales.

| De cerca | |
|---|---|
| ![Hoy, suave, media y fuerte: una casa, el piso, la montaña, la loma, el río y la escuela](869/cerca.webp) | Hoy, **suave** (0.45), **media** (0.75) y **fuerte** (1.1) |

![Trozos de la portada a su tamaño, con las cuatro](869/portada.webp)

De noche y al atardecer: [noche](869/noche.webp), [atardecer](869/tarde.webp).

## Cómo está hecho
- **`texturas.js`**, común a todos los mapas: 18 dibujos de 256 puntos por lado (128 en el teléfono) que se repiten, hechos por código al abrir. No se baja ninguna imagen. Cada dibujo guarda cuánto aclara, hacia dónde se inclina y qué altura tiene, y trae sus versiones de lejos: así no parpadea.
- **Cada pieza sabe de qué es** (`util.js`, atributo `piel`): su material, hacia dónde corre la veta, el canto que se gasta y a qué altura está del suelo, para que la tierra y la humedad suban por el pie. El material sale solo del color; donde no acierta, se dice (`de: 'piedra'`).
- **El suelo y el agua** leen el mismo juego: roca, nieve, arena, tierra o zacate según el punto, y crestas que bajan con la corriente.
- **Cada mapa** pone en su `texturas-mundo.js` cuánto se nota, sus materiales propios y qué color es de qué.
- **El ruido de los sombreadores** (`RUIDO`) también se lee ya hecho, en lo que arma `mate()`. Un sombreador suelto lo sigue calculando.

## Lo que se midió
Es lo mismo en las tres fuerzas: solo cambia un número.

| | Hoy | Con textura |
|---|---|---|
| Llamadas de dibujo, portada del valle | 222 | 222 |
| Triángulos | 2.910 M | 2.910 M |
| Memoria de las formas | 72.4 MB | 76.2 MB, más unos 6 MB de textura |
| Lo que se baja (motor común, comprimido) | 797 KB | 803 KB |
| Lo propio del reino / del remendado | 167.5 / 119.2 KB | 167.5 / 118.6 KB |
| Un cuadro de la portada, sin tarjeta gráfica | 1307 ms | 1685 ms (+29 %) |
| El mismo cuadro, sin contar las lecturas de textura | 1358 ms | 1268 ms (−7 %) |

El +29 % pasa del 10 % que nos pusimos. Aquí no hay tarjeta gráfica y el procesador hace a mano cada lectura de textura, que es justo lo que una tarjeta hace en su propio circuito; las cuentas, que sí le cuestan, bajaron. **Falta verlo en un iPhone y en un PC de verdad antes de darlo por bueno.** Si pesara, `suelo.js` y `mate()` pueden dejar de leerla en los niveles bajos de la calidad automática.

## Lo que se probó y no
- Calcular el dibujo en cada punto, como antes en los rincones: costaba el doble.
- La cal con vetas largas parecía huella de dedo; el zacate, cuero. Se rehicieron.
- La roca con la grieta muy marcada perdía sus planos grandes: ahora los planos llevan más contraste y la grieta, menos.
