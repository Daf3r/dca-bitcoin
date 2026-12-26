# Bocetos del modo TV

El dueño siente que la tele está muy llena. Aquí se mide lo que sale hoy y se proponen tres maneras de despejarla, montadas sobre la app de verdad, con el valle en 3D: **la B, el letrero**; **la B con el vuelo de la compra** (la que recomiendo), y **la D, el renglón**. **Nada de esto está en la app**: cuando se escoja una, otra sesión la construye. Todas las cifras son de ejemplo (`tests/servidor_prueba.py`).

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

## Las tres primeras

Están en `primera/`, tal como se enseñaron: **A**, casi nada (un bloque de texto); **B**, el valle lo cuenta (un letrero y un cartero grandes en primer plano); **C**, de cine (la cámara vuela y sale una cosa enorme). De la B gustó «en cierta parte». De ahí salen las dos que quedan.

## B pulida, el letrero

En el cielo, solo el saldo. Lo demás lo dice un letrero plantado en el prado.

- **El letrero** (`letrero-prado.js`): arriba, la hora y el precio, fijos; abajo, una tabla que se da la vuelta. Del alto de un oso y un quinto del ancho de la pantalla. Letra de 36 px a 1920. Del poste cuelga un farolito que se enciende con los del pueblo y alumbra la tabla, la carta y la cara del cartero.
- **La zona segura**: muchas teles recortan hasta un 5 % por lado (54 px a 1080). La cámara de la B mira 58 px más abajo (`valle-tv.mjs`, `window.__baja`), y así el letrero acaba cerca del 1015.
- **Los turnos**: «hoy valen» vuelve cada minuto; la compra, lo que falta, el resultado (sin color), el bloque y la fecha, cada cinco. Al decir lo que falta se encienden en la montaña «1M» y «Vamos aquí».
- **La piel**: madera y tejas en el valle; sillares, azul y oro en el reino. Todo lo que cambia está en `PIEL`: cuatro funciones y los colores del pasto y la flor. Un mapa nuevo escribe la suya.
- **El cartero**: al entrar una compra, y una vez por hora. Sale de donde lo tenga su guion, cruza el prado, cuelga un sobre lacrado en el gancho, la tabla gira y dice la compra, saluda y la lee. Se va de tres cuartos por delante de la plaza hasta salir por la izquierda, el globero le dice adiós si tiene la patita libre, y vuelve a entrar por ese lado. Así no da la espalda ni tapa caras. Unos 80 s, a 2.1 m/s. Lo que lleve en las manos lo guarda mientras dura la visita.
- **Un solo momento grande**: al llegar a una meta (`tomas/meta.json`). La compra ya la cuenta el cartero y la hora en punto, la campana.
- **Dónde se planta**: `CLAROS.a`, bajo la plaza. Los viernes de fogata, en `CLAROS.b`, a la derecha. Si una fiesta ocupa los dos, no se planta y los datos suben al cielo, como en D. El circo usa la derecha: esos días se queda en `a`.
- **Sin 3D** solo existe el mapa del valle: la foto de la misma pieza (`letrero-dia.webp` y `letrero-noche.webp`, de `pieza.mjs`) con las letras de la página encima. No hay cartero. Con «Ninguno», la tabla cambia sin moverse.
- **Números largos**: desde diez cifras se quita «para 1 BTC» (lo dice el rótulo de la cumbre), y el resultado va sin centavos desde 100,000 dólares. Así la letra no se encoge por debajo de 28 px.

Al construirla hay que tener en cuenta:

- La luz del farolito es `LAMPARAS[14]`, libre en la tele. En el prado de delante (`villa`, en `materiales.js`) solo alumbran nueve lámparas y la 14 no es una de ellas: el boceto la suma en `valle-tv.mjs` para `z > 112`.
- El farolero sube de la barra de abajo, de 17:30 a 18:15, justo por donde está el letrero. `luces.js: ABAJO` tiene que pasar por su izquierda; el boceto lo hace en `valle-tv.mjs`. A esa hora el cartero no debe salir.
- Las letras del letrero no se mueven, y eso marca una OLED. Calculado con un día entero (`quemado-letrero.py`): quieto, el punto peor está encendido el 100 % del tiempo; si la hora y el precio cambian de lado cada hora, el 92 %; si además se corren 4 puntos dentro de su tabla cada diez minutos, el 63 %. Hacen falta las dos cosas. No está en el boceto.

## B con el vuelo de la compra

La misma B con una diferencia: al entrar una compra no sale el cartero, vuela la cámara (`tomas/compra.json`). Va con «Tú», sale la cifra enorme y vuelve al letrero, que mientras tanto ya cambió a «compra». Son 16.4 s. El cartero queda para la vuelta de cada hora, con la última compra.

- Dos compras seguidas: la segunda no repite el vuelo; el letrero dice la última y el cartero la trae a la hora siguiente.
- Con «Esenciales» o «Ninguno» no hay vuelo: la tabla cambia y ya.

## D, el renglón

A con momentos de C. Un bloque arriba a la izquierda: la hora y el precio, el saldo, y un renglón que se turna (20 s puesto y 10 de cielo vacío). La cámara vuela en tres casos: la hora en punto, una compra y una meta (`tomas/*.json`).

- El bloque se corre entre doce sitios, hasta 24 px a cada lado y 32 abajo. Con eso ningún punto de la cifra queda siempre encendido; hoy lo está el 3.9 % (`quemado.py`).

## En las dos

- La tinta la decide la luz del valle y un velo del color del cielo la sostiene. Sin él, al atardecer el renglón queda en 1.5 a 1; con él, el mínimo es 5.2 (`contraste.mjs` y `contraste.py`). Con lluvia el velo es otro: de niebla clara de día y oscuro al atardecer.
- El saldo guarda sus 8 px con la montaña con todos los saldos probados (`medidas.mjs`).
- El cuadro de la historia, a las :05 y :15, no cambia.

## Cómo se hacen

```bash
export PYTHON=…                              # un Python con lo de app/requirements.txt, numpy y Pillow
node valle-tv.mjs <js>                       # compila aparte el valle con el letrero y el cartero (no toca app/)
node antes.mjs <carpeta> reino medio 20 1920 1080
node bocetos.mjs <js> <carpeta> <plan.json>  # A, B, C, D y P: qué mapa, hora y dato sale en cada foto
node tira.mjs <js> <carpeta> <plan.json>     # la B pulida segundo a segundo; con «mide», si el cartero da saltos
node sencilla.mjs <carpeta> <plan.json>      # sin 3D
node pelicula.mjs … && node letras.mjs … && python pelicula.py …   # los vuelos, en vídeo
```

`boceto.js` y `boceto.css` ponen las versiones sobre la app abierta en `#tv`, con sus datos. `pagina/` es la página donde se comparan.
