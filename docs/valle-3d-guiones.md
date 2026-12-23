# Valle en 3D · Los guiones de cada escena

Encargo del dueño (23 dic 2026): que el guion de cada escena quede escrito, para que una versión futura no lo pierda y se sepa dónde
mejorar si lo pide. **Regla: ningún momento nuevo del valle en 3D entra sin su ficha aquí**, y cambiar uno cambia su ficha en el mismo commit.

Cada ficha dice cuándo sale, quién está, qué hace, qué se saca a la plaza, su luz y qué se le puede mejorar. Los puestos van en metros del
valle: `x` crece hacia el árbol de Navidad, `z` crece hacia quien mira; la plaza va de `x` −58 a −18 y de `z` 96 a 114.

## Dónde se cambia
| Qué | Archivo (`valle3d/fuente/`) |
|---|---|
| Quién está en cada momento, dónde, su luz y qué se saca | `momentos.js`, objeto `GUION`; de qué turno de la app sale, `MOMENTO` |
| Lo de todos los días (sin momento) | `vida.js` |
| Lo que se lleva en la mano (farolito, estrella, vela, copa, chispa, escoba, caja) | `enseres.js`, `EN_MANO` |
| Lo que se saca (mesa, olla, puerta abierta, escalera, cajas, trencito, pelota, Reyes) | `enseres.js` |
| Cómo va la mano con cada cosa y cada gesto | `gestos.js`, `TOMA` (posturas) y `OFICIO` (el gesto de cada uno) |
| Ropa de temporada (gorro, bufanda) | `osos.js`, `PRENDAS`; a quién se le pone, `vida.js: abriga` |
| Un traje completo (María, José) | `osos.js`, un oso propio en `QUIENES`; entra en su momento por `momentos.js: INVITA` |
| Árbol, portal, luces, cohetes y volcancitos | `navidad.js` |
| A qué hora empieza cada turno | `app/static/cielo.js`, `turnoFiesta` y `turno` (es el mismo reloj de la escena dibujada) |
| Los animales (cómo son y cómo se mueven) | `animales.js`, un modelo por especie en `HACER` |
| Dónde se pone cada animal, el claro y la plaza | `visitas.js`: `SITIO`, `PLAZA`, `CLAROS`, `RAMA` |
| El teleférico | `teleferico.js`: `ABAJO`, `ARRIBA`, `APOYOS`; el viaje, al final (`ESPERA`, `VIAJE`) |
| El tablón de las estampas | `tablon.js` |
| Qué datos llegan de la app | `app/static/paisaje-3d.js: delDia` |

**Añadir un momento**: 1) una función en `GUION` con `estan: { quien: [x, z, giro, (t) => gesto] }`, y si hace falta `saca`, `lleva`, `luz`, `fuera`,
`mueve` y `campana`; 2) su turno en `MOMENTO`; 3) mirarlo de cerca y desde la portada, en 1920×1080 y 390×844; 4) su ficha aquí.
Después, `cd valle3d && node compilar.mjs --app`.

**Mirarlo**: en la app, `localStorage` `libro.dia` y `libro.hora` (o el almanaque de la guía, botón «Ver») con `/?valle=3d`. En la demostración,
`?navidad&turno=nb-cena&hora=noche&foto`; `&ver=x,y,z,ax,ay,az,campo` pone la cámara de cerca.

**Los trajes** (pedido del dueño): un disfraz es **un traje completo**, cosido como un oso propio, nunca una prenda encima de la ropa de siempre.
Nada flota ni atraviesa el pelo, y se revisa de frente, de lado y de espaldas con `retratos.mjs` antes de entrar.

**Lo que vale para todos**: todo sale del reloj (`t`), no hay estado que guardar; al cambiar de momento con la página abierta, cada osito se
recoge y vuelve a salir ya en su sitio (unos 1.7 s); quien no se nombra sigue en lo suyo; cada cosa se arma la primera vez que hace falta.

## Quiénes son
Todos son blancos. En la cumbre, siempre sentados: **el guía**, **el de la camisita** (solo camisita celeste, sin copete ni nada abajo) y
**el chiquitín** (sin ropa; en Navidad, solo bufanda). En el sendero, **«Tú»**. En el pueblo: la **panadera**, la **abuela**, el **globero**,
la **maestra**, el **músico**, el **cartero**, el **pescador**, la **osezna** y el **osezno**.

