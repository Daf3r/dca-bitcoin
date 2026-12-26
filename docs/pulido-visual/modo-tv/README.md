# Bocetos del modo TV

El dueño siente que la tele está muy llena. Aquí se mide lo que sale hoy y se proponen tres versiones montadas sobre la app de verdad, con el valle en 3D. **Nada de esto está en la app**: cuando se escoja una, otra sesión la construye. Todas las cifras son de ejemplo (`tests/servidor_prueba.py`).

## Lo que sale hoy

Medido a 1920 × 1080 en el valle de siempre, a las 20 h (`node antes.mjs …`). «Letra» es la más grande y la más chica de cada cosa, en píxeles. En una tele de 55" a tres metros, por debajo de 28 px se lee con esfuerzo y por debajo de 20 px hay que acercarse (es un cálculo por tamaño de letra; en su sala no se ha probado).

| Qué sale | Pantalla | Letra | Se repite | Desde el sofá |
|---|---|---|---|---|
| «Libro DCA» | 0.6 % | 41 | No | No dice nada: en casa ya se sabe qué es |
| «Saldo del libro» | 0.3 % | 26 | Lo repite la cifra | Sobra: es la cifra más grande |
| El saldo | 3.5 % | 129 | No | **Es lo que se viene a ver** |
| «valen $413.37 · −$54.70 (−11.7%)» | 1.3 % | 28 | Lleva el precio dentro | El valor interesa. La diferencia, de vez en cuando |
| Último movimiento | 1.9 % | 25 / 17 | No | Interesa el día en que pasa. Lo chico obliga a acercarse |
| Traza del precio y «En línea» | 3.3 % | 21 / 20 | El precio, por segunda vez | Con pocas lecturas es una raya recta. «En línea» solo importa si falla |
| Último bloque | 4.6 % | 59 / 17 | No | La tarjeta más grande para el dato menos usado |
| Hora y fecha | 1.3 % | 36 / 18 | La torre del pueblo también da la hora | La hora sí. La fecha va en letra de 18 px |
| Precio de BTC | 1.1 % | 33 / 20 | Está otra vez en la traza | Sí |
| 100k, 1M y «Vamos aquí» | 0.6 % | 36 / 25 | Los letreros del camino ya dicen las etapas | La píldora naranja es lo que más llama de toda la montaña |

- Son **doce cosas a la vez** en el valle de siempre y once en el reino, donde la traza y el bloque se turnan cada 40 s.
- El precio sale en dos sitios y la hora en otros dos.
- Fuera del saldo, todo pesa casi igual: entre 25 y 59 px, con su icono, su etiqueta y su tarjeta. La vista no sabe por dónde empezar.
- Las tarjetas de la izquierda tapan el cielo y el lago.
- A 3840 la letra crece 1.5 veces y no 2: en una tele que se anuncie con 3840 puntos todo se ve una cuarta parte más chico.
- De esto no se toca nada: el paseo de la cámara, el marco de fotos, la fiesta de una compra, el atardecer y la noche en que la tele duerme.

## Las tres versiones

**A · Casi nada.** Un solo bloque arriba a la izquierda: un renglón con la hora y el precio, el saldo, y debajo un renglón que se turna. Sin tarjetas y sin rótulos.
- El renglón se queda 20 s, se va y deja 10 s de cielo vacío. «Hoy valen…» vuelve cada minuto; la última compra, lo que falta y el último bloque, cada cuatro.
- Al decir lo que falta se enciende en la montaña solo el nombre de esa cumbre, y se apaga al irse.

**B · El valle lo cuenta.** En el cielo queda solo el saldo. Quien mira está en un mirador, y el mirador tiene su letrero de madera sobre el prado: la hora y el precio.
- La tabla del precio se da la vuelta cada minuto y por detrás dice lo que vale el libro; a los 15 s vuelve.
- Cada cuatro minutos el cartero se asoma por detrás del letrero con la última compra en su carta, y a los 12 s se va.

**C · De cine.** La pantalla se queda sin una sola letra. Cada minuto la cámara vuela a un lugar y ahí sale una cosa, enorme: el saldo sobre el cielo, la hora junto al reloj de la torre, el precio sobre el lago y la última compra con quien sube.
- El saldo sale un minuto sí y otro no; los demás, cada seis. Al tocar cualquier tecla sale todo.

## Cómo se hacen

```bash
export PYTHON=…                              # un Python con lo de app/requirements.txt
node valle-tv.mjs <js>                       # compila aparte el valle con el letrero y el cartero (no toca app/)
node antes.mjs <carpeta> reino medio 20 1920 1080
node bocetos.mjs <js> <carpeta> <plan.json>  # el plan dice mapa, hora, versión y qué dato sale en cada foto
```

`boceto.js` y `boceto.css` son A, B y C sobre la app abierta en `#tv`, con sus datos; `letrero.js`, lo que B planta en el valle.
