# 869 · Nada liso: la textura de cada material

El dueño lo dijo así: que no se vea «todo liso, solo como modelado 3D». Hasta aquí cada pieza era de un color parejo. Ahora la cal tiene brochazo, la teja desgaste, la madera veta, la piedra junta y grieta, y el zacate, briznas. Las formas no cambian, y los osos y los animales tampoco.

**Decidido: la media (0.75), en los tres mapas. No se vuelve a preguntar.**

| | De cerca, de día y de noche |
|---|---|
| El valle | ![](869/media-valle.webp) |
| El reino | ![](869/media-reino.webp) |
| El remendado | ![](869/media-remendado.webp) |

La portada: [los tres mapas, de día y de noche](869/media-portadas.webp) y [en el teléfono](869/media-telefono.webp).

## Lo de cada mapa
- **El valle**: teja de barro, cal con brochazo, madera con veta, adoquín gastado, roca, nieve, zacate y agua con crestas.
- **El reino**: sillar labrado a cincel con su junta (`pena.js: LABRADA`), pizarra en los techos y estandartes de tela.
- **El remendado**: lona, fieltro y tejido (`tela.js`, `capa.js`), concreto en la ciudad y el metal rayado del rey.

## Lo que se corrigió de la muestra
- El zacate de lo empinado parecía pelaje: ahí lleva la mitad.
- La teja y la pizarra eran iguales en todas las filas: ahora cada una lleva su mancha.
- De lejos la textura brillaba: se apaga antes de caer en menos de un punto de la pantalla.
- El río tenía dos dibujos encimados: ahora las crestas bajan con la corriente.

## La muestra con la que se escogió
Solo en el valle, en tres fuerzas.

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
| | Hoy | Con la media |
|---|---|---|
| Llamadas de dibujo, portada de día: valle / reino / remendado | 222 / 233 / 234 | 222 / 233 / 234 |
| Triángulos | 2.910 / 3.355 / 3.051 M | 2.910 / 3.355 / 3.051 M |
| Memoria de las formas, en el valle | 72.4 MB | 76.2 MB, más unos 6 MB de textura |
| Lo que baja todo el mundo, comprimido | 797 KB | 795.2 KB, con lo del [871](871-lo-que-se-baja-despues.md) aparte |
| Lo propio del reino / del remendado | 167.5 / 118.6 KB | 163.3 / 115.2 KB, igual |
| La PC del dueño, el valle a 1697 × 781 (×1.5) | 170 cuadros por segundo, 11.1 ms | 186 y 11.0 ms |
| El iPhone 15 Pro Max del dueño, el valle a 430 × 819 (×2) | 59 y 18.9 ms | 60 y 16.0 ms |

**No cuesta nada en los dos aparatos**: las diferencias son ruido. Son medidas cortas y solo del valle. Sin tarjeta gráfica un cuadro tardaba un 29 % más, porque ahí el procesador hace a mano cada lectura de textura; con tarjeta eso va en su propio circuito.

**Red de seguridad**: en los niveles bajos de la calidad automática la textura se apaga poco a poco (`ajuste.js: NIVELES`, el cuarto número). Apagada no se lee ninguna textura.

Se miró en Navidad, con aguacero y el 15 de septiembre, en los tres mapas. El reino en Navidad, de noche, da 3.615 M de triángulos, igual que antes de la textura.

## Lo que se probó y no
- Calcular el dibujo en cada punto, como antes en los rincones: costaba el doble.
- La cal con vetas largas parecía huella de dedo; el zacate, cuero. Se rehicieron.
- La roca con la grieta muy marcada perdía sus planos grandes: ahora los planos llevan más contraste y la grieta, menos.
