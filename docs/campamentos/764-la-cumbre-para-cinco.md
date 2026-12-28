# 764 · La cumbre para cinco: la cena y la noche

Lote 28, segunda entrega. El más chico se veía aparte: los tres arriba y él solo en su repisa. Ahora **los tres mayores se sientan arriba y los dos amigos, él y Puppy, abajo**.

![La cena, en el valle](../pulido-visual/lote-28/cena-valle.webp)

En el [reino](../pulido-visual/lote-28/cena-reino.webp) y en el [remendado](../pulido-visual/lote-28/cena-remiendo.webp) es igual, con los sitios de cada mapa.

## Un solo lugar
- **Una punta de la manta cae sobre el tablado**, y abajo hay un cojín para cada uno (`tres-cosas.js: manta` y `tablado`; dónde van, en `tres-lugares.js: TABLADO`).
- **Se miran.** Mientras platican, uno de los de arriba se asoma y los dos de abajo voltean hacia él. Al descansar pasa cada 41 segundos y se turnan; si se asoma el de la camisita, el más chico lo saluda.
- El tablado del valle y el del reino quedaron medio metro más abajo que en la primera entrega. El del remendado se quedó igual, a 37 cm del medallón.
- La vista «Cumbre» mira un poco más abajo, para que quepan los cinco.

## La cena, de 18:47 a 19:20
| Desde las 18:46:48 (valle) | Qué pasa |
|---|---|
| 4 s | Se abre la trampilla y sube Puppy con la charola |
| 12 s | De pie, en la esquina de la manta, reparte: el tazón va de mano en mano hasta el de la camisita, el guía y el chiquitín |
| 23 s | Baja al tablado por las gradas. El chiquitín se hace para atrás y lo deja pasar |
| 28 s | Se sienta, **se quita el gorro** y lo deja a su lado: puesto, le tapaba la cara al chiquitín |
| 33 s | Le da su tazón al más chico y toma el suyo |
| 38 s | Comen los cinco, cada quien a su paso |
| El último medio minuto | Lo mismo, al revés: se pone el gorro, recoge y baja por la trampilla |

En el reino y en el remendado camina un poco más y todo se corre dos o tres segundos.

## La noche
Antes, Puppy se iba después de cenar y no volvía hasta las 7:00. Ahora (`peluche-noche.js`):

| Hora | Qué hace |
|---|---|
| 19:21 | Vuelve sin uniforme, ya con los trastes guardados. El más chico lo ve llegar y lo saluda |
| 19:30 a 20:30, el cuento | Lo oye sentado junto a su amigo |
| 20:30 | Se hace a un lado para que el más chico se acueste, y se duerme sentado |
| Al despertar | Espera a que su amigo se siente. Los dos se estiran |
| 7:41 | Se va a la plaza, y el más chico le dice adiós |

Si esa noche no hay cena, también llega: lo dice la hora, no la cena.

![La noche, en los tres mapas](../pulido-visual/lote-28/noche.webp)

## El más chico no se queda clavado
El dueño pidió más movilidad para los cuatro hermanos y Puppy. Lo grande va en la tercera entrega (ir en grupo y jugar por el valle); aquí, lo que cabe en la cumbre. **De 7:49 a 19:24, cada seis minutos, el más chico sube las gradas del tablado** (`peque-dia.js: visitas`):

- **Con ellos arriba**, el chiquitín le hace campo de un brinquito y lo saluda. Mira a lo lejos con la patita en la frente, brinca con los dos bracitos en alto y se baja.
- **Si andan abajo**, sube igual y los busca desde la orilla.
- Tarda unos 34 segundos. No sube en la cena, en el cuento ni dormidos, ni cuando no le alcanza el tiempo para volver.

![Sube y baja, en el valle y en el remendado](../pulido-visual/lote-28/visita.webp)

## Las fotos
`postales.mjs` sienta ahora a los cinco donde antes salían los tres: el más chico siempre, y Puppy de noche y al amanecer, que es cuando está. De día no sale, porque anda en la plaza. Una toma puede pedir a los tres solos con `hermanos: null`. Se rehicieron la espera, la portada fija, el portón, los fondos y las demás en que se ve la manta, en los tres mapas. En el remendado salen ahora también el telar del prado y la puerta roja del atajo, que son de los hermanos y están siempre: antes faltaban en la foto y aparecían de golpe al llegar el 3D.

## Lo que se midió
- `node valle3d/movimiento.mjs --fino cena tablado`, en los tres mapas: parejo, nadie dentro de nadie, ni una patita en el hocico. También se miden tres de las veces que el más chico sube: él solo, con ellos de pie y con ellos sentados. La cena mide ahora a los cinco (antes, al más chico no lo miraba). Lo corre `tests/el_puppy_chef.mjs`.
- `tests/los_cinco_se_ven.mjs` mira también la cena y el cuento, desde la portada, el teléfono y la vista de la cumbre.
- El archivo de Puppy pesa 73.7 KB en el valle, 74.1 en el reino y 75.3 en el remendado, sin comprimir. Su tope subió de 72 a 76. Lo común no creció: 162.3 KB de 168 en el reino y 114.8 de 120 en el remendado.
- **Menos dibujos por cuadro.** La franja de Historia a 1920 × 1080 llegó a 322, con un tope de 320. `una-pieza.js` junta ahora también los contornos de los pájaros y de la ropa, y las piezas que llegan de una en una entran a los tres segundos: 308, con todo lo de esta entrega. Se ve igual: `tests/un_dibujo.mjs` compara la imagen junta con la suelta.

## Lo que se sabe
- Desde el teléfono, la portada mira muy de lado: el de la camisita le tapa a ratos un tercio de la cara al guía cuando se arriman al libro, y dormido, Puppy le tapa parte de la cara al chiquitín.
- Los tres de arriba siguen en su sitio mientras descansan: solo se mueve el más chico. Y Puppy no sube con él, porque de día está en la plaza.
- En el remendado, desde la portada, el medallón tapa la mitad del chiquitín cuando está acostado.
