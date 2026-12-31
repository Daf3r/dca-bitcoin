# 817 · Arreglos de enero: los Reyes, los peces y el circo

Siete defectos vistos en `main` y corregidos en los cuatro mapas.

## 1. Las coronas de los Reyes
Quedaban en el aire, encima de las orejas. Ahora van a su medida y asentadas en la cabeza (`enseres.js: reyes`), y se ven bien por los seis lados.

## 2. El perro no se les pone delante
El 5 y el 6 de enero los Reyes llegan justo a donde el perro se sienta, y le tapaba la cara al de en medio. Esos dos días se sienta detrás de ellos y los mira (`mascotas.js: CON_REYES`). Los otros once días no estorba, y sigue en su sitio.

`tests/reyes_en_la_tele.mjs` recorre los trece días, a cuatro horas y durante toda la vuelta del perro, desde la portada y desde la plaza.

## 3. Los peces de la cubeta
Las colas flotaban aparte y los dos cuerpos se cruzaban arriba. Ahora cada cola nace en la punta de su pez, con su inclinación, y los dos se abren hacia los lados (`laguna.js`).

## 4. El circo
- **El letrero crece con la carpa.** Aparecía de golpe cuando la carpa ya estaba arriba. Ahora sale a media subida y crece poco a poco, sin aplastarse con la tela (`circo.js`; el sitio lo dice `ROTULO`).
- **El osezno pisa la pelota.** Tenía los zapatos planos sobre una bola, con aire por fuera. Ahora cada pie se inclina con ella.

## 5. Las manos del circo
El dueño las vio raras, y lo estaban: la misma patita servía para todo. Quien jalaba la cuerda la tenía con la mano abierta, el malabarista recibía las pelotas con el puño y los aplausos se quedaban a medio camino. Ahora cada una hace lo suyo:

| Quién | Antes | Ahora |
|---|---|---|
| El cartero y el globero, con la cuerda | Una mano abierta y la cuerda por fuera | Los dos puños alrededor; la cuerda pasa por ellos, cede y se tensa con cada jalón |
| La panadera, con el mazo | Lo sostenía por la cabeza y golpeaba en el aire | Lo agarra por el mango, con la otra mano en la cintura, y pega en la estaca |
| El malabarista | Dos puños, con las pelotas encima de los nudillos | Las palmas abiertas: cada pelota cae en una, la mano cede y la vuelve a lanzar. Empieza y termina con las tres en las manos |
| Su saludo | Una mano le tapaba la boca y las pelotas flotaban | Dos pelotas en un brazo y la otra en la mano que ofrece |
| El osezno, en la pelota | Una mano abierta y un puño | Las dos abiertas, para guardar el equilibrio |
| Los que aplauden | Las palmas no llegaban a tocarse, y se cruzaban | Se tocan y se separan parejo |

- **Las patitas se abren y se cierran.** Un gesto puede llevar `cierra: [izquierda, derecha]`, de 0 (la palma abierta) a 1 (el puño), y los dedos van solos, sin saltar (`osos.js: dedos`). Sin él, cada oso tiene las manos de siempre.
- **Un puño alrededor de un palo o una cuerda** sale de `gestos.js: empuna(punto, eje, …)`.
- **Lo que está en la mano pregunta dónde está la mano** (`circo.js: enSuMano`): las pelotas, el mazo y la cuerda se ponen después de mover al oso, no en un punto calculado aparte.
- El osezno inclina los pies con el mismo reloj que la pelota; antes iba con otro, y a ratos no casaban.

Medido con `movimiento.mjs --fino carpa ensayo funcion`: la carpa va pareja, y en las otras dos lo que queda señalado es la velocidad de una pelota lanzada, como antes. Pesa 2.5 KB más en cada mapa, comprimido; lo que un mapa trae de más que el valle no cambia (`la_malla`).

## 6. El borde del kiosco, con un punteado café
La cal desconchada busca su dibujo por el lado al que mira la pared. Las caras del kiosco miran a 45 grados exactos, y cada punto elegía un lado distinto. Ahora hay un margen de 2 % para decidirlo (`texturas.js: SALTADO` y `granoDe`). Vale para cualquier pieza de ocho caras.

## 7. El cartero atravesaba el nacimiento
En las mañanas y las tardes sin otra cosa en la plaza, de diciembre al 6 de enero, la vuelta del cartero pasaba por la maceta y por en medio del portal, en los cuatro mapas. Ahora da la vuelta antes (`valle3d/fuente/reparto.js`), todo el año: 26 m en lugar de 38, con dos paradas en lugar de tres para que siga andando lo mismo entre una y otra. Con los Reyes en camino nunca queda a menos de 1.8 m. `reyes_en_la_tele` revisa las cuatro vueltas que tardan él y su perro en repetirse; `caras.mjs` no encuentra a nadie tapado en ningún mapa.

Los demás lo rodean según por dónde va, así que al cambiar de escena caminan distinto en los pares en que hace su ronda (seis de los 23 del valle y siete de los 38 del remendado; `caminan_igual` se volvió a apuntar). Roces en los cambios de escena del calendario, antes y ahora: ninguno y un saltito de un cuadro en el valle, uno y uno en el reino, uno y uno en el remendado, 20 y 22 en la tortuga. Los de la tortuga ya estaban y van aparte (ver pendientes).

## Una prueba que dependía del minuto

`tele_3d` falló una vez en GitHub, y no por estos cambios: arrancó a las 19:54:57. A los :05 de cada diez minutos la tele tiene su función y se lleva la cámara, así que se la quitó a la prueba cuando ya estaba en la plaza y el nombre de la fiesta no salió. En la app es lo correcto. Ahora las cinco pruebas que mueven la cámara a mano empiezan en los :06 (`segunda_base.mjs: SIN_FUNCION`) y tienen nueve minutos libres.
