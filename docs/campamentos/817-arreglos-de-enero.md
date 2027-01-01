# 817 · Arreglos de enero: los Reyes, los peces y el circo

Once defectos vistos en `main` y corregidos en todos los mapas.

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

Los demás lo rodean según por dónde va, así que al cambiar de escena caminan distinto en los pares en que hace su ronda (seis de los 23 del valle y ocho de los 38 del remendado; `caminan_igual` se volvió a apuntar). Roces en los cambios de escena del calendario, antes y ahora: ninguno y un saltito de un cuadro en el valle, uno y uno en el reino, uno y uno en el remendado, 20 y 22 en la tortuga. Los de la tortuga ya estaban y van aparte (ver pendientes).

Al moverse la vuelta aparecieron en el remendado dos apuros que ya estaban y que `medio_metro` no veía, porque solo prueba desde un segundo del reloj:
- **El rey deja el trono** con los dos oseznos todavía sentados a sus pies, y su capa les pasaba a 30 o 40 cm. Ahora se sientan 30 cm más afuera y la grada es más ancha, para que quepan enteros. Medido desde doce segundos distintos: nunca menos de medio metro.
- **El del martillo**, cuando empieza a llover, daba la vuelta por entre dos puestos del mercado, con la capa a 12 cm de uno. Ahora entra cuatro segundos después, cuando los demás ya se guardaron, y pasa por la plaza. Medido desde ocho.

`holgura.mjs` acepta ahora `--desde`, para probar desde otro segundo.

**Dónde se para.** El primer sitio que se escogió le quedaba justo a otros: desde un segundo del reloj, la cámara del gato pasaba a 29 cm de él. Cambiar dónde se para mueve también a su perro y a quienes lo rodean, así que se probaron veinte sitios contra todo a la vez: que no le tape la cara a nadie, que el perro no se meta en el portal, el paseo del gato, la carta de la tele y el medio metro del remendado. Quedó en `para: 0.18` (`vida.js`).

**Al volver de colgar la carta de la tele** se volteaba de golpe si su guion giraba justo entonces (hasta 7.9 radianes por segundo, según el rato). Ahora tarda medio segundo más en acomodarse y lo que le falta por girar se sigue de un cuadro al otro, así que ya no puede dar la vuelta entera por el otro lado (`cartero-tele.js: ACOMODA`). Lo más rápido que gira ahora, en los cuatro mapas, es 4.5.

## 8. Los vecinos ya no se rozan al cambiar de escena
En la tortuga eran unos veinticinco cambios, de los 260 que traen dos años de calendario, en los que una cabeza o una mano se metía un instante en la de otro: casi siempre en la salida de atrás de las casas, donde uno entra mientras otro sale. Cada uno lleva ahora su turno en `tortuga/pasos-arrecife.js: TURNOS`: quién espera, y cuánto.

Los que se repetían en todos los mapas van en `momentos.js: DE_TODOS`: la mano de la maestra en la cabeza del osezno al empezar la lluvia, la misma maestra y el cartero después de los dulces, los dos oseznos al ir de los elotes a la piñata, y el osezno y el pescador al acabar la posada. Este último era el peor: casi un metro, durante más de un segundo. El reino tenía además cinco suyos (`reino/pasos-reino.js`), la tortuga dos más en diciembre, y el remendado, uno (`remiendo/los-diez.js`).

**Cómo se mide desde ahora.** Un cambio suelto parte de una plaza recién puesta, y ahí se escapaban roces de verdad y salían otros que no ocurren. `movimiento.mjs --dias 1/4` camina **días enteros** del calendario, los que juntos traen todos los cambios (unos 85 por mapa), cada quien desde donde lo dejó la escena de antes y con el portal puesto en diciembre. Se repite con otro `--desde`, porque depende del segundo en que se abrió la app.

En el remendado la medida todavía avisa de dos cosas el 31 de diciembre, y ninguna es un roce en la app: al de la armadura, que vuela más rápido de lo que ella espera, y a Puppy con el osezno, que esa mañana está con sus hermanos, en otro lado.