## Lo de todos los días
| Quién | Dónde | Qué hace |
|---|---|---|
| Guía · camisita · chiquitín | La cumbre | Saludan por turnos cada 17 s. El guía enseña el valle con la patita; el de la camisita aplaude; el chiquitín juega con sus pies |
| «Tú» | Donde va el saldo | Se acomoda la visera y mira a lo lejos; saluda cada 13 s; camina al subir el saldo |
| Panadera | Puerta de la panadería | Ofrece la canasta y da brincos cada 15 s |
| Abuela | Junto a la ceiba | Se arropa con el chal; saluda cada 19 s |
| Globero · maestra | A la derecha de la plaza | Él ofrece los globos; ella pasa la página y levanta la vista |
| Músico | Junto a la iglesia | Rasguea al compás y cambia de acorde |
| Pescador | El muelle de la laguna | Tantea la caña |
| Cartero | Da vueltas a la plaza | Camina, se para a enseñar la carta y a saludar |
| Osezna y osezno | Alrededor de la fuente | Corren, se paran y brincan |

*Se puede mejorar*: que por la noche (22:00 a 5:00) el pueblo duerma, como en la escena dibujada; que los días de semana haya escuela.

## Los animales
### El claro del prado · `visitas.js`
- **Dónde**: en el monitor, en el prado entre el pueblo y la laguna, con un tocón, una mata de flores altas y una piedra plana. En el teléfono, al borde de la plaza y un tercio más grande.
- **Quién y cuándo**: uno por hora. Lo decide `arte-fauna.js: faunaAhora` (el mismo del cuaderno de campo): venado, tecolote, gallina, colibrí, ardilla, torogoz, abeja, mariposa, perro, gato, pericos, conejo, rana, cusuco y, de noche, las luciérnagas.
- **Qué pasa**: cada uno usa el claro a su manera. El colibrí, la abeja y la mariposa llegan a las flores; la ardilla, el gato y el tecolote se suben al tocón; el torogoz trae su rama; la rana toma el sol en la piedra. Al cambiar la hora, uno se encoge y se va, y luego llega el otro.
- **Se toca**: abre el cuaderno de campo (es el botón `#m-fauna` de siempre, transparente).
- *Se puede mejorar*: que entren caminando desde el bosque; una cría que siga a la venada; huellas; la mariposa que cambie de flor.

### La plaza · `visitas.js: PLAZA`
- **Siempre**: el gato en la banca de la ceiba, junto a la abuela, y el perro en la entrada. Durante los momentos de Navidad descansan, para no estorbar.
- **A su hora** (`cielo.js: animalDelPueblo`): el gallo de 5:00 a 6:00; el garrobo de 11:00 a 14:00 en la época seca; tres zanates de 17:30 a 18:30; el tecolote, algunas noches, en la rama baja de la ceiba.
- *Se puede mejorar*: que el gato se baje y se estire; que el perro siga al cartero; los azacuanes que cruzan en octubre.

## El teleférico · `teleferico.js`
- **Dónde**: por la ladera de la derecha, de la orilla de la laguna al hombro de la montaña. No cruza el sendero, el río ni una cifra. Debajo del cable y frente a las estaciones no crece ningún árbol (`estorba`).
- **Cuándo**: cuando lo dice el director del valle (`data-mueve` o `data-mueve2` = `teleferico`: de 10:00 a 13:00 y, en pantallas anchas, casi todo el día). Fuera de esa hora termina el viaje y espera abajo.
- **Qué pasa**: dos cabinas a la vez; mientras la roja sube con tres ositos, la amarilla baja con uno. Esperan 7 s y viajan 34 s. Se mecen un poco al andar.
- *Se puede mejorar*: que un osito se baje y suba otro; que saluden al cruzarse; la polea que gire.

## El tablón de las estampas · `tablon.js`
- **Dónde**: a la salida del pueblo, junto al arranque del sendero. Lleva las dos estampas de la app y se toca para verlas de cuerpo entero (`#m-retrato`).
- *Se puede mejorar*: un farolito para la noche; un aviso clavado en los días de fiesta.

