# 606 · Pesca en la laguna

Lote 16, idea 46. Un juego de un minuto con el pescador, **desde su muelle de siempre**. En «Recorrer el valle», lugar **Laguna**, botón **Pescar un minuto**.

## Cómo se juega
- **Lanzar**, esperar a que la boya se hunda y **¡Jala!**. Con un solo botón, o tocando la laguna. Antes de tiempo, el pez se espanta; tarde, se suelta y viene otro.
- El minuto cuenta desde el primer lance. Si algo ya picó cuando se acaba, se puede sacar. Jalando a tiempo salen de cuatro a once cosas.
- Salen diez: mojarra, plateada, tilapia, guapote, bagre (más de tarde y de madrugada), camarón, cangrejo, la mojarra dorada (rara), una bota y, solo después de esa, la otra bota. Lo que aún no ha salido pica un poco más.
- Al final, lo que nada **vuelve al agua**: brinca de la cubeta, uno tras otro. Las botas se quedan en las tablas hasta que se empieza otra vez.
- Cada cosa nueva queda en el **cuaderno de avistamientos** con su fecha. Lo que falta se ve como una sombra, y al tocarla da su pista. Se guarda en el aparato (`libro.pesca`), como el gato: no hay servidor ni tabla de quién pesca más.
- No hay nada del libro: ni sats, ni precio. Vale igual para quien solo mira.

## Cuándo se ofrece
Cuando el pescador está en su muelle y en lo suyo (`valle.muelle`). Con lluvia lleva paraguas, en Sábado de Gloria y en la canícula la laguna es de los que se bañan, y en faena de milpa no está: entonces no sale el botón. Si algo de eso empieza a media partida, se acaba sola.

## Cómo está hecho
- `app/static/pesca.js`: qué puede salir y las reglas (`partida`), sin nada de dibujo. Se prueban solas.
- `valle3d/fuente/pesca.js`: corre la partida con el reloj del valle y dibuja lo que dice su fase: la caña que se dobla, el hilo, la boya, la sombra del pez, la salpicada y las manos del pescador. Las posturas se acercan con arranque y frenada suaves (`sigue`), y la punta de la caña cae sola encima de la cubeta (`sobre`).
- `valle3d/fuente/peces.js`: los diez modelos, colgados de la boca.
- En lo común solo hay una línea por archivo: `vida.js` (`s.suple`, lo que hace un vecino mientras juega con alguien), `montar.js` (la vista `pesca`, `pesca()` y `muelle`) y `recorrido.js`.
- `app/static/pesca-juego.js`: el cartel y los botones. Se hacen una vez por partida y solo cambia lo que dicen: así el botón no pierde el foco justo al jalar.
- `foto-peces.webp`: arriba la foto y abajo la sombra. Tomas en `valle3d/pesca.json`: `node retratos.mjs pesca.json <carpeta>` y `python3 fotos.py <carpeta>`.

**La otra orilla no se toca**: es del lote 8. La boya cae entre x 37.5 y 39, z 99, a este lado, lejos de los patos y de la barca.

## Visto en imagen
Los diez modelos por seis lados. La escena, fase por fase (reposo, atrás, lance, espera, tanteo, picada, salida, lo enseña, se voltea, lo deja y el regreso al agua). Se corrigió:
- la mano izquierda, que al empezar la espera se iba a la cara;
- el lance, que daba un tirón (de 802 a 353 medidas por segundo, en la mano que lanza);
- el pez, que bajaba rozando la cubeta: ahora primero queda encima y después baja;
- el saludo, que rozaba el ala del sombrero;
- el tamaño del cangrejo y el del camarón (al 60 %), que tapaban la mano;
- el hilo, que en el primer medio segundo salía recto por encima del sombrero: la boya cuelga de la punta desde el primer cuadro.

## Prueba
`tests/la_pesca.mjs`: las reglas en sesenta partidas; el pescador durante un minuto en el valle, menos de 320 llamadas de dibujo y que la lluvia lo libera; y en la app, del cuaderno a la laguna, una partida con el teclado y el botón, y la foto en el cuaderno.