## 9. La barrita de arriba no hace recalcular la página entera
Al bajar en el escritorio aparece la barrita con el saldo, y una variable de la raíz (`--pe-top`, el hueco que deja arriba) cambiaba con ella. Como es de la raíz, el navegador volvía a calcular el estilo de todo lo que cuelga: unos 5,700 elementos. Pero en una pantalla ancha y alta ese hueco no se usa. Ahora solo cambia donde hace falta (`styles.css`), y son unos 1,800. Igual en los cuatro mapas.

Comprobado con 360 combinaciones de ancho, alto, tema, tele y menú: los valores que se ven son idénticos. Lo encontró la investigación de rendimiento ([897](https://github.com/Daf3r/dca-bitcoin/blob/61cc834725c036dc861ee3ebd8eebc3b0171490b/docs/campamentos/897-la-minicabecera-al-deslizar.md)). Es trabajo que se ahorra, medido; que con esto desaparezca la caída a 104 cuadros por segundo al deslizar **no está demostrado**.

## 10. La almohadilla de la palma
En la mano abierta, la almohadilla del centro estaba tan hundida que no se veía, o asomaba en triangulitos rosados, como rota. Se notó en un video de cerca. Ahora sale entera, igual que la de los pies, en los cuatro mapas (`osos.js: mano`), y los retratos y stickers que enseñan la palma se volvieron a hacer.

## 11. La foto de la casa de la plaza
En el valle, la rockola quedaba delante de la cámara y tapaba la casa entera. Los otros mapas ya la quitaban en su toma; ahora la del valle también (`casas.json: reparto.quita`).

## 12. A su casa se entra sin partirse
A las diez de la noche los tres oseznos bajan de la última cabina y entran a la librería. La luz de adentro es una hoja plana y los cortaba al cruzarla: primero desaparecía la cara, después la barriga, y al final quedaban dos bolitas flotando en lo amarillo. Por la mañana, al salir, pasaba al revés. Se notó al filmarlo de cerca.

Ahora lo que va llegando al umbral toma el color que tiene esa luz en ese punto, así que se van perdiendo en ella; de madrugada, con la casa a oscuras, salen de la sombra (`osos.js: pielDePuerta`). Además, ya en la puerta se hacen un poco más chicos, como quien se aleja hacia adentro, y así no rozan el marco; y el resplandor que sale a la calle baja mientras uno pasa, porque lo tapa. En la tortuga, donde adentro no hay una hoja de luz sino el cuarto con sus libros, se van haciendo sombra y se pierden en él.

La piel de esos tres se arma unos veinte segundos antes, con lo demás de ese viaje, y solo la llevan ellos.

## 13. Cinco pinos que crecían dentro de otro árbol
Al agrupar el bosque de la ladera (873), cuatro pinos chicos quedaron dentro de la copa de un árbol redondo, uno de ellos a trece centímetros del tronco; en la tortuga pasaba con uno. Se corrieron a metro y medio, donde no estorban a nadie (`arbolado.js: MUDA`, y la lista propia de la tortuga). Se mudan y no se quitan: si falta uno, giran todos los demás. Quedan pinos chicos a medio metro de otro pino chico, y así se dejan: es un bosque.

## 14. El puntito negro de lo que se guarda
Cuando un oso guarda lo que lleva siempre (el palo del osezno, la canasta, los globos), ese objeto se encoge hasta casi cero. Pero su contorno no se encogía: se empuja hacia afuera lo mismo que el de una pieza entera, y quedaba un puntito negro en el aire, en el osezno justo al lado de la cara. Se notó al filmar el café.

Ahora el tope de ese empuje va con el tamaño del hueso (`osos.js: materialContorno`): lo que mide cero no tiene contorno. Así ya lo hacía el contorno de los osos lejanos, que se dibujan juntos; los dos quedaron iguales y comparten programa, así que la tarjeta prepara uno menos. De cerca, los retratos del osezno, la abuela y el de los globos salen idénticos, punto por punto, salvo ese puntito.

## 15. El año que apenas empieza
El 1 de enero, «Tu historia» decía «Un año sin compras.» del año que tenía unas horas. Ahora el año en curso dice «Este año, aún sin compras.»; uno que ya pasó sigue diciendo lo de antes (`historia.js: hojear`).

## Cuatro pruebas que dependían del minuto

`tele_3d` falló una vez en GitHub, y no por estos cambios: arrancó a las 19:54:57. A los :05 de cada diez minutos la tele tiene su función y se lleva la cámara, así que se la quitó a la prueba cuando ya estaba en la plaza y el nombre de la fiesta no salió. En la app es lo correcto. Ahora las cinco pruebas que mueven la cámara a mano empiezan en los :06 (`segunda_base.mjs: SIN_FUNCION`) y tienen nueve minutos libres.

`tomas_tele` también falló una vez en `main`: la toma de los hermanos justo antes de jugar no fijaba desde qué segundo empieza, y según lo que tardó la máquina la cámara tomó otro camino y pasó a 63 cm de algo. Ahora lo fija, como las demás. Eso arregla la prueba, no la cámara: de 36 segundos probados, 31 salen limpios y en cinco pasa cerca de algo o pierde la cara varios segundos. Queda en [pendientes](../pendientes.md).

`cielo_tele` falló una vez con las islas a 844×390, un teléfono acostado. El que les da la lección a los hermanos llega, se para unos veinte segundos a la derecha de la fila, detrás de donde está el letrero, y se va; la prueba miraba una sola vez y salía bien o mal según el segundo. El letrero ya está en el claro que menos tapa (en el otro les taparía medio cuerpo a los hermanos) y a la vista no se muda. Ahora la prueba vuelve a mirar y solo cuenta a quien sigue ahí; si alguien se queda plantado detrás, sale roja igual. En un monitor no lo tapa.

`valle_3d` (la parte de la app) falló una vez con este arreglo, y tampoco por él. Busca la puerta de la cabaña tocando la pantalla punto por punto, y dos puntos antes está la cascada, que abre la cueva y se lleva el valle a otra ventana. Si en esa misma vuelta da con la puerta, no se nota; si no, ya no queda valle dónde seguir buscando y espera un minuto hasta rendirse. Abriendo la cueva a propósito sale el mismo error. Ahora, mientras busca la puerta, lo demás no se abre, como ya hacía `lugares_nuevos` con el teleférico. En la app no cambia nada: nadie toca ochocientos puntos seguidos.

## Las pruebas que caducaron en Año Nuevo

El 1 de enero de 2027, a las 0:00 de El Salvador, cinco trabajos del CI se pusieron en rojo en cualquier rama, sin ningún cambio en la app. Los datos de prueba tienen una compra por semana y la última es de hace tres días: recién empezado el año, el año en curso no tiene ninguna. La app lo trata bien (en «Tu historia», el río abre en enero con un solo farol, la cordillera pone «—» y el bosque espera a la primera compra), pero seis comprobaciones daban por hecho lo contrario:

- `auditoria_axe`: tocaba el tercer mes del río. De enero a marzo no hay tres, así que abre el año anterior.
- `test_ui`, campamento 20: contaba cuatro secciones y medía las cuatro. La del bosque no está hasta la primera compra del año.
- `test_ui`, campamento 68: tenía escritos los años de la cordillera, de 2021 a 2026. Ahora salen de las compras y de hoy, y el que no tiene dice «sin compras».
- `test_ui`, campamento 84: tenía escritos 2024, 2025 y 2026. Ahora cuenta desde el año de hoy (hace dos, el pasado vacío y este).
- `lectura_del_libro`: su libro es de 2025 y 2026 y buscaba el mes en curso con el día real. Vive en el 12 de diciembre de 2026, como las demás expediciones.
- `abrirBosque` y `cambiosVistos`: el primero pasa al año anterior si el de hoy no tiene bosque; el segundo esperaba una novedad con id «2026-…» y habría fallado con la primera de 2027.

Una prueba nueva no lleva un año escrito a mano si lo que mira sale del día de hoy.