## La Navidad (1 de diciembre al 6 de enero)
Toda la época: el árbol con su estrella, luces en casas, sendero y pinos, el portal con María, José, el Niño y el buey, coronas, flores de
pascua, gorro para el guía y el osezno, y bufandas.

### La posada · `posada`
- **Cuándo**: del 1 de diciembre al 6 de enero, de 17:45 a 20:00 (turnos `posada` y `tp-posada`).
- **Quién**: la maestra con la estrella de Belén en su vara, la osezna de María (túnica rosada y manto celeste), el osezno de José (túnica café, manto crema con su cordón y bastón), la abuela con su vela, el cartero (farolito rojo), el globero (farolito azul) y el músico con la guitarra. La panadera los recibe. El pescador no está.
- **Qué pasa**: cantan 24 s frente a la panadería, meciéndose, y la panadera abre los brazos. Luego salen en fila, dan la vuelta a la plaza por delante del portal, el frente y la fuente, y vuelven a formar el coro.
- **Luz**: cálida, sobre el coro.
- *Se puede mejorar*: que cada noche pidan posada en otra casa; la piñata al final; que la luz siga a la fila.

### Las compras · `compras`
- **Cuándo**: 24 de diciembre, de 7:00 a 11:30. **Quién**: el cartero cuelga adornos en el árbol, con sus cajas al lado; la maestra lleva un regalo.
- *Se puede mejorar*: más gente con bolsas; el cartero subido a la escalera.

### Los tamales · `tamales`
- **Cuándo**: 24 de diciembre, de 11:30 a 17:45. **Quién**: la abuela cuida la olla (humea, con su brasa), la panadera trae otra tanda y el cartero llega con un regalo.
- *Se puede mejorar*: que la abuela mueva con una cuchara de palo.

### La cena y el brindis · `cena`
- **Cuándo**: 24 de diciembre, de 17:45 a 21:00, y 31 de diciembre, de 17:45 a 23:00.
- **Quién**: detrás de la mesa, la abuela, la panadera, el cartero y la maestra; en las puntas, el globero y el pescador; el músico toca. La osezna y el osezno, delante, con su estrellita.
- **Qué pasa**: cada 15 s alguien levanta la copa y los demás lo siguen, uno a uno. Los oseznos brincan con las chispas.
- **Se saca**: la mesa con mantel, tamales, pavo, ponche, pan y seis velas. **Luz**: sobre la mesa.
- *Se puede mejorar*: bancas; que se pasen un plato; que el 31 la mesa sea distinta (uvas, doce campanadas).

### La misa de gallo · `misa`
- **Cuándo**: 24 de diciembre, de 21:00 a 23:40.
- **Quién**: todos frente a la iglesia con su vela; los oseznos, a los lados del portón, con las patitas juntas; el músico acompaña.
- **Qué pasa**: el portón está abierto, con el altar encendido y su luz en el suelo; se mecen despacio y la campana repica.
- *Se puede mejorar*: que lleguen caminando de uno en uno y entren.

### Las doce · `doce`
- **Cuándo**: del 24, 23:40, a la 1:00 del 25; y el 1 de enero, de 0:00 a 1:00. Con los cohetes de `navidad.js`.
- **Quién**: se abrazan la abuela y la osezna, la panadera y el cartero, la maestra y el globero. El osezno y el pescador, con estrellitas; el músico toca. En la cumbre levantan los brazos, con sus regalos (solo el 24 y el 25).
- **Qué pasa**: 8 s de abrazo; se sueltan y miran los cohetes brincando con los brazos arriba; se vuelven a abrazar (vuelta de 17 s). Repica la campana y arden los volcancitos.
- *Se puede mejorar*: que cambien de pareja; que «Tú» también levante los dos brazos.

### Los estrenos · `estrena`
- **Cuándo**: 25 de diciembre, de 9:00 a 12:00. **Quién**: la osezna y el osezno se tiran la pelota nueva; la abuela, con su regalo; el cartero mira. El resto, en lo suyo.
- *Se puede mejorar*: un carrito de cuerda; papeles de regalo en el suelo.

### El recalentado · `recalentado`
- **Cuándo**: 25 de diciembre, de 12:00 a 14:00. La misma mesa con cuatro: la abuela, la panadera, el cartero y el pescador.
- *Se puede mejorar*: la mesa a medio comer; alguien dormido en la banca.

