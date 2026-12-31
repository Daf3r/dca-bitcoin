# 813 · Las tomas de la tele

Una toma es un rato de menos de un minuto que se cuenta solo con la cámara: sin texto, sin paneles y sin el saldo ([816](816-nada-estorba-en-la-tele.md)). El dueño aprobó veinte ideas. Aquí están las que ya se ven.

| Toma | Qué se cuenta | Mapas | Cuándo | Segundos |
|---|---|---|---|---|
| Casa por casa | Una ventana se prende, alguien se estira, sale el humo de su cocina, y la plaza se va llenando | Los cuatro | 5:05, todos los días | 53 |
| El valle sale de la neblina | La torre sola, las casas con ella entre una y otra, la plaza desde arriba y el valle entero, limpio | Los cuatro | Antes de las 8, los días de neblina | 54 |
| La canción de la plaza | Los vecinos se acercan a quien toca; las patitas en las cuerdas y las caras de quienes oyen | Los cuatro | De 8 a 20; en el reino y en la tortuga, cuando la plaza cocina | 50 |
| A la altura del gato | El pueblo desde el suelo, por delante de las casas | Los cuatro | De 6 a 22, sin lluvia | 52 |
| Lo que cuenta la fogata | Las brasas, quien cuenta, quienes oyen y las chispas hasta el cielo | Los cuatro | Las noches de fogata | 48 |
| La función del cielo | La tarima que flota en el reino ([814](814-el-cielo-del-reino.md)) | Reino | Cada hora, de 5:30 a 22:00 | 44 a 48 |

## Cómo se hace una

En `valle3d/fuente/tomas-guion.js: GUION` se escribe qué se mira y en qué segundo: a qué punto, cuántos metros caben a lo alto y desde qué lado. `tomas.js` busca por dónde pasar para que nada tape, y mientras se filma se aparta si alguien se va a atravesar. Los sitios de cada mapa van en su `tomas-lugares.js`. El mismo id se pone en `PROGRAMAS` ([805](805-la-parrilla-de-la-tele.md)) con `toma: true`, y dice en qué mapa, a qué horas y con qué clima cabe.

Lo que se le puede pedir a una mirada:

- `ve`: a quiénes se les debe ver entera la cara. `detalle`: de quiénes se enseña solo una parte, como las patitas.
- `firme`: casi no se aparta de lo pedido. `fija`: nada. `libre`: no importa si algo tapa ese punto, porque es de lejos.
- `pared`: lo que se mira es una pared, y no se estorba a sí misma. `aire`: es en el cielo, y no hay nada que estorbe.

**Si una toma no se puede contar** (llueve, nadie toca, no se ve de ningún lado), la tele se va un rato con un vecino. No se nota la espera.

## Lo que el valle aprendió a hacer

- **Acercarse y volver** (`de-visita.js`): un vecino deja lo suyo, camina hasta un sitio libre, se queda y regresa a lo que estaba haciendo. `paso-libre.js` dice por dónde sin rozar a nadie; la usa también el cartero.
- **Llegar caminando** (`cede.js: llegaDesde`), para la plaza que se llena.
- **Madrugar** (`madruga.js`): antes de «Casa por casa» la plaza tiene una o dos personas. Los demás salen mientras la cámara va por las ventanas.
- **Alguien detrás de la ventana** (`ventanas-vivas.js`): la luz, la cortina y la sombra de quien vive ahí. Abre la cortina, se estira, bosteza, lee, saluda o apaga.
- **Oír**: quien escucha la canción se mece con ella.
- **Los aleros, de cerca** (`aldea.js: cabios`): las puntas de las vigas iban derechas y salían por entre las tejas, como triángulos oscuros. Ahora bajan pegadas a su techo. Son las mismas piezas, así que no pesa más.

Pruebas: `tests/tele_en_vivo.mjs` y `tests/tele_parrilla.mjs`.
