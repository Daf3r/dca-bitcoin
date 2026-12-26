# 679 · El atardecer

![El atardecer](../pulido-visual/tres-hermanos/679-el-atardecer.webp)

Salen por la puerta del mar, se sientan en la arena de atrás, con el faro enfrente, y el chiquitín se sube a los hombros del guía. Cuando pasa el tren, lo miran.

![La puerta del mar](../pulido-visual/tres-hermanos/679-la-puerta-del-mar.webp)

- Los días que el pueblo va a la playa no salen: el sitio está ocupado.
- Donde el chiquitín toca la cabeza del guía queda una sombra clara, sin borde (`osos.js: pielTocada`). Más oscura parecía un hueco en la nuca, y sin ella parecían un solo muñeco.
- Se sientan en lo alto de la arena, que ahí no es pareja. Al mover un asiento, se mide la arena en ese punto con `tres-lugares.js: pisoAbajo` y se deja a menos de 0.2 m.

## Qué se revisó
| Qué | Resultado |
|---|---|
| Los viajes de dos años, dos a dos | Lo más cerca que quedan es 1.01, en la puerta de la bodega (1 es tocarse). Sentados en el muelle, 0.97 |
| Con «Tú» en cada metro del camino, del 0 al 177 | Ningún roce, ni con él ni con un poste |
| 34 días que juntan todos los viajes con todos los momentos de la plaza | Nadie se encima |
| Sin el interruptor, en los tres mapas | Igual que `main` |

**Falta**: medir los cuadros por segundo en un aparato con tarjeta gráfica. Aquí no hay.