### La limpieza · `limpia`
- **Cuándo**: 25 de diciembre, de 7:00 a 9:00; 31 de diciembre, de 5:00 a 11:30; 1 de enero, de 9:00 a 12:00. **Quién**: la panadera y el cartero barren.
- *Se puede mejorar*: polvo y papelitos que se juntan.

### La espera del Año Nuevo · `espera`
- **Cuándo**: 31 de diciembre, de 23:00 a 0:00. **Quién**: los mayores, con su copa, miran hacia la torre; los oseznos juegan con las estrellitas; el músico toca. Sin ningún número (decidido en el 41).
- *Se puede mejorar*: la campana que da las doce.

### Los Reyes y el trencito · `ponDias`
- **Cuándo**: del 25 de diciembre al 6 de enero, a toda hora. Los tres Reyes salen de la iglesia el 25 y **cada día están un poco más cerca del portal**: el 6 llegan. El trencito de juguete da vueltas al árbol.
- *Se puede mejorar*: un camello; las huellas.

### Se guarda la Navidad · `guarda`
- **Cuándo**: 6 de enero, de 14:00 a 17:45. **Quién**: el cartero junto a la escalera del árbol y los oseznos llevan cajas.
- *Se puede mejorar*: que el árbol vaya quedando sin adornos.

## Las fotos de las tarjetas
Son del mismo valle: `valle3d/postales.mjs` monta la escena, pone la cámara y reparte a los osos; `tomas.json` guarda cada toma (cámara, hora, quién sale
y dónde) y `fotos.py` las pasa a `app/static/foto-*.webp`. Para repetirlas todas, en `valle3d/`: `node postales.mjs tomas.json <carpeta>` y después
`python3 fotos.py <carpeta>`. En la app las pone `foto.js`, y cada una se descarga solo cuando su tarjeta se ve.

| Foto | Qué se ve | Se puede mejorar |
|---|---|---|
| `constancia-dia` y `-noche` | El caminante donde acaba lo encendido, con el tren y la cabaña detrás | una al amanecer y otra con nieve |
| `diario` | La plaza entera y la montaña; el sendero naranja y el punto de «Tú» se dibujan encima con tu avance real (`arte-editorial.js: senda`) | una por estación |
| `mercado` | La panadera tras el mostrador; la balanza se dibuja encima porque pesa los sats de verdad | que el puesto cambie con la temporada |
| `observatorio` | El astrónomo en el mirador, de noche | la luna de ese día |
| `pelicula` | Tres osos en la cabina | |
| `recuerdo-*` | Primera compra, campamento, mirador, racha, lluvia, bosque y carta | que salga quien firmó la carta |

- Quien sale con los pies a la vista es `caminante`: «Tú» sin la peana de ficha. La cara de Constancia está marcada en `reportes.js` (`.cs-cara`): si se
  cambia la toma, se cambia la marca, y las pruebas comprueban que la cámara y el lucero no la tapan.

## Lo que falta pasar al 3D
En la escena dibujada ya existen y su guion está escrito; se hacen despacio y de uno en uno (pedido del dueño):
| Qué | Su guion de hoy |
|---|---|
| Semana Santa, 10 de mayo, agostinas, fiestas patrias, Día del Niño, Difuntos, 12 de diciembre | [42](campamentos/42-las-fiestas-del-ano.md) |
| Mangos, atolada, mejenga, cuentos con luna llena, milpa | [43](campamentos/43-temporadas-del-pueblo.md) |
| Tarde de lluvia, charcos, canícula | [44](campamentos/44-lluvia-y-verano.md) |
| Los azacuanes de octubre (los demás animales ya están) | [45](campamentos/45-animales-de-aqui.md) |
| El pez que salta al tocar el agua | [35](campamentos/35-pueblo-de-los-osos.md) |
| El día entero: panadero, escuela, siesta, la vuelta, la fresca | [40](campamentos/40-el-dia-entero-del-pueblo.md) |
| Visitas y encuentros raros; historias de varios días | [55](campamentos/55-encuentros-raros.md), [53c](campamentos/53c-historias-de-varios-dias.md) |
| La fiesta del hito | [59](campamentos/59-la-fiesta-del-hito.md) |
| El precio que sube o baja | [E](campamentos/E-el-precio-a-su-ritmo.md) |
