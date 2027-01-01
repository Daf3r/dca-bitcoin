# Valle en 3D · Los guiones de cada escena

Encargo del dueño (23 dic 2026): que el guion de cada escena quede escrito, para que una versión futura no lo pierda y se sepa dónde
mejorar si lo pide. **Regla: ningún momento nuevo del valle en 3D entra sin su ficha aquí**, y cambiar uno cambia su ficha en el mismo commit.

Cada ficha dice cuándo sale, quién está, qué hace, qué se saca a la plaza, su luz y qué se le puede mejorar. Los puestos van en metros del
valle: `x` crece hacia el árbol de Navidad, `z` crece hacia quien mira; la plaza va de `x` −58 a −18 y de `z` 96 a 114.

## Dónde se cambia
| Qué | Archivo (`valle3d/fuente/`) |
|---|---|
| Quién está en cada momento, dónde, su luz y qué se saca | `momentos.js`, objeto `GUION`; de qué turno de la app sale, `MOMENTO` |
| El resto del año: el tiempo, el precio, las fiestas, las visitas y los días corrientes | `guiones.js` (y `MOMENTO_ANO`, `DIARIO`) |
| Las fechas que la escena dibujada no conoce | `app/static/fechas-3d.js` |
| Las cosas de esos momentos | `enseres-ano.js` (fiestas) y `enseres-dia.js` (días corrientes) |
| La lluvia, el viento, los charcos y el arcoíris | `clima.js` |
| Cada quien en lo suyo (sin momento) | `vida.js` |
| Lo que se lleva en la mano (farolito, estrella, vela, copa, chispa, escoba, caja) | `enseres.js`, `EN_MANO` |
| Lo que se saca (mesa, olla, puerta abierta, escalera, cajas, trencito, pelota, Reyes) | `enseres.js` |
| Cómo va la mano con cada cosa y cada gesto | `gestos.js`, `TOMA` (posturas) y `OFICIO` (el gesto de cada uno) |
| Ropa de temporada (gorro, bufanda) | `osos.js`, `PRENDAS`; a quién se le pone, `vida.js: abriga` |
| Un traje completo (María, José) | `osos.js`, un oso propio en `QUIENES`; entra en su momento por `momentos.js: INVITA` |
| Árbol, portal, luces, cohetes y volcancitos | `navidad.js` |
| A qué hora empieza cada turno | `app/static/cielo.js`, `turnoFiesta` y `turno` (es el mismo reloj de la escena dibujada) |
| La neblina, la nieve, el vaho y las luces de cada hora | `app/static/fechas-3d.js: invierno` y `luces`; cómo se ven, `detalles.js` y `luces.js` |
| Al escampar: goteras, vapor y zanates | `escampa.js` y `detalles.js` |
| Los animales (cómo son y cómo se mueven) | `animales.js`, un modelo por especie en `HACER` |
| El paseo del perro, del gato y de la venada con su cría | `mascotas.js` |
| Dónde se pone cada animal, el claro y la plaza | `visitas.js`: `SITIO`, `PLAZA`, `CLAROS`, `RAMA` |
| El teleférico | `teleferico.js`: `ABAJO`, `ARRIBA`, `APOYOS`; el viaje, al final (`ESPERA`, `VIAJE`); por dentro, `en-cabina.js` |
| Qué datos llegan de la app | `app/static/paisaje-3d.js: delDia` |

**Añadir un momento**: 1) una función en `GUION` con `estan: { quien: [x, z, giro, (t) => gesto] }`, y si hace falta `saca`, `lleva`, `luz`, `fuera`,
`mueve` y `campana`; 2) su turno en `MOMENTO`; 3) mirarlo de cerca y desde la portada, en 1920×1080 y 390×844; 4) su ficha aquí.
Después, `cd valle3d && node compilar.mjs --app`.

**Mirarlo**: en la app, `localStorage` `libro.dia` y `libro.hora` (o el almanaque de la guía, botón «Ver») con `/?valle=3d`. En la demostración,
`?navidad&turno=nb-cena&hora=noche&foto`; `&ver=x,y,z,ax,ay,az,campo` pone la cámara de cerca.

**Los trajes** (pedido del dueño): un disfraz es **un traje completo**, cosido como un oso propio, nunca una prenda encima de la ropa de siempre.
Nada flota ni atraviesa el pelo, y se revisa de frente, de lado y de espaldas con `retratos.mjs` antes de entrar.

**Quién manda**: la fiesta de una meta, después lo que toca en el calendario (o la fecha de `fechas-3d.js`), después el ánimo del precio y al final el día
corriente. En esa plaza caben unos nueve: **nadie tapa a nadie**. El cartero, si no se le nombra, camina por delante de todos; ponlo siempre en el guion.

**Lo que vale para todos**: todo sale del reloj (`t`), no hay estado que guardar; al cambiar de momento con la página abierta, los vecinos se van
**a pie** de un puesto al otro (abajo, «De una escena a otra»); quien no se nombra sigue en lo suyo; cada cosa se arma la primera vez que hace falta.

## Quiénes son
Todos son blancos. En la cumbre, siempre sentados: **el guía**, **el de la camisita** (solo camisita celeste, sin copete ni nada abajo) y
**el chiquitín** (sin ropa; en Navidad, solo bufanda). En el sendero, **«Tú»**. En el pueblo: la **panadera**, la **abuela**, el **globero**,
la **maestra**, el **músico**, el **cartero**, el **pescador**, la **osezna** y el **osezno**.

## Lo de todos los días
| Quién | Dónde | Qué hace |
|---|---|---|
| Guía · camisita · chiquitín | La cumbre | Saludan por turnos cada 17 s. El guía enseña el valle con la patita; el de la camisita aplaude; el chiquitín juega con sus pies. En diciembre y enero, estos dos se tiran bolas de nieve cada 34 s, sin levantarse, y el guía las mira pasar |
| «Tú» | Donde va el saldo | Vestido de su mapa ([691](campamentos/691-tu-de-cada-mapa.md)). Se acomoda el sombrero y mira a lo lejos; saluda cada 13 s; camina al subir el saldo y deja huellas que se borran en dos minutos y medio |
| Panadera | Puerta de la panadería | Ofrece la canasta y da brincos cada 15 s |
| Abuela | Junto a la ceiba | Se arropa con el chal; saluda cada 19 s. De 11:30 a 12:30 se pasa a la sombra (`sombra`) |
| Globero · maestra | A la derecha de la plaza | Él ofrece los globos; ella pasa la página y levanta la vista. Cada 27 s se acomoda los lentes, solo si tiene libre la mano |
| Músico | Junto a la iglesia | Rasguea al compás y cambia de acorde. Cada 66 s para seis, gira la clavija y prueba la cuerda |
| Pescador | El muelle de la laguna (se llega por el puentecito del arroyo) | Tantea la caña |
| Cartero | Da vueltas a la plaza | Camina, se para a enseñar la carta y a saludar. En una parada sí y otra no, en vez de saludar se sacude un zapato y luego el otro |
| Osezna y osezno | Alrededor de la fuente | Corren, se paran y brincan |

| Farolero | De la barra a la plaza, de 17:30 a 18:15 | Sube por el prado con su farol en alto y prende los seis faroles, de derecha a izquierda; en cada uno se para, alza la luz y espera a que prenda. Cede el paso y vuelve a la barra |

Esto se ve cuando no toca ningún momento de los de abajo.

**Te voltean a ver**: con el ratón quieto 0.7 s encima de alguien (también de los de la cumbre y de «Tú»), levanta la vista hacia quien mira, asiente dos veces y sigue en lo
suyo. Dura cuatro segundos. No insiste hasta que el ratón pase por otro. En el teléfono no hay ratón y no pasa.

**La torre** da la hora de verdad, con sus dos agujas. La campana se mece de 5:00 a 21:00, tantas veces como diga el reloj.

*Se puede mejorar*: que el farolero apague los faroles al amanecer; que la osezna tenga su maña; que alguno salude de vuelta con la mano.

## De una escena a otra · `camina.js` y `momentos.js: sal`
- **Cuándo**: cada vez que cambia el momento con la página abierta y «todos» los efectos. Al abrir la app, con menos efectos o en una foto, cada quien está ya en su puesto.
- **Qué pasa**: cada quien termina lo que hacía, guarda lo que ya no usa, saca lo que va a usar, se voltea y camina. No salen todos a la vez (hasta 2.5 s entre el primero y el último) y tardan de 3 a 12 s; el pescador, unos 25, porque viene del muelle.
- **Por dónde**: rodean la fuente, el kiosco, las bancas, los faroles y lo que haya en la plaza. A quien ese rato no le toca estar se va por detrás de la iglesia o por el callejón de la ceiba, y por ahí vuelve. El pescador cruza el puentecito del arroyo y sigue por el prado.
- **Si dos se encuentran**: el segundo espera un poco o da un rodeo; si aun así se rozan, uno se hace a un lado. Los que se cruzan de frente se saludan con la mano.
- **Las cosas**: lo que estorba se guarda antes de que pase alguien; la mesa sale cuando ya llegó la tercera parte y nadie está pisando su sitio. El portón de la iglesia se abre de par en par.
- **La fiesta de una meta** (`meta`) va con prisa: salen casi a la vez y van corriendo.
- **Probarlo**: `ponDia({ …, apie: true })` lo hace también en una foto. `tests/valle_3d.mjs` recorre ocho cambios y falla si alguien salta de sitio o se encima con otro.
- *Se puede mejorar*: que carguen entre dos la mesa y la pizarra; que alguno se detenga a platicar; que en la lluvia vayan más deprisa.

## Los animales
### El claro del prado · `visitas.js`
- **Dónde**: en el monitor, en el prado entre el pueblo y la laguna, con un tocón, una mata de flores altas y una piedra plana. En el teléfono, al borde de la plaza y un tercio más grande.
- **La venada baja con su cría** de entre los pinos (en el teléfono, del prado). Ella pasta y levanta la cabeza; la cría la sigue, da la vuelta al tocón brincando y regresa.
- **Quién y cuándo**: uno por hora. Lo decide `arte-fauna.js: faunaAhora` (el mismo del cuaderno de campo): venado, tecolote, gallina, colibrí, ardilla, torogoz, abeja, mariposa, perro, gato, pericos, conejo, rana, cusuco y, de noche, las luciérnagas.
- **Qué pasa**: cada uno usa el claro a su manera. El colibrí, la abeja y la mariposa llegan a las flores; la ardilla, el gato y el tecolote se suben al tocón; el torogoz trae su rama; la rana toma el sol en la piedra. Al cambiar la hora, uno se encoge y se va, y luego llega el otro.
- **Se toca**: abre el cuaderno de campo (es el botón `#m-fauna` de siempre, transparente). «Verlo en el valle» trae la cámara al claro, y lo sigue despacio (`al-animal.js`). [853]
- *Se puede mejorar*: que los demás también entren caminando desde el bosque; la mariposa que cambie de flor.

### La plaza · `visitas.js: PLAZA`
- **Siempre**: el gato en la banca de la ceiba y el perro en la entrada. Durante los momentos de la plaza descansan, para no estorbar; con `sombra` siguen en lo suyo.
- **El perro**: cuando pasa el cartero lo alcanza, lo sigue algo más de una vuelta, se sienta a su lado en cada parada y vuelve a su sitio. Seis segundos antes de que asome el tren levanta la oreja y ladea la cabeza; el gato ni se inmuta.
- **El gato**: cada 96 s salta de la banca, se sienta a un lado de la abuela, luego al otro, y vuelve a subir.
- **A su hora** (`cielo.js: animalDelPueblo`): el gallo de 5:00 a 6:00; el garrobo de 11:00 a 14:00 en la época seca; tres zanates de 17:30 a 18:30; el tecolote, algunas noches, en la rama baja de la ceiba.
- *Se puede mejorar*: que el gato se estire al bajar; que el perro traiga la pelota.

## La milpa · `temporada.js`
- **Dónde**: en el prado, entre el arranque del sendero y la laguna: cuatro surcos y un espantapájaros con sombrero de palma. Es un lugar de «Recorrer el valle» y del paseo del Modo ambiental, con su texto (`dia-3d.js: cartelDeMilpa`).
- **Cuándo** (`cielo.js: milpa`):

| Desde | Etapa | Cómo se ve |
|---|---|---|
| 1 de mayo | `siembra` | Tierra negra y matitas que crecen un poco cada día hasta el 30 de junio |
| 1 de julio | `jilote` | Más alta que el pescador, con espiga, jilotes y flor de ayote |
| 15 de agosto | `doblada` | La caña quebrada y la mazorca boca abajo; ayotes entre los surcos |
| 1 de noviembre | `tapisca` | La mazorca seca se asoma de la tusa y faltan matas |
| 1 de diciembre | `rastrojo` | Tocones y tres manojos de caña parados, hasta mayo |

- **Quién** (`cielo.js: temporadaDelPueblo`): las mañanas de faena, el pescador deja el muelle. En la siembra clava el chuzo y espera a que caiga el grano; en la dobla y la tapisca, está junto al canasto de mazorcas y los ayotes, y se hace sombra con la mano. El muelle queda solo y el cartel de la laguna lo cuenta.
- *Se puede mejorar*: que alguien le lleve el desayuno; que un zanate se pare en el espantapájaros; que en la tapisca el canasto se llene con los días.

## Los azacuanes y el pez · `temporada.js`
- **Los azacuanes**: del 10 al 31 de octubre hacia el sur y del 1 al 20 de abril de vuelta, de 8:00 a 16:00, cuando el director les da el turno (`data-mueve` = `azacuanes`). Son 27 en una fila larga que se abre y se cierra; planean casi todo el tiempo y cruzan en 95 segundos detrás de la cumbre.
- **El pez**: salta cada 46 segundos junto a la barca, con sus dos anillos en el agua. Si se toca la laguna, salta en ese momento.
- *Se puede mejorar*: la sombra de la bandada sobre el lago; que los patos se aparten del pez.

## El teleférico · `teleferico.js`
- **Dónde**: por la ladera de la derecha, de la orilla de la laguna al hombro de la montaña. No cruza el sendero, el río ni una cifra. Debajo del cable y frente a las estaciones no crece ningún árbol (`estorba`).
- **Cuándo**: de 6:00 a 22:00 (`dia-3d.js: cabinaDelDia`). Con aguacero, cuando pasan los azacuanes y de noche termina el viaje y espera abajo, **vacío y a oscuras**.
- **Qué pasa**: dos cabinas a la vez, por el reloj; mientras la roja sube con tres oseznos, la amarilla baja con el tallador (desde las 17:00, el astrónomo). Esperan 6 s y viajan 34 s. Se mecen un poco al andar.
- **Por dentro** (`en-cabina.js`): se toca una cabina, o «Subir al teleférico» en el cartel de la laguna. Al cruzarse, todos saludan. [561](campamentos/561-subete-al-teleferico.md)

### El último viaje (`ultimo-viaje.js`) [561](campamentos/561-subete-al-teleferico.md)
| Cuándo | Quién | Qué hace | Qué podría crecer |
|---|---|---|---|
| 21:59:20 | El vecino de la amarilla: el astrónomo; antes de las 17:00, el tallador | Se baja con un farol, espera a la izquierda del andén y les hace señas a los de la roja | Que cierre la baranda |
| 22:00:00 | Los tres oseznos de la roja, con sus bufandas | El rojo empuja la puerta y salta; el naranja lo sigue; el chiquitín, medio dormido, sale de último y toma la mano del vecino | |
| Hasta 22:00:47 | Los cuatro | Escalera, orilla de la laguna y puentecito. En el prado se paran y saludan | Que el pescador les conteste |
| Hasta 22:01:31 | Los cuatro | El prado y la plaza, dándole la vuelta a quien siga ahí | |
| 22:01:32 | Los cuatro, en la puerta de la librería | Se abre con luz de adentro. Entran, el chiquitín se despide y el vecino le contesta | Que se asomen por la ventana |
| 22:01:43 | El vecino | Se va por el callejón. A las 22:02:07 ya no hay nadie | |
| 5:58:40 | Los tres y el tallador | El mismo camino, al revés y corriendo, y se suben al primer viaje | |
| Al empezar un aguacero | Los cuatro, con paraguas | La misma bajada, de prisa y a la escuela; al escampar, vuelven corriendo | Que chapoteen en un charco |
| Cuando pasan los azacuanes | Los cuatro | A la escuela, con calma | Que se paren a verlos |

- **Luz**: el farol del vecino, la puerta de la librería y su vitrina, que es la última en apagarse.
- **Cuidado**: la plaza descansa desde las 22:00; ellos son los últimos en acostarse. Nadie se sube a la amarilla en la última vuelta ni en la primera.

### El globo (`globo.js`) [562](campamentos/562-un-paseo-en-globo.md)
- **Cuándo**: unas tres mañanas por semana, de 6:24 a 9:36 (`app/static/globo.js`). Una vuelta cada seis minutos.
- **Quiénes**: la aeronauta (gorro de cuero, gafas y bufanda) y el chiquitín, con su bufanda, parado en un cajoncito. Nadie más del pueblo falta de su sitio.
- **Qué hacen**: ella tira del cordón cuando hay fuego, saluda con la patita de afuera y se apoya en el borde. Él saluda más seguido.
- **Por dentro** (`en-globo.js`): se toca el globo, o «Subir al globo» en el cartel de la milpa. Los dos se voltean y saludan a quien llega; de regreso, ella señala la plaza.
- *Se puede mejorar*: que un osito se baje y suba otro; la polea que gire.

## La Navidad (1 de diciembre al 6 de enero)
Toda la época: el árbol con su estrella, luces en casas, sendero y pinos, el portal con María, José, el Niño y el buey, coronas, flores de
pascua, gorro para el guía y el osezno, y bufandas.

### La posada · `posada`
- **Cuándo**: del 1 de diciembre al 6 de enero, de 17:45 a 20:00 (turnos `posada` y `tp-posada`).
- **Quién**: la maestra con la estrella de Belén en su vara, la osezna de María (túnica rosada y manto celeste), el osezno de José (túnica café, manto crema con su cordón y bastón), la abuela con su vela, el cartero (farolito rojo), el globero (farolito azul) y el músico con la guitarra. La panadera los recibe. El pescador no está. En la fila van la maestra, el globero, José, María, la abuela, el cartero y el músico: así salen del coro y vuelven a él sin cruzarse.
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
- *Se puede mejorar*: bancas; que se pasen un plato; que el 31 la mesa sea distinta.

### La misa de gallo · `misa`
- **Cuándo**: 24 de diciembre, de 21:00 a 23:40.
- **Quién**: todos frente a la iglesia con su vela; los oseznos, a los lados del portón, con las patitas juntas; el músico acompaña.
- **Qué pasa**: el portón está abierto, con el altar encendido y su luz en el suelo; se mecen despacio y la campana repica.
- *Se puede mejorar*: que lleguen caminando de uno en uno y entren.

### Las doce · `doce`
- **Cuándo**: del 24, 23:40, a la 1:00 del 25 (la noche del 31 va aparte, en `finde`, y toma de aquí los abrazos). Con los cohetes de `navidad.js`.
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

### Las doce uvas · `finde` (`fin-de-ano.js`)
- **Cuándo**: del 31 de diciembre a las 23:00 a la 1:00 del 1 de enero. **Lo lleva la hora de verdad, no el turno**: la primera campanada suena a las 0:00:00. Con la hora puesta a mano (`libro.hora = 23.995`), el segundero corre desde que se abre la app.
- **Quién**: todo el pueblo en arco frente a la panadería, cada quien con su tazón de doce uvas; el músico junto a la fuente; una mesita con el frutero y dos velas.
- **Qué pasa**, en segundos desde las doce:
  - Antes: conversan de dos en dos y de ratos alguien mira la torre. A los -24 s se voltean todos, a los -14 calla la guitarra, a los -20 callan los cohetes y a los -9 los oseznos brincan de nervios.
  - De 0 a 36: doce golpes, uno cada 3 s. La campana se mece y salen dos ondas doradas de la torre. Con cada golpe los dedos toman una uva, va a la boca, mastican y en el tazón queda una menos. **El osezno se distrae**: en el golpe nueve lleva cinco y se come las demás corriendo.
  - A los 36: brazos arriba, brincos, cohetes y la música otra vez. A los 39 se abrazan de dos en dos, con la misma vuelta de `doce`; el osezno y el pescador encienden su estrellita.
- Quien abre a las 0:10 los encuentra ya abrazándose. Sin ningún número en la escena (decidido en el 41): las uvas del tazón son la cuenta.
- *Se puede mejorar*: que «Tú» y los de la cumbre coman las suyas; las cáscaras en un platito; que alguien se atore y le den palmaditas.

### Los Reyes y el trencito · `ponDias`
- **Cuándo**: del 25 de diciembre al 6 de enero, a toda hora. Los tres Reyes salen de la iglesia el 25 y **cada día están un poco más cerca del portal**: el 6 llegan. El trencito de juguete da vueltas al árbol.
- *Se puede mejorar*: un camello; las huellas.

### Se guarda la Navidad · `guarda`
- **Cuándo**: 6 de enero, de 14:00 a 17:45. **Quién**: el cartero junto a la escalera del árbol y los oseznos llevan cajas.
- *Se puede mejorar*: que el árbol vaya quedando sin adornos.

## El tiempo que hace · `clima.js`
Lo calcula `cielo.js` (el mismo de la escena dibujada) y llega por `fechas-3d.js: tiempoDelValle`. Todo va de 0 a 1 y cambia despacio, nunca de golpe.

| Qué | Cuándo | Cómo se ve | Se puede mejorar |
|---|---|---|---|
| Amanecer | de 5:00 a 7:00 | Luz baja y dorada, el sol asoma tras el cerro, faroles aún encendidos | el gallo en la torre |
| Mar de niebla | de 5:00 a 9:00, y fina al caer la tarde | Un velo bajo sobre la laguna y el puente | que se abra al pasar el tren |
| Lluvia | de 14:00 a 17:45, los días que toca | Cielo gris, cortina de gotas, suelo mojado que brilla, luces encendidas; llovizna 0.4, lluvia 0.7, aguacero 1 | rayos lejanos, sin destello |
| Al escampar | en cuanto para, y mientras quedan charcos | Gotean los aleros, sube vapor del suelo y cinco zanates vuelven de uno en uno; el último se baña en el charco. Con la primera gota se van | que alguien asome la mano a ver si ya paró |
| Neblina | de 4:40 a 8:35, uno de cada tres días del 15 de noviembre al 10 de febrero | Entre las casas, con los tejados y la torre por encima; se levanta sola | que alguien cruce con farolito |
| Nieve | solo en la cumbre, del 1 de diciembre al 31 de enero | El suelo blanco baja un poco más; algunos días caen copos por la mañana y al caer la tarde, y siempre el 24, el 25 y el 31. Un muñeco con gorro y bufanda | que el muñeco se vaya derritiendo en enero |
| Vaho | de madrugada, en esas mismas fechas frías | A todos les sale al respirar | que se soplen las manos |
| Viento | con el frente y en la seca | Banderas, copas y hojas al vuelo | la ropa tendida |
| Charcos y arcoíris | al escampar, de 17:45 a 18:30 (los charcos, hasta las 21:00) | Charcos que reflejan el cielo; un arco, o dos si llovió fuerte | que el arco se borre desde un pie |
| Luna | cada noche | Con la fase de esa noche | el cerco de la luna |

**Las luces**: las ventanas se encienden de 17:40 a 18:35 y se apagan de una en una desde las 20:25; la última, la de la maestra, a las 23:20. En una noche de fiesta no se apaga
nadie. El horno de la panadera arranca a las cuatro (los lunes descansa) y las cocinas echan humo al amanecer y a la hora de la cena.

### La lluvia · `lluvia`
- **Quién**: el osezno, bajo el kiosco, saca la patita para coger gotas. La osezna comparte el paraguas de la abuela, con el palo entre las dos. La maestra, el cartero, el globero y el pescador, cada uno con el suyo, llevado hacia afuera para que no les cruce la cara [656]. La panadera, en su puerta. El músico se guarda.
- *Se puede mejorar*: barquitos de papel en la corriente.

### Los charcos · `charcos`
- **Quién**: los oseznos toman carrerita, caen en el charco y brincan tres veces con salpicadura. La maestra y la abuela señalan el arcoíris; los demás salen a verlo.
- *Se puede mejorar*: botas de hule; que el perro se sacuda.

## El precio, a su ritmo
Lo decide `lib.js: animoDelValle` con los cierres diarios (`data-animo`). **Nunca se ve peor un valle que el otro**, el cielo no cambia y ningún texto lo dice. Solo sale si ese rato no hay fiesta, visita ni lluvia. Se apaga en «Tu cuenta».

| Momento | Cuándo | Qué pasa | Se puede mejorar |
|---|---|---|---|
| `fresco` | la semana baja un poco | Se juntan a tomar algo caliente; la abuela reparte | una manta compartida |
| `abrigo` | la semana baja más | Brasero en medio de la plaza: extienden las patitas, la maestra lee, se arriman | castañas, un cuento distinto cada noche |
| `aire` | la semana sube un poco | Los oseznos vuelan dos piscuchas, con su hilo y su carrete | la que se enreda en la ceiba ya sale en el `concurso` (582) |
| `plaza` | la semana sube más | Música, dos parejas bailando y las piscuchas arriba | más parejas; el pescador se anima |

## La fiesta de una meta · `meta`
- **Cuándo**: la misma que la escena dibujada (`data-fiesta-hito`), una vez por etapa. La fuerza crece de intermedia a principal, campamento, halving y la noche del millón.
- **Qué pasa**: repica la campana y corren a la plaza; rueda agarrados alrededor de la música y el tambor; brazos arriba con cohetes y papelillos, y en la cumbre también; al final, chocolate y farolitos que suben.
- *Se puede mejorar*: que «Tú» baje a bailar; que la rueda gire al revés a la mitad.

## Un día cualquiera
Van después del ánimo del precio (`DIARIO` en `guiones.js`). Los domingos por la mañana cada quien está en lo suyo (`vida.js`).

| Momento | Hora | Quién y qué hace | Se puede mejorar |
|---|---|---|---|
| `amanece` | 4:30 a 7:00 | La panadera sale con la canasta; pan francés y café; el osezno bosteza | que reparta de puerta en puerta |
| `clases` | lunes a viernes, 7:00 a 11:30 | La maestra señala la pizarra (el cerro, el sol y 1 + 1 = dos manzanas); los oseznos levantan la patita por turnos. En el mundo remendado el cartero la mira desde (−21.2, 103.7) | otra lección cada día |
| `mercado` | sábados, 7:00 a 11:30 | Tres tratos seguidos con la abuela: la maestra compra tomates y el cartero, naranjas (preguntan, ella lo piensa, dice que no, le ofrecen, se dan la mano y sale la canasta); la osezna solo trae una moneda y se lleva sus guineos ([544](campamentos/544-regateo-en-el-mercado.md)) | que cambie con la temporada |
| `sombra` | 11:30 a 12:30 | La abuela se pasa a la sombra de la ceiba y se echa aire con su soplador de palma, once segundos sí y cuatro no. Los demás, en lo suyo; el perro y el gato también | que alguien le lleve agua de tamarindo |
| `siesta` | 12:30 a 14:00 | El osezno duerme en la hamaca y la abuela lo mece; el cartero cabecea de pie | que la osezna le ponga una mantita |
| `trompo` | 14:00 a 18:00 (si no llueve) | Dos trompos que bailan y cabecean; los oseznos tiran de la pita | capirucho y chibolas otros días |
| `cocina` | 17:45 a 18:45 (en el remendado, 17:00 a 17:45), los días en que hay cena | Puppy, el cachorrito de peluche, revuelve la olla y les llena el tazón al osezno, a la osezna y a la abuela ([732](campamentos/732-la-cocina-de-puppy.md)) | – |
| `pupusas` | 17:45 o 18:45 a 20:00 | La panadera palmea la masa; el comal humea y todos esperan con su vaso | que coman |
| `fresca` | 20:00 a 22:00 | Chocolate, plática y música; los oseznos persiguen luciérnagas y no alcanzan ninguna | sillas en las puertas |
| `cuentos` | los martes de 20:00 a 21:30 y las noches de luna llena desde las 20:00 | La maestra lee entre velitas, las luciérnagas dibujan al personaje del cuento de esa noche y el Cipitío se asoma dos veces detrás de la ceiba ([584](campamentos/584-noches-de-cuento.md)) | sombras de manos en la pared |
| `luna` | la noche más llena del mes, 22:00 a 23:30 | El músico no se va a dormir: toca despacio y la abuela, la maestra y el cartero se quedan a oírlo mirando la luna. El lago está de plata ([531](campamentos/531-luna-llena.md)) | que alguien baile solo; un tecolote que conteste |
| `apagon` | una o dos noches al año, 20:30 a 21:30 | Se va la luz: candelas en el suelo y en la mano, y la cara al cielo. La maestra señala la Vía Láctea y el farolero va de poste en poste; con cada uno que prende, los oseznos brincan ([533](campamentos/533-la-noche-que-se-va-la-luz.md)). Si es martes, viene del cuento: siguen en la misma rueda y con las mismas velitas ([584](campamentos/584-noches-de-cuento.md)). | sombras de manos en la pared; el gato que se asusta |
| `heroe` | esa misma noche, 21:30 a 22:00 | Volvió la luz: el farolero, en medio, saluda y hace su reverencia, y los demás le aplauden | que lo suban en hombros |
| `gloria` | el Sábado de Gloria, 7:00 a 16:00, y el Domingo de Pascua, 10:00 a 16:00 | El pueblo se va a la laguna: el osezno se tira del muelle, de bomba y de cabeza; la osezna flota en un pato de hule y los patitos la siguen; el farolero, en su llanta; sandía bajo las sombrillas, la maestra lee y el músico toca. El pescador reclama por el ruido y la abuela cuida la plaza ([534](campamentos/534-verano-en-la-laguna.md)) | una guerra de agua; que el pescador acabe tirándose también |
| `playa` | de lunes a miércoles Santo y del 1 al 4 de agosto, 8:00 a 17:00 (el domingo, desde las 10:00) | Medio pueblo se va en el tren a la playa, detrás del puente. El osezno les corre a las olas y sale huyendo cuando vuelven; la osezna le da palmaditas a un castillo que es la montaña; la panadera, con su coco bajo la sombrilla; la abuela, dormida en la hamaca; la maestra y el cartero, con la pelota; el globero saluda al tren desde el andén. En la plaza se quedan el músico y el pescador ([554](campamentos/554-un-dia-en-la-playa.md)) | que alguien entierre al cartero en la arena; una carrera de cangrejos |
| `canicula` | del 15 de julio al 15 de agosto, 14:00 a 17:00 | Lo mismo en chico: los oseznos, el farolero y la panadera con su sandía. En la plaza, cada quien en lo suyo | que un día vaya el cartero con todo y bolsa |
| `noche` | 22:00 a 4:30 | Todos en casa. La abuela y la maestra conversan, el músico toca bajito y el cartero hace la ronda con su farolito | alguien que vuelva tarde a casa |
| `mejenga` | algunos domingos, 15:00 | Partido con la pelota nueva; los mayores animan | porterías con mochilas |
| `atolada` | julio y agosto, sábados, 16:00 | La olla de atol de elote y todos con su vaso | desgranar maíz |

## Las fiestas del calendario
Salen a la misma hora que en la escena dibujada (`cielo.js: turnoFiesta`).

| Momento | Fecha | Quién y qué hace | Se puede mejorar |
|---|---|---|---|
| `domingo` | misa del domingo, 6 de agosto y 12 de diciembre | Van llegando a la iglesia, con la puerta abierta y la campana | que entren |
| `ramos` | Domingo de Ramos | Todos con su palma trenzada; el músico al lado | palmas de tamaños distintos |
| `silencio` | Jueves y Viernes Santo | La alfombra de aserrín y pocos vecinos, quietos. Sin campana, juego, música ni cruces | otra alfombra cada día |
| `mananitas` | 10 de mayo | Serenata y ramos para la abuela, la panadera y la maestra | desayuno en la mesa |
| `almuerzo` | 10 de mayo y 5 de agosto | La mesa larga, con todos | que se pasen los platos |
| `adorna` | 5 y 6 de agosto, mañana | Cuelgan papel picado, subidos a la escalera | que las tiras se vayan poniendo |
| `elotes` | agosto y 1 de octubre | Elote asado para todos | el puesto con su humo |
| `baile` | 5 de agosto, noche | Tres parejas, música y papel picado | trajes de fiesta |
| `patria` | 14 y 15 de septiembre | Banderitas azul y blanco | trajes típicos |
| `antorcha` | 14 de septiembre, 16:00 | La antorcha pasa de mano en mano: cuatro puestos y cinco que corren, así que en cada vuelta a cada quien le toca otro tramo | hecho (581) |
| `farolitos` | 14 de septiembre, noche | Vuelta a la plaza en fila, cada quien con su farolito | farolitos con formas |
| `desfile` | 15 de septiembre, 7:00 a 11:50 | La bandera, dos cachiporristas con su bastón, el redoblante, el bombo y una pareja de campo; la abuela y el músico miran | hecho (581) |
| `visten`, `vistiendose` | 15 de septiembre, de 6:40 a 7:00 y de 11:54 a 12:10 | Se van a casa a cambiarse, primero tres y luego los demás; el músico afina | |
| `guardan` | 15 de septiembre, 11:51 a 11:54 | Acabado el desfile se van los de adelante; la banda, la nahuizalca y el campesino esperan formados a que haya paso | |
| `cuelga`, `pinata`, `dulces` | 1 de octubre | Se cuelga la piñata, le pegan por turnos y recogen dulces | vendar los ojos |
| `difuntos` | 1 y 2 de noviembre | Flores y papel de colores, con calma | una foto en el tablón |
| `velitas` | 2 de noviembre, noche | Velitas en el suelo; se quedan en silencio | que las encienda uno |
| `mangos` | marzo y abril | Mangos en la plaza y un canasto lleno | cortarlos con vara |
| `padre` | 17 de junio | El osezno abraza al cartero, se toman de las manos y dan dos vueltas en ronda, con dos brinquitos; tarjetas y aplausos | que otros se sumen a la ronda |

### Las visitas · `cielo.js: visitaDelDia`
| Momento | Quién y qué hace | Se puede mejorar |
|---|---|---|
| `paletero` | El carrito con su sombrilla; todos con su paleta | que se le derrita a uno |
| `cine` | En la sábana, la película del libro: «Tú» sube y el sendero se enciende; sin libro, las sombras. El osezno gira la manivela del proyector, dos comen palomitas y los demás aplauden al final (`cine.js`) | que alguien llegue tarde y se siente adelante |
| `telescopio` | Luna nueva: la maestra mira por el telescopio y los demás esperan su turno | que se turnen |
| `globos` | Un globo para cada osezno | uno que se escapa |
| `fotografo` | Todos posan y él mira por la cámara de cajón | que la foto quede en el tablón |
| `boda` | Los novios bajo el arco de flores, papelillos, música y banderines | el ramo que vuela |

### Los árboles en flor · `vegetacion.js: florece`
Siguen a `data-flor` de `cielo.js`. En **febrero** florece el maquilishuat, junto al tablón de la plaza, y con él casi la mitad de los árboles redondos del valle; hay pétalos al pie y el viento trae otros a la plaza. En **abril** es el árbol de fuego, en rojo. El resto del año es un árbol verde más. Se puede mejorar: que la alfombra de pétalos crezca de un día a otro.

### Fechas que solo tienen escena en 3D · `app/static/fechas-3d.js`
La escena dibujada no las cuenta. Una fiesta, una visita o la lluvia de ese día mandan sobre ellas.

| Momento | Fecha y hora | Quién y qué hace | Se puede mejorar |
|---|---|---|---|
| `genesis` | 3 de enero, 8:00 a 22:00 | El primer bloque de Bitcoin (2009): tres cubos de luz encadenados; la osezna los señala | que se encienda uno cada diez minutos |
| `abuelos` | 17 de enero, 8:00 a 13:00 | Flores y tarjeta para la abuela y el pescador | una foto vieja |
| `cafe` | cada tercer día, del 15 de enero al 28 de febrero, 7:00 a 11:30 | Tres tendidos de café y dos rastrillos | el camión del beneficio |
| `amistad` | 14 de febrero, 8:00 a 20:00 | Banderines de corazones, tarjetas y abrazos | tarjetas al tablón |
| `lectura` | 23 de abril, 8:00 a 13:00 | Cada quien con su libro, a la sombra de la ceiba | intercambiar libros |
| `cruz` | 3 de mayo, 7:00 a 18:00 | La cruz de mayo con papel de China y fruta | frutas que se llevan |
| `cumple` | el cumpleaños de cada quien, 15:00 a 21:00 | Mesa con pastel de dos pisos, banderines y regalos: cantan, sopla las velas el osito de quien cumple ([574](campamentos/574-el-osito-de-cada-quien.md)) o, si no escogió, la osezna, y todos aplauden (18 s la vuelta) | el nombre en el pastel |
| `pizza` | 22 de mayo, 11:00 a 20:00 | Las dos pizzas de 2010, en mantel de cuadros | diez mil granos de maíz |
| `arbol` | 21 de junio, 7:00 a 13:00 | Siembran un arbolito y la osezna lo riega | que quede sembrado y crezca |
| `maestro` | 22 de junio, 7:00 a 13:00 | Flores y manzana para la maestra | dibujos |
| `moneda` | 7 de septiembre, 9:00 a 17:45 | La moneda grande en su pedestal (2021) | la estatua que gira |
| `ahuachapan` | 7 de septiembre, 17:45 a 22:00 | Los farolitos de Ahuachapán: ningún poste prendido y 125 faroles de papel. Tres pasean con el suyo en una vara, el osezno levanta una casita y la deja, y el cartero endereza la estrella del arco ([580](campamentos/580-la-noche-de-los-farolitos.md)) | que se vean los faroles también en la barra |
| `concurso` | los dos últimos domingos de octubre y el segundo y el cuarto sábado de noviembre, 14:30 a 17:00 | Diez piscuchas en el aire: ocho desde la plaza y dos desde los patios. La del osezno se enreda en la ceiba y la suelta a tirones; al final sube la del ganador del año, da dos vueltas y la abuela alza la cinta con sus colores ([582](campamentos/582-el-concurso-de-piscuchas.md)) | una con otra forma, de estrella o de barrilete |
| `palmas` | el primer domingo de mayo, 15:00 a 17:45 | Flores y Palmas, como en Panchimalco: ocho en fila, cada uno con su palma ensartada de flores, van de la iglesia al arco del pie del sendero, las alzan y vuelven por delante. La abuela va al frente, con su traje ([583](campamentos/583-flores-y-palmas.md)) | los historiantes, con sus espadas de madera y su capa |
| `cartas` | 9 de octubre, 8:00 a 13:00 | El correo: hoy hay carta para todos | que el cartero reciba una |
| `calabiuza` | 1 de noviembre, 17:45 a 21:00 | Ayotes con luz y ayote en miel junto al fuego. Sin sangre ni sustos | la carreta de papel |
| `musicos` | 22 de noviembre, 16:00 a 20:00 | Guitarra, tambor y dos parejas | más instrumentos |
| `retrato` | 31 de diciembre, 15:30 a 17:45 | La foto de fin de año: dos filas sobre una tarima, el letrero con el año y el fotógrafo que corre a su hueco antes del destello. Cuatro repartos que se turnan ([469](campamentos/469-la-foto-de-fin-de-ano.md)) | que salgan el perro y el gato |
| `voceador` | Los domingos de 10:00 a 11:30, al salir de misa | El osezno levanta el periódico, lo anuncia y toma otro del cajón; la abuela, la maestra y el cartero leen el suyo; la osezna pide uno. Tocar al osezno abre el Diario ([480](campamentos/480-el-voceador.md)) | que siga habiendo un hueco entre misa y el almuerzo (`fechas-3d.js: voceador`) |
| `chubasco` | De 13:30 a 14:00, las tardes que va a llover | La abuela y la maestra doblan una sábana y el viento se la vuelve a abrir; al cartero se le vuela una carta; la panadera y la osezna avisan ([482](campamentos/482-la-tormenta-se-ve-venir.md)) | que el perro se meta bajo la banca; que alguien recoja la ropa del tendedero |
| `fogata` | Los viernes de 20:00 a 22:00 | En el prado: la abuela cuenta un cuento con susto, todos lo contestan, los oseznos asan bombones y al del osezno se le prende la punta ([471](campamentos/471-la-fogata-del-viernes.md)) | que se sienten en los troncos; un cuento distinto cada viernes |
| `obra` | Febrero de 2027, de lunes a sábado, 14:00 a 17:45 | La biblioteca: una cadena pasa piedras, ladrillos, tejas o libros hasta el cartero, que los coloca; la última semana pintan. La maestra lleva el plano ([540](campamentos/540-la-obra-de-un-mes.md)) | que descansen a media tarde |
| `inaugura` | 28 de febrero de 2027, 10:00 a 12:30 | La abuela corta el listón de la biblioteca y todos aplauden ([540](campamentos/540-la-obra-de-un-mes.md)) | que entren a ver los libros |
| `cosecha` | Una tarde al mes, 16:00 a 17:00 (la primera libre desde el 8; en abril, ninguna) | En el huerto de la abuela: ella corta lo del mes y lo echa al canasto, la osezna enseña el suyo y el osezno riega ([541](campamentos/541-el-huerto-de-la-abuela.md)) | un fruto raro de vez en cuando |
| `siembra` | Una tarde de mayo, 16:00 a 17:45 (la primera libre desde el 3) | La abuela abre el hoyo con el chuzo, la osezna echa la semilla y el osezno riega ([541](campamentos/541-el-huerto-de-la-abuela.md)) | que se vea caer la semilla |
| `reparte` | El día de la cosecha, 17:00 a 17:45 | La abuela pasa con el canasto por la panadera, el cartero, la maestra y el globero, y a cada uno le da lo suyo de patita a patita ([541](campamentos/541-el-huerto-de-la-abuela.md)) | que alguien le devuelva el favor |
| `carpa` | 8 y 14 de enero, 14:00 a 17:45 | En el prado, levantan la carpa o la recogen: el cartero y el globero tiran de las cuerdas, la panadera clava las estacas, el músico lleva el compás y los oseznos animan ([542](campamentos/542-llega-el-circo.md)) | que lleguen los baúles |
| `ensayo` | 9 al 13 de enero, 15:00 a 17:45 | El globero hace malabares y a veces se le va una bola; el osezno camina sobre la pelota hasta que se cae; la osezna baila el aro; la abuela mira ([542](campamentos/542-llega-el-circo.md)) | que la abuela lo intente |
| `funcion` | 10 al 13 de enero, 17:45 a 20:00 | Con las luces encendidas, cada quien hace su número por turnos, el pueblo aplaude y al final saludan entre papelillos ([542](campamentos/542-llega-el-circo.md)) | un presentador |
| `anden` | Cuatro veces al año: jueves, 10:00 a 10:15, y domingo, 16:00 a 16:15 | El tren se para en el andén de piedra: el jueves bajan la maestra de visita y el sombrerero, esperan con sus maletas, despiden al tren y bajan la grada; el domingo suben y se van ([543](campamentos/543-el-tren-trae-visitas.md)) | que alguien vaya a encontrarlos |
| `bienvenida` | Ese jueves, 10:15 a 11:30 | Las dos maestras se dan la mano y se presentan a los demás; el osezno se prueba un sombrero enorme que se le va hasta la nariz y el sombrerero se ríe ([543](campamentos/543-el-tren-trae-visitas.md)) | que abran la maleta |
| `sombreros` | Ese sábado, 14:00 a 16:00 | El puesto del sombrerero: le tira tres al osezno, el enorme, el chiquito y el suyo; él los ataja con la cabeza y los devuelve ([543](campamentos/543-el-tren-trae-visitas.md)) | que la osezna también se pruebe uno |
| `despedida` | Ese domingo, 15:30 a 16:00 | Se dan la mano otra vez, con las maletas hechas; el osezno saluda con su sombrero puesto ([543](campamentos/543-el-tren-trae-visitas.md)) | un regalo del pueblo para el camino |
| `barquitos` | Los días que escampa por la tarde, 18:05 a 18:30 | En la quebrada: la osezna suelta barquitos de papel, bajan con la corriente hasta la laguna, el pescador los empuja de vuelta con su red y el osezno los recoge en la orilla y se los lleva corriendo ([545](campamentos/545-barquitos-de-papel.md)) | que un pato se quede con uno |
| `mide` | El 15 de enero (o el lunes que sigue), 8:00 a 12:00 | En la puerta de la escuela: la maestra pone la regla sobre la cabeza de la osezna y después del osezno; el medido brinca, se aparta y mira su rayita. La abuela aplaude (34 s la vuelta) ([570](campamentos/570-los-oseznos-crecen.md)) | que se vea el lápiz haciendo la raya |
| `pinta` | El último día de clases de cada mes (en diciembre, antes del 23), 9:30 a 12:00 | En la pared de la escuela: los oseznos pintan el cuadro del mes, que avanza con la hora, cada uno con su bote, y la maestra aplaude. De enero a junio, subidos en una banca ([571](campamentos/571-el-mural-de-la-escuela.md)) | una mancha de pintura en la nariz |
| `pizarra` | Los domingos de 16:30 a 17:45, si no hay fiesta | La maestra señala con el puntero los tres renglones de la semana; la osezna pide la palabra y al final todos aplauden (18 s la vuelta). Con el libro, el primer renglón es suyo; sin él, los tres son del pueblo ([572](campamentos/572-la-pizarra-del-domingo.md)) | que un osezno pase a borrar |
| `capsula` | El día que se abre una carta, de 17:00 a 21:00 (de 18:00 si hay cumpleaños) | El cartero cava de cara al hoyo y el cofre va saliendo; a la media hora está fuera, abierto y con luz, y él descansa a su lado: la maestra lee la carta, la abuela alumbra con el farol y todos aplauden (26 s la vuelta). Solo con el libro: el Modo ambiental y las visitas no saben de cartas ([573](campamentos/573-la-capsula-del-tiempo.md)) | que quien la escribió la saque con su propia patita |
| `aniversario` | 23 de diciembre, 7:00 a 18:30 y 20:00 a 22:00 (en medio, la posada) | Una pareja vestida de fiesta (`dama` y `galan`) baila un vals frente al corazón de rosas; cada 24 s se detiene y se abraza de cara a la plaza, y todos aplauden. Guitarra, pétalos y banderines | un ramo que se entrega; otras fechas de la familia |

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
| `fondo-*`, `mirador-*`, `luces` | El valle entero a cinco luces, para guardar como fondo, y lo que pasa la tele | uno por fiesta |
| `lugar-*`, `visita-*` | Los lugares del paseo, a cuatro horas y en Navidad, y los tres osos de visita | que cambien con la lluvia |
| `ano-0` a `ano-3` | La foto de fin de año en sus cuatro repartos, con el letrero en blanco | una por estación del año |
| `fauna-*`, `especies` | Los quince animales del cuaderno, cada uno en su rincón | cada uno con su cría |
| `paseo-1` a `-4` | El paseo nocturno: luces en el prado, el tejado entre pinos, la cabaña y el tecolote | un segundo paseo por la laguna |
| `bosque-<etapa>-<dia o noche>`, `pino-*` | «Dos años en el valle»: el refugio crece y cada mes con compras es un pino | que asomen animales |
| `dolar-*` | El tren cruza el viaducto a tres luces, con la montaña al fondo («Tu dólar promedio») | que el tren lleve los sats del mes |
| `via-*` | El viaducto vacío: encima pasan los vagones de «Compra a compra». Las tres se rehacen juntas, con la misma cámara | |
| `tren-maq`, `-loco`, `-bronce`, `-piedra`, `-llena`, `-vacia`, `-vapor` | La máquina, quien la maneja y los vagones, recortados sin fondo (`graficos.json`) | un vagón por fiesta |
| `cabina-*` | La cabina del teleférico, recortada, con sus dos pasajeros | |
| `mas-bajo-*`, `mas-alto-*` | El muelle con el pescador y la cumbre con los tres osos: el precio más bajo y el más alto | que el muelle cambie con la lluvia |
| `prado-*` | «Año por año»: el prado y el viaducto; los pinos van aparte. La cámara no debe ver el extremo izquierdo del puente, que acaba en el aire | |
| `pino-5`, `pino-6` | El brote del mes en curso y el tocón del mes sin compras | |

- Quien sale con los pies a la vista es `caminante`: «Tú» sin la peana de ficha. La cara de Constancia está marcada en `reportes.js` (`.cs-cara`): si se
  cambia la toma, se cambia la marca, y las pruebas comprueban que la cámara y el lucero no la tapan.

## La llegada y la noche en la parada (512 y 521)
| Cuándo | Quién | Qué hace | Qué podría crecer |
|---|---|---|---|
| Al guardar una compra que pasa una parada | «Tú», el guía, el chiquitín, el de la camisita y el compañero, si hay | «Tú» camina por la orilla, brota un banderín en cada lugar y los tres salen a saludar una vez, al final | que cada lugar salude a su manera |
| El día que se llega a una parada o a una etapa, de 18:30 a 22:00 | Los mismos | La carpa naranja encendida y un fueguito con la olla del chocolate, junto al lugar al que se llegó. Los tres se sientan alrededor | que canten; que «Tú» les sirva chocolate |
| Esa noche, de 22:00 a 5:15 | «Tú» y el perro | Los tres se van; «Tú» duerme en la carpa y el perro, delante | |

- Los sitios son fijos respecto a «Tú» (`gente-orilla.js`) y cada lugar puede correr el suyo: nadie tapa a nadie, ni a quienes viven ahí, y nadie se sale de la pantalla.
- No quita ninguna fiesta de la plaza: pasa al otro lado del lago.

## La noche de las Gemínidas (532)
| Cuándo | Quién | Qué hace | Qué podría crecer |
|---|---|---|---|
| 13 y 14 de diciembre, de 19:00 a 5:00 | El guía, el chiquitín y el de la camisita | Bajan al prado, se echan en una manta de cuadros y cuentan estrellas fugaces; con cada grande, uno la señala | que uno se quede dormido; que Constancia lleve la cuenta en su cuaderno |

## La cueva de los cristales (552)
| Cuándo | Quién | Qué hace | Qué podría crecer |
|---|---|---|---|
| Al entrar por la cascada, a cualquier hora | El farolero | Entra delante con su farol, mira cada cristal al encenderse, sube el farol para que se vean todos, saluda y cada tanto lo vuelve a subir | que un día lo acompañe el osezno |

- Es otra escena (`cueva.js`): mientras se está dentro no se ve la plaza, así que el farolero no está en dos sitios.

## La rockola (cuando alguien pone una canción) · [601](campamentos/601-la-rockola-del-pueblo.md)
| Cuándo | Quién | Qué hace | Lleva |
|---|---|---|---|
| Al elegirla | Todos | Dejan lo suyo y llegan andando; los bailes arrancan a los seis u ocho segundos | |
| Un minuto | El músico, a la derecha de la rockola | La sigue con su guitarra | La guitarra |
| Un minuto | Maestra y cartero, panadera y globero, los dos oseznos | Bailan en parejas; en el tren, en fila | |
| Un minuto | La abuela, junto al kiosco | Palmea al compás | |
| Al acabar | Todos menos el músico | Se sueltan, miran al frente y aplauden; después vuelve cada uno a lo suyo | |

- El pescador sigue en su muelle. No interrumpe una misa, una boda ni una fiesta (`rockola.js: DE_DIARIO`).

## La pesca (cuando alguien juega) · [606](campamentos/606-pesca-en-la-laguna.md)

| Cuándo | Quién y dónde | Qué hace | Qué lleva |
|---|---|---|---|
| Lanzar | El pescador, en su muelle | Echa la caña atrás y lanza con una mano | Su caña de jugar |
| Esperar | El mismo | Las dos manos en el mango, mirando la boya | |
| Picó | El mismo | Aprieta la caña, que se dobla y tiembla | |
| Sale | El mismo | La levanta, saluda (o abre la mano, si es una bota), se voltea y la deja en la cubeta o en las tablas | Lo que salió, en el anzuelo |
| Se acabó | El mismo | Saluda mientras lo que nada brinca de vuelta al agua | |

- La cámara lo mira de medio lado (`MIRA_PESCA`): de frente, la caña le tapa la cara.
- El gato, si amanece en el muelle, está junto a la cubeta y no estorba.

## Los vecinos que llegan (cada día, según la etapa) · [634](campamentos/634-el-dia-de-los-vecinos-nuevos.md)

| Quién | Por la mañana | Desde las 10 | Qué lleva o hace |
|---|---|---|---|
| Costurera | Ante su casa morada | En la calle, frente al árbol | Una tela doblada, que levanta |
| Heladera y florista | En su negocio | Ahí mismo | El cono, y la canasta de flores |
| Relojero | Ante la relojería | Ahí mismo | Mira la hora en su reloj de bolsillo |
| Doctora | Ante la clínica | Ahí mismo | Su maletín; saluda |
| La mamá del rebozo | Ante la casa turquesa | En la pérgola | Mece y arrulla a su bebé |
| Los gemelos | Junto a su casa | En los juegos | Una pelota; ella brinca |
| Carpintero | Ante su taller | Junto a los caballitos | Su mazo; saluda |
| Locutor | Ante la radio | En la calle | El micrófono: a ratos va al aire |
| Bombera | Ante el cuartel | Junto al pozo | Su balde; saluda |

- Uno solo se asoma a la plaza, en (−43.4, 113.2) y en un día corriente. No sale en ningún guion.
- **El desfile** (el día de los 10M, a las 10, 16 y 18): los once forman, dan ocho vueltas a los caballitos y vuelven a lo suyo.
- Con lluvia, y de 21 a 6, cada quien en su casa.

## Los diez del mundo remendado (solo en ese mapa) · [666](campamentos/666-el-dia-de-los-diez.md)

Diez osos disfrazados se turnan con los vecinos. Los nombres son los del código (`valle3d/fuente/remiendo/gente-diez.js`). Están en `guiones-diez.js`; a qué hora sale cada
rato, en `guiones-mundo.js: ratoMundo`; los del tren y la montaña, en `oficios-diez.js`.

**Cuatro reglas**, que mide `tests/los_diez.mjs` día por día: nunca hay más osos que hoy en la plaza (en `siesta` y `fresca` puede haber dos más); uno a la vez es el protagonista; una fiesta, una meta o el
ánimo del precio van primero; y ninguno de los ocho vecinos falta más de dos ratos seguidos.

| Hora | Momento | Quién y dónde | Qué pasa | Descansan |
|---|---|---|---|---|
| 4:30 a 7:00 | `primercafe` | `garras` (−40, 103.6) | Toma café aparte. Cada 19 s la osezna lo saluda y él alza la taza dos dedos | La maestra |
| 9:00 a 10:30, con escuela | `ciencias` | `inventor` (−41.2, 103.2) | Enseña sin moverse: el brazo pasa por encima de la osezna y llega a la pizarra. Dos cosas distintas, cada 14 s | El cartero y el músico |
| 10:30 a 11:30 | `travesura` | `disfraz` (−30.6, 103), junto a la panadera (−34.6, 103) | Dos panaderas. Cada 24 s ella voltea, él se hace el distraído y el osezno lo señala | La abuela y la osezna |
| 11:30 a 12:30, con escuela | `paso` | `escudo` (−34.6, 99.4) | Desde detrás del paso alza el escudo, la bicicleta del pan espera y cruzan los oseznos. Cada 40 s; a la vuelta, regresan | El globero |
| 12:30 a 14:00 | `siesta` | `trepa`, colgado de la ceiba | Duerme de cabeza; su hilo se mece con la hamaca | Los de hoy |
| 14:00 a 16:00, lunes a viernes | `torres` | `trepa`, bajo la rama de la derecha | Cada minuto el cartero le da una carta para las torres del fondo; sube, se pierde entre las hojas y vuelve sin ella | La panadera |
| 14:00 a 16:00, sábados | `poda` | `garras` (−32.4, 105.2) | Poda dos setos con forma de osito; a uno le falta una oreja | La maestra y la panadera |
| 16:00 a 16:30, menos domingos | `trono` | `rey`, en su trono (−34, 102) | Llega andando, sube de espaldas y se sienta. Nadie se le acerca hasta que el osezno le lleva una flor; la huele, asiente y los dos oseznos se sientan a sus pies | La panadera y el cartero |
| 16:30 a 17:00; los días sin cocina, hasta las 17:30 | `rasgadura` | `hechicero`, flotando | Cada cinco minutos el mundo se descose en uno de tres sitios. El osezno se asusta; él baja y lo cose en trece puntadas | El músico y la maestra |
| 17:45 a 18:00, menos domingos; los días sin cocina, desde las 17:30 | `faroles` | `visor` (−41.2, 101.2) y el farolero | El farolero prende los dos de la izquierda; él se toca la sien y enciende los otros cuatro con la mirada. Una sola ronda | La panadera, el globero y la abuela |
| 18:00 a 20:00 | `martillo` | `martillo` (−23.4, 102.8) | Dejó el martillo parado de cabeza junto al comal. El osezno jala, no se mueve, se sacude y vuelve a probar, cada 14 s | La abuela y la osezna |
| 20:00 a 22:00 | `fresca` | `escudo` (−27.4, 101.8) y `armadura` (−23.4, 103.4) | Descansan del oficio: uno con café, el otro alumbra con el pecho | El cartero y el globero |
| Tardes de lluvia | `trueno` | `martillo` (−25.2, 104.6) | Al empezar alza el martillo, le cae un rayo y se suelta el agua. Él no la decide | El músico y el cartero |

**Fuera de la plaza**, uno a la vez:

| Hora | Oficio | Quién | Qué pasa |
|---|---|---|---|
| La primera vuelta del tren después de las 6:30 | `tren`, en el andén | `armadura` y el jefe de estación | La máquina llega con la chimenea torcida y humo negro. Él baja volando, la endereza de un empujón, aprieta el aro con la llave (tres chispas) y sale una bocanada blanca. Los dos despiden al tren |
| 7:00 a 9:00, lunes a viernes | `taller`, en la hebilla | `trepa` | Colgado del palo del toldo, se cose el traje. Llega meciéndose en un hilo largo |
| 20:00 a 22:00 | `palma`, en la mano abierta | `hechicero` | Le da vueltas al mundito hasta que se enciende un puntito: ahí se abre la rasgadura de mañana |

**En las fechas del pueblo** · [669](campamentos/669-las-fiestas-remendadas.md). Se suman a la escena de siempre (`fiestas-diez.js`); quién va a cada una lo cuida `tests/los_diez.mjs`.

| Fecha | Momento | Quién y dónde | Qué pasa |
|---|---|---|---|
| 1 dic a 6 ene, de noche | `posada` | `trepa`, bajo la rama de la derecha | Una tira de foquitos en vez de hilo. Mira pasar la posada; cuando cantan, se queda quieto |
| 24 dic | `tamales` | `cuernos` (−46.4, 108.8), con los dos oseznos a su derecha, e `inventor` (−8.6, 97.6) | El osezno le cuelga esferas en los cuernos y él agacha la cabeza. El inventor estira el brazo y endereza la estrella. El globero cede su sitio |
| 24 dic | `cena` | `rey` (−44.6, 108.8) y `trepa` | Ribete de peluche y un regalo que no dice de quién es |
| 25 dic | `estrena` | `armadura` (−44.6, 108.6) | Arregla con su llave un juguete que amaneció sin andar |
| 31 dic | `limpia` | `garras` (−32, 105.9) y `armadura` (−18.1, 104.6), en el aire | Uno junta hojas con las garras; el otro le saca brillo al farol |
| 1 ene | `limpia` | `garras` | Junta los papeles de los cohetes |
| 31 dic, a las 12 | `finde` | `escudo` (−30, 109.7), `martillo` (−50.6, 102.8), `hechicero` (−21.5, 102.4), en el aire detrás del portal | El escudo es bandeja de uvas. Los otros dos miran los cohetes después de la última campanada |
| 3 ene | `genesis` | `visor`, con el visor apagado (−44.6, 108.6) | Baja la luz para que brillen los tres cubos |
| 6 ene | `guarda` | `inventor` (−8.6, 97.6) | Baja la estrella sin escalera |
| 17 ene | `abuelos` | `escudo` (−22.2, 103.6) | Huele la flor mientras espera su turno |
| 14 feb | `amistad` | `cuernos` (−44.6, 108.6) | Una tarjeta para la panadera |
| Último sábado de febrero | `boda` | `hechicero` (−49.2, 107.6) | Alza las dos manos y los pétalos caen más despacio; las baja y vuelven a su paso |
| Una obra que se estrena | `inaugura` | `garras`, a la izquierda de la panadera | Ofrece una garra para el listón |
| Domingo de Ramos | `ramos` | `trepa` (−28.4, 103.4), de pie | Una palma. Ese día no se cuelga |
| Jueves y Viernes Santo | `silencio` | `escudo` (−23.4, 104) | Manos juntas y cabeza baja. Solo respira |
| 23 abr | `lectura` | `hechicero` (−22.2, 103.6), en el aire | Lee, y las hojas se pasan solas |
| 3 may | `cruz` | `martillo` (−21.8, 103.6) | Trae un mango para la cruz |
| 10 may | `mananitas` | `garras` (−41.75, 105) | Cada media hora la abuela camina hasta él y le recibe la flor (30 s). Quien llega a medias ve la próxima |
| 22 may | `pizza` | `cuernos` (−26.3, 103.6) | Mira la última porción. Si la panadera voltea, él mira al cielo |
| 17 jun | `padre` | `martillo` (−44.6, 108.8) | El martillo, en el suelo. Ve al osezno a hombros y asiente |
| 21 jun | `arbol` | `trepa` (−22.2, 103.6), de pie | Mide el arbolito con la mano |
| 22 jun | `maestro` | `inventor` (−22.4, 103.6) | Le devuelve un libro a su colega |
| 5 y 6 ago | `adorna` | `trepa` (−36.8, 96.4), colgado | Amarra una punta del papel picado; el cartero, la otra desde su escalera. Es la misma tira |
| 5 y 6 ago, de noche | `baile` | `rey` (−44.8, 108.8) | No baila, pero la bota lleva el compás. Si el osezno voltea, se detiene |
| 7 sep | `moneda` | `escudo` (−25.6, 102.8), en el sitio del globero | Pone el escudo junto a la moneda: igual de redondos |
| 7 sep, de noche | `ahuachapan` | `visor`, apagado (−26.8, 106.2) | Un farolito de papel |
| 14 sep | `antorcha` | `armadura` (−30, 97.8) | Aplaude cada relevo. Podría volar, y mira correr |
| 14 sep, de noche | `farolitos` | `visor` (−20.8, 103), en el sitio del globero | Alza el farolito cuando la fila le pasa enfrente |
| 15 sep | `desfile` y `patria` | `escudo` (−44.6, 108.6) y (−22, 103.6) | Firme, con su banderita; la otra mano sube a la frente mientras pasa la banda. Después la ondea con todos |
| 1 oct | `cuelga` | `inventor` (−40, 103.4) | Estira el brazo y amarra la piñata sin escalera |
| 1 oct | `pinata` | `martillo` (−44.6, 108.6) | Ofrece el martillo y la maestra le dice que no |
| 1 oct, de noche | `dulces` | `cuernos` (−44.6, 108.6) | Salió con las dos mejores paletas, y se las da a los oseznos |
| 9 oct | `cartas` | `trepa`, colgado | Todo el año reparte las de las torres; hoy hay una para él |
| 1 nov | `difuntos` | `rey` (−46.6, 108.8), con el osezno | Mira la flor, la acerca y agacha la cabeza. **Sin música**: el músico no está |
| 2 nov, de noche | `velitas` | `hechicero` (−44.6, 108), en el suelo | Una vela a un lado y la otra mano al pecho. **Sin música** ni círculos |
| 22 nov | `musicos` | `martillo` (−22.6, 103.8) | Lleva el compás con el pie, sin soltar la taza |
| Un cumpleaños | `cumple` | `visor` (−44.6, 108.6) | Baja la luz cuando soplan las velas y la sube cuando aplauden |
| Una meta cruzada | `meta` | `martillo` (−50.6, 102.8) y `hechicero` (−44, 109), en el aire | Saludan a los cohetes |

- **No va ninguno** a la misa, a las doce, al aniversario, a la calabiuza, a la playa, a las palmas, al concurso ni al circo.
- **Del 24 de diciembre al 6 de enero** los friolentos (`inventor`, `garras`, `armadura`, `visor`) llevan bufanda. Con las luces de Navidad, el hilo del que trepa es una tira de foquitos.

- **Le dejan el paso a «Tú»**, que mide 7.6 m: cuando se acerca a 9 m se van, y si su saldo lo tiene ahí parado, no vienen.
- **En diciembre** el techo del portal tapa a quien se para detrás: `aparta`, en cada rato, dice quién se corre y a dónde.
- **Con «esenciales»** no hay círculos, rasgadura, rayos, llamas ni destellos; los gestos sí. **Con «ninguno»**, cada quien quieto en su sitio.
- **Jueves y Viernes Santo y el 1 y 2 de noviembre** no sale ninguno de los ratos de un día corriente ni trabaja nadie: solo quien acompaña en su sitio.
- **Se puede mejorar**: que cada día falle otra cosa del tren; que un farol se le resista al del visor; que cada semana el de los cuernos se disfrace de otro; que un día el escudo le dé el paso a una fila de patos;
  que al escampar salga el arcoíris del martillo; que por la rasgadura se vea otro de los mundos.

## Los diez del reino (solo en ese mapa) · [720](campamentos/720-los-diez-del-reino.md)

Diez vecinos con el oficio que les da el mapa. Toman el turno de los de siempre: no se suman. Los nombres del código son `reina`, `pescalibros`, `ronda` (la escudera y su caracol), `aguadora`, `vidriera`,
`cantero`, `colmenera`, `heraldo`, `juglar` y `halconera`. Qué hace cada uno está en `valle3d/fuente/reino/guiones-reino.js`, con su sitio; a qué hora sale cada rato, en `horas-reino.js: ratoMundo`; la fiesta
de una meta, en `fiesta-reino.js`. **Reglas**, que mide `tests/los_diez_reino.mjs`: hasta nueve osos en la plaza (o los que ya había); la fiesta, la meta, el ánimo del precio y la cocina de Puppy van primero; y
Jueves y Viernes Santo, y el 1 y 2 de noviembre, queda lo de siempre.

| Cuándo | Momento | Qué pasa | Del reino | De siempre |
|---|---|---|---|---|
| 4:30 a 7:00 | `abrepuertas` | El heraldo toca, la halconera suelta al halcón y ya huele a pan | heraldo, aguadora, cantero, halconera, colmenera | panadera, abuela, cartero |
| 7:00 a 9:00, con escuela | `leccion` | Un libro se mete a la clase y lo siguen con la red | pescalibros, reina, cantero, colmenera | maestra y los dos oseznos |
| Hasta las 9:00 sin escuela, y la hora de misa | `domingoreal` | Nadie trabaja: se saludan. Puppy, sentado en la fuente | reina, aguadora, colmenera, halconera, pescalibros | panadera, globero, músico |
| Sábado | `feria` | El mercado, con miel de lavanda y pelotas | reina, colmenera, cantero, halconera, juglar | abuela, maestra, osezna |
| 9:00 a 10:30 | `vidrio` | Ella pone el vidrio en su hueco y él lo asienta con tres toques de mazo | vidriera, cantero, heraldo, ronda, aguadora | abuela, cartero |
| 10:30 a 11:30 | `anuncio` | El heraldo anuncia a la reina, y la vuelve a anunciar. Ella reparte el pan | heraldo, reina, ronda, pescalibros, colmenera | abuela, osezna |
| 11:20 a 12:15 (sin los hermanos en la plaza, 11:30 a 12:30) | `guardia` | El caracol le da la vuelta a la fuente y se esconde si oye la trompeta. Puppy, sentado en la orilla | ronda, heraldo, cantero, vidriera | panadera y los dos oseznos |
| 12:15 a 13:30 | `comereal` | Los tres hermanos comen aquí; el juglar los entretiene | juglar, aguadora, colmenera | cartero, panadera |
| 12:30 a 14:00, sin los hermanos | `siestareal` | Duermen en la hamaca y sobre el caracol | cantero, colmenera, halconera, ronda | abuela, músico, osezno |
| 13:30 a 15:00 | `sobremesa` | Los hermanos duermen la siesta aquí. Al trompo juega también el heraldo | heraldo, colmenera, halconera, cantero | abuela, cartero, osezno (no en diciembre) |
| 15:00 a 16:00 (sin los hermanos, desde las 14:00; sábado y domingo, 17:00 a 18:00) | `malabares` | Tres pelotas en el aire, las recoge y saluda | juglar, reina, colmenera, vidriera, cantero | abuela y los dos oseznos |
| 16:00 a 17:00 | `libros` | Los libros vuelven a su torre. Todos menos uno | pescalibros, reina, heraldo, aguadora, vidriera | maestra, cartero, osezno |
| 17:00 a 18:00 (sábado y domingo, 15:00 a 16:00) | `vuelo` | El halcón sale del guante, da la vuelta a la plaza y vuelve | halconera, heraldo, aguadora, ronda | maestra y los dos oseznos |
| 18:00 a 20:00 (con cocina, desde las 18:45) | `comal` | Las pupusas, con el toldo más alto | cantero, aguadora, juglar, colmenera | panadera, músico, osezno |
| 20:00 a 22:00 | `velada` | El fresco, con guitarra y luciérnagas | reina, vidriera, pescalibros, ronda | músico y los dos oseznos |
| Tardes de lluvia | `aguacero` | El caracol, feliz; las cubetas se llenan solas | ronda, aguadora, pescalibros, colmenera, heraldo | panadera, abuela y los dos oseznos |
| Tardes de diciembre | `villancico` | Cantan junto al portal | heraldo, reina, colmenera, vidriera, cantero | abuela, músico, osezna |
| 24 dic, la cena | `cenareal` | La mesa de siempre, con más manos | reina, juglar, colmenera, cantero, heraldo | panadera, abuela, maestra, cartero |
| 24 dic, la misa del gallo | `misareal` | El portón abierto; llegan despacio | reina, cantero, colmenera, vidriera, aguadora | abuela, músico y los dos oseznos |
| 24 dic, las doce | `docereal` | Trompeta, pelotas y todos mirando al cielo | heraldo, juglar, vidriera, cantero, reina | abuela, músico y los dos oseznos |
| Una meta cruzada | `meta` | El heraldo abre, la reina sale a saludar, el juglar lanza las pelotas, el halcón da su vuelta y el caracol enciende sus ventanas una por una. En la misa del gallo, sin el heraldo | De cinco a ocho | Dos o tres |

- **La fiesta es la de siempre** si la encuentra la cocina de Puppy, una escena con el camino lleno, una de siempre en diciembre, o si los diez aún no han bajado. Con una meta intermedia nadie llega: celebran los que están.
- **En diciembre** cada rato dice en `aparta` quién se corre para que el portal no lo tape. [726](campamentos/726-el-portal-y-el-cartero.md)
- **En Navidad** llevan bufanda, acebo o foquitos, nunca gorro: ya tienen algo en la cabeza.
- **La canasta y las cubetas van cosidas a la mano**: nadie vuelca el agua, solo la vigilan.
- **Por mejorar**: que la escudera cepille la muralla de verdad; que el pescador atrape un día el libro que falta; que la aguadora llene la fuente.

## Los diez de la montaña tortuga (solo en ese mapa) · [831](campamentos/831-los-diez-de-la-tortuga.md)

Diez vecinos de playa. Toman el turno de los de siempre: no se suman. Los nombres del código son `cuidadora` (cuida a la tortuga), `nidera`, `coralero`, `buza`, `caracolero`, `lanchero`, `redera`, `coquera`, `vidriero` y `surfito`.
Qué hace cada uno está en `valle3d/fuente/tortuga/guiones-arrecife.js`, con su sitio; a qué hora sale cada rato, en `horas-arrecife.js: ratoMundo`. **Reglas**, que mide `MUNDO=tortuga node tests/los_diez_reino.mjs`: hasta nueve osos
(o los que ya había); la fiesta, la meta, el ánimo del precio y la cocina de Puppy van primero; y Jueves y Viernes Santo, y el 1 y 2 de noviembre, queda lo de siempre.

| Cuándo | Momento | Qué pasa | De la tortuga | De siempre |
|---|---|---|---|---|
| 4:30 a 7:00 | `nidos` | Se revisan los nidos, vuelve la primera lancha y sale el pan | nidera, cuidadora, lanchero | abuela, panadera, osezna, maestra, cartero |
| 7:00 a 11:30, con escuela | `marea` | Suena el caracol: la marea va subiendo y empieza la clase | caracolero, redera, surfito | globero, maestra, cartero y los dos oseznos |
| Sin escuela, antes de las 9:30, y a la salida | `equilibrio` | Clase de tabla sobre la arena. Se vale caerse | surfito, caracolero, coquera | globero, abuela, cartero y los dos oseznos |
| Sin escuela, desde las 9:30 | `vivero` | Se cuida el coral antes de devolverlo al agua | coralero, buza, surfito | abuela, panadera, músico y los dos oseznos |
| Sábado, 7:00 a 12:00 | `lanchas` | El mercado, sobre lanchas volteadas | buza, lanchero, coquera | maestra, abuela, cartero y los dos oseznos |
| Domingo, 7:30 a 10:00 | `misadeplaya` | Van llegando a la iglesia de dos en dos | coquera, caracolero, redera | abuela, osezna, cartero, maestra, globero |
| 11:25 a 12:15, con los hermanos | `correo` | Los hermanos le ayudan al cartero | redera, buza, coralero | cartero, maestra, abuela |
| 11:30 a 12:30, sin los hermanos | `cocofrio` | Tortillas, pescado frito y coco frío | buza, lanchero, coquera | músico, globero, abuela, cartero, panadera |
| 12:15 a 13:30, con los hermanos | `almuerzoplaya` | Puppy les sirve y la coquera abre un coco | coquera, buza, coralero | cartero, panadera |
| 12:30 a 15:00, sin los hermanos | `hamaca` | El osezno duerme en la hamaca de red | redera, vidriero, lanchero | abuela, maestra, músico y los dos oseznos |
| 13:30 a 14:25, con los hermanos | `siestaplaya` | El chiquitín duerme con la abuela y se juega al trompo | redera, caracolero, surfito | abuela, cartero, osezno |
| 15:00 a 16:00 | `cepillada` | Se ensaya a cepillarla en una tortuga hecha de lancha | cuidadora, coralero, surfito | maestra, abuela, panadera y los dos oseznos |
| 16:00 a 17:45 | `tendedero` | Se cuelga el vidrio de mar, y suena | vidriero, caracolero, cuidadora | cartero, músico, osezno, maestra, globero |
| 17:45 a 20:00 | `plancha` | Pupusas en la plancha de lancha | nidera, lanchero, coquera | músico, cartero, panadera y los dos oseznos |
| 20:00 a 22:00 | `frascos` | La de los nidos cuenta de la noche en que la tortuga salió del mar | nidera, vidriero, surfito | músico, globero, abuela, osezna, maestra |
| Tardes de lluvia | `conchatecho` | La concha gigante hace de techo | nidera, cuidadora, lanchero | globero, abuela, panadera y los dos oseznos |
| Tardes de diciembre | `cantomar` | Cantan junto al portal, a la luz del vidrio de mar | nidera, vidriero, surfito | abuela, cartero, músico y los dos oseznos |
| 24 dic, la cena | `cenamar` | La mesa de siempre, con más manos | lanchero, cuidadora, coquera | abuela, panadera, cartero, maestra, músico |
| 24 dic, la misa del gallo | `misamar` | El portón abierto | nidera, redera, coralero | abuela, músico, maestra y los dos oseznos |
| 24 dic, las doce | `docemar` | Se abrazan y miran al cielo | buza, vidriero, surfito | los de la escena de siempre, sin el globero ni la maestra |

- **En diciembre** cada rato dice en `aparta` quién se corre para que el portal no lo tape.

**En las fechas del pueblo** · [848](campamentos/848-los-diez-en-las-fechas.md). El guion es el de siempre y ellos toman el turno de alguien (`fiestas-arrecife.js`); quién va a cada una lo cuida `tests/fechas_de_la_tortuga.mjs`.

| Fecha | Momento | Quién | Qué pasa |
|---|---|---|---|
| 1 dic a 6 ene, de noche | `posada` | nidera (−20.4, 104.3) | Les alumbra la vuelta con su farol |
| 23 dic | `compras` | redera | Va con los demás |
| 24 dic | `tamales` | coquera, en su puesto, y lanchero | Una abre cocos para la masa; él llega con el pescado |
| 25 dic | `estrena` | surfito (−42.6, 108.4) y lanchero | Una tabla nueva, todavía con su moño |
| 31 dic | `limpia` | lanchero y coquera, en su puesto | Él barre; ella abre cocos para los que limpian |
| 31 dic, la cena | `cena` | nidera y lanchero | Cenan y brindan |
| 31 dic, a las 12 | `finde` | caracolero (−25.3, 101.2) | No come uvas: con la última campanada sopla el caracol |
| 1 ene | `limpia` y `recalentado` | redera; lanchero | Junta los papelillos con el salabre |
| 3 ene | `genesis` | vidriero | Mira los cubos al trasluz |
| 6 ene | `guarda` | lanchero | Carga las cajas |
| 17 ene | `abuelos` | cuidadora y lanchero | Una bandeja de cocadas para la abuela |
| 15 ene a 28 feb, cada tercer día, 7:00 a 11:30 | `cafe` | cuidadora y lanchero | En la corta de café |
| 14 feb | `amistad` | buza, lanchero y vidriero (−22.4, 104.4) | Los dos primeros bailan; el otro trae un corazón de vidrio de mar |
| Último sábado de febrero | `boda` | caracolero y redera (−43.5, 107.3) | Se toca el caracol |
| Una obra que se estrena | `inaugura` | cuidadora y lanchero | Miran cortar el listón |
| Domingo de Ramos | `ramos` | coquera y redera | Cada una con su palma |
| Jueves y Viernes Santo | `silencio` | cuidadora y nidera | Manos juntas. Solo respiran |
| 23 abr | `lectura` | buza y coralero (−26.4, 105.4) | Él lee y levanta la vista |
| 3 may | `cruz` | coquera y redera | Un coco para la cruz |
| 10 may | `mananitas` y `almuerzo` | cuidadora y surfito; redera y lanchero | Él lleva el ramo |
| 22 may | `pizza` | buza y lanchero | En el turno del cartero y del globero |
| 17 jun | `padre` | lanchero (−26.6, 103.1) y surfito (−23.6, 105) | Le enseña un nudo; cada quien con su mecate |
| 21 jun | `arbol` | coralero y cuidadora | El arbolito es un mangle |
| 22 jun | `maestro` | buza y cuidadora | Le aplauden |
| 5 y 6 ago | `adorna`, `elotes` y `baile` | lanchero, redera y vidriero; coquera y lanchero; buza, lanchero y coquera | En el baile, ella lleva el compás con dos medios cocos |
| 7 sep | `moneda` y `ahuachapan` | vidriero y lanchero; nidera (−25.4, 104.4) y lanchero | De noche, el farol rojo de los nidos |
| 14 sep | `antorcha` y `farolitos` | surfito y coralero (−43.2, 109.2); lanchero, vidriero y nidera | El farolito de uno es una botella |
| 15 sep | `patria` | coralero y lanchero | Con su banderita |
| 1 oct | `cuelga`, `pinata` y `dulces` | lanchero y surfito (−41.2, 104.6); redera y coquera; coquera y surfito | Cocadas para los oseznos |
| 9 oct | `cartas` | buza (−26.4, 103.2) | Una botella con su mensaje |
| 1 y 2 nov | `difuntos` y `velitas` | cuidadora y redera; nidera y lanchero | **Sin música** ni brincos |
| 22 nov | `musicos` | coquera, buza y lanchero | Los medios cocos, con la guitarra |
| Un cumpleaños | `cumple` | lanchero, nidera y buza | A quien sopla las velas nadie le toma el turno |
| Domingos, ferias y visitas | `domingo`, `mejenga`, `mangos`, `atolada`, `telescopio`, `globos`, `fotografo` | redera; surfito; lanchero; cuidadora; caracolero; coralero; lanchero y buza | En el turno de uno de siempre |
| Una meta cruzada | `meta` | caracolero y tres más | Ver [849](campamentos/849-la-meta-en-la-tortuga.md) |

- **Del 26 de diciembre al 1 de enero** los Reyes pasan por la orilla, justo donde la redera tiende su red: esos días se corre a (−45.4, 108.5), y al `correo` no viene.
- **No va ninguno** al desfile, a la calabiuza, al aniversario, a las palmas, a la playa, al concurso ni a la misa.
- **Lo que hacen los cinco solo aquí** (la poza, las tortuguitas y el surf): [832](campamentos/832-la-poza-y-las-tortuguitas.md) y [833](campamentos/833-el-surf-en-la-arena.md).

## Los tres hermanos (cada día) · [670](campamentos/670-los-tres-hermanos.md)

| Rato | Dónde | El de la camisita | El chiquitín | El guía | Con quién |
|---|---|---|---|---|---|
| Saludan, 7:30 | En el camino, a 5 y a 10 m de «Tú» | Saluda | A hombros, saluda | Lo lleva | «Tú» |
| Muelle, 9:06 | El muelle | Dice de qué tamaño era | Mira la cubeta | Sentado al borde | El pescador |
| Juegan, 8:06, 9:27, 10:48, 14:12, 15:39 y 16:39 ([767](campamentos/767-todo-el-dia-jugando.md)) | El prado | Ocho juegos por mapa, por turnos | Igual | Igual | El más chico y Puppy |
| Escuela, 10:27 | La puerta | Se mide solo | Contra la raya | Marca con el lápiz | – |
| Cartas, 11:30 | La calle de atrás | Toca la puerta | Espera al lado | Carga el paquete | El cartero |
| Última carta, 11:55 | La librería | La entrega | Escucha | Escucha | La maestra, que lee |
| Comen, 12:20 | (−33.7, 105) | En la banca | En la banca | En la banca | El cartero y la panadera |
| Siesta, 13:30 | La plaza | Trompos | Dormido en la abuela | Con el paquete | La abuela, el cartero y los oseznos |
| Gato, 15:15 | El mural | Se asoma detrás de la pared | Lo ve y lo señala | Mira lejos, con la patita en la frente | El gato, encima |
| Atardecer, 17:36 | (−66, −60.5) | Sentado | A hombros | Sentado | – |
| Noche, 18:45 | Su nieve | En la manta | En la manta | Lee el cuento | – |

**En la plaza, los cinco** · [941](campamentos/941-los-cinco-en-la-plaza.md). En el valle, en la tortuga y en las islas, los días en que la plaza está en lo de siempre: tres de los cuatro primeros, a las 9:27, 10:48 y 14:12, en lugar del juego del prado; los dos últimos, de 15:39 a 16:29.

| Rato | Dónde | El de la camisita | El chiquitín | El guía | Puppy | El más chico | Los vecinos |
|---|---|---|---|---|---|---|---|
| `flota` | Alrededor de la fuente | Sopla su barquito | Igual, y se tapa | Igual, y se seca | Sopla de más y moja a todos | Igual | Los oseznos y el cartero miran |
| `rayuela` | De (−41.2, 106.7) a (−28.6, 106.7) | Salta primero | Salta y aplaude | Salta con cuidado | Salta con las orejas al aire | Cae afuera, sentado, y se ríe | Los oseznos y el cartero animan |
| `tina` | (−34.6, 105.7) | Echa agua con la cubeta | Espera con la toalla y lo seca | Lo cepilla | En la tina; se sacude | Pompas de jabón | La abuela y los oseznos miran |
| `serenata` | Medio círculo en (−36, 105); bailan en su sitio y cada quien tiene su turno | Maracas; da una vuelta | Pandereta; brinca | Tambor; marcha | Platillos; da una vuelta y entra tarde | Marimba | El músico les enseña; la abuela, junto al farol, y los oseznos bailan |
| `patita` | (−38.4, 106.6) | Le enseña a dar la patita | Pelota con el guía | Pelota con el chiquitín | Aprende | Lo abraza y no lo suelta | Los oseznos miran |
| `arrullo` | (−36.2, 104.5) | Calla a los oseznos | Le presta su bufanda | Lo carga dormido | Duerme en brazos | Se duerme contra su pierna | Los oseznos, callados |

**En el reino** · [680](campamentos/680-los-tres-en-el-reino.md). Lo demás es igual.

| Rato | Dónde | El de la camisita | El chiquitín | El guía | Con quién |
|---|---|---|---|---|---|
| Ronda, 9:06 | El prado del pozo, una vuelta cerrada | El tercero de la fila | Detrás del guardia, con su escoba | El último | El guardia: al pararse se voltea y se saludan |
| Castillo, 10:27 | La puerta del castillo | Con la corona de papel, manda | De guardia, con la escoba | Le hace una reverencia | – |
| Cartas, 11:30 | (25.6, 10), la calle | Toca la puerta | Espera al lado | Carga el paquete | El cartero, en (22.9, 9.6) |
| Gato, 15:15 | El pozo | Mira para otro lado | Lo ve y lo señala | Mira lejos | El gato, en el techito |
| Atardecer, 17:36 | Lo alto, (23.4, −12) | Sentado | A hombros | Sentado | – |

**En el mundo remendado** · [686](campamentos/686-los-tres-en-el-remendado.md). Lo demás es igual.

| Rato | Dónde | El de la camisita | El chiquitín | El guía | Con quién |
|---|---|---|---|---|---|
| Telar, 9:06 | (9, 98.2), en el prado | Toma la lanzadera y la devuelve | Brinca en el pedal y mira cómo quedó | Tira la lanzadera | – |
| Capitas, 10:27 | El lazo, junto a la escuela | Lo busca | Detrás de la grande, se asoma por un lado y por el otro | Se tapa la risa y señala para otro lado | – |
| Gato, 15:15 | El telar | Se asoma detrás | Lo ve y lo señala | Mira lejos | El gato, en el carrete |

- **Lo que hace la plaza con ellos**, en `tres-plaza.js`. Son cuatro momentos nuevos:
  - `reparten`, de 11:25 a 12:15: el cartero en la calle de atrás y la maestra ante su librería. Los demás, en lo de siempre.
  - `arribaCartas`, de 11:20 a 12:15, solo en el reino: el cartero no está en la plaza, porque reparte en la calle del castillo.
  - `comen`, de 12:15 a 13:30: salen la mesa y la banca; el cartero come con ellos y la panadera les da su pan. Se van a almorzar a casa el globero, los oseznos y la abuela.
  - `siestaTres`, de 13:30 a 14:25: la abuela en su banca, el cartero con el guía y los oseznos con los trompos. Duermen en casa la maestra, el globero y el músico.
- **Orden**: la meta cruzada, las fiestas, las visitas y las Gemínidas van antes que ellos. [674](campamentos/674-quien-manda.md)
- **La fiesta de una meta** mientras reparten, comen o duermen la siesta tiene su propio reparto de sitios (`tres-plaza.js: meta`).
- **Al probar con el lote 23**: la cámara de la tele volará hasta «Tú» con cada compra. Nadie debe quedar delante de ella ni bajo la cifra, que sale a la izquierda.
- **Por mejorar**: una mañana de lluvia en el portal.

## Puppy, el cachorrito de peluche (cada día) · [730](campamentos/730-puppy-en-su-archivo.md)

| Rato | Dónde | Qué hace | Con quién | En qué mapas |
|---|---|---|---|---|
| Juega, 7:00 a 17:30 | Alrededor de la fuente; se sienta en su orilla, (−43.3, 104.8) | Corre el último de la fila. Cada tres carreras se sienta a verlos y los saluda. Va sin uniforme | Los oseznos | Todos |
| Con los cuatro, de 8:06 a 17:27 ([766](campamentos/766-los-cinco-juntos.md)) | A la pesca, a la escuela, al prado y a la siesta; por atrás, sin cruzar la plaza | Se adelanta, se para a ver y vuelve por el más chico. Sin uniforme | Los tres y el más chico | Todos |
| Los juegos, seis veces al día ([767](campamentos/767-todo-el-dia-jugando.md)) | El prado, de (−8, 106) a (17, 106) | Corre con los demás; en la pelota trae la que se va lejos, en las bandejas enseña y en las espadas da la salida. En el remendado se va del último a las 16:58, a cocinar | Los cuatro. El pescador pasa por la orilla de adelante | Todos |
| Los ratos tranquilos ([767](campamentos/767-todo-el-dia-jugando.md)) | La pesca (35.6, 101.3), la escuela (17.3, 83.5), las cartas (−36.7, 75.4), el mural (21.4, 77.6) y la siesta (−38.4, 105.3) | Corre detrás del pescado; se mide; huele el paquete y estornuda; encuentra al gato y lo dice; se duerme sentado | Los tres y el más chico | El valle; la siesta, en todos |
| Almuerzo, 12:20 a 13:24 ([761](campamentos/761-el-almuerzo-de-los-cinco.md)) | De detrás de las casas, por delante de la mesa, a su banquito (−38.25, 104.9) | Les tira una pupusa a cada uno, se sienta y come. Cada siete minutos va por más. Con uniforme | Los tres en su banca y el más chico en el banquito de la derecha (−29.1, 105). El cartero (−41, 100.9) y la panadera (−27.75, 103.35), en lo suyo | Todos |
| Cocina, 17:45 a 18:45 (remendado, 17:00 a 17:45) | (−31, 103.6), subido en su cajón | Revuelve, sirve con el cucharón y devuelve el tazón en la patita. Al final se lleva la olla en brazos | El osezno (−34.3, 104.5), la osezna (−26.3, 104.9) y la abuela (−23.8, 103.2). El cartero, la maestra (−39.6, 104.2) y el músico, en lo suyo. Con el portal, la osezna (−36.9, 103.9), la abuela (−28.3, 100.9) y el cartero (−21.9, 100.4) | Cada uno con su cocina y su comida |
| Sube la cena, 18:47 a 19:20 ([764](campamentos/764-la-cumbre-para-cinco.md)) | De detrás de las casas a la bodega, la trampilla, la esquina de la manta y su cojín en el tablado | Reparte tres tazones de pie, baja, se quita el gorro, le da el suyo al más chico y come a su lado. Al final recoge y baja | Los tres en la manta; el más chico, a su lado en el tablado | Todos |
| La noche, 19:21 a 7:41 ([764](campamentos/764-la-cumbre-para-cinco.md)) | Su cojín en el tablado | Oye el cuento, duerme junto al más chico y se va en la mañana. Sin uniforme | Los cuatro | Todos |

- **La cocina solo sale si esa noche hay cena**; y no hay cena si llueve a esa hora ni en las Gemínidas. [734](campamentos/734-cuando-sale-puppy.md)
- **Sin uniforme en la plaza; con el de cada mapa, al cocinar y en la cena.** Lleva un solo gorro, también en Navidad.
- **Por mejorar**: que un día la abuela le enseñe una receta.

## El más chico (cada día) · [762](campamentos/762-el-tablado-del-mas-chico.md)
Vive en su tablado, delante de los otros tres, y copia al chiquitín 1.3 segundos después. Baja a almorzar con ellos y vuelve a subir. De 7:49 a 19:24, cada seis minutos sube las gradas a estar con los de arriba, o a buscarlos si andan abajo ([764](campamentos/764-la-cumbre-para-cinco.md)). Cena, oye el cuento y duerme con Puppy a su lado. Va con ellos a la pesca, a la escuela, a jugar y a la siesta, de último y dando carreritas ([766](campamentos/766-los-cinco-juntos.md)). Los demás ratos de abajo están por hacer.

## Lo que falta pasar al 3D
| Qué | Su guion de hoy |
|---|---|
| Las historias de varios días y el viajero | [53c](campamentos/53c-historias-de-varios-dias.md), [55](campamentos/55-encuentros-raros.md) |
| La tele en vivo (hoy pasa fotos del valle; `/ambiente` ya es 3D) | [21b](campamentos/21b-tele-de-la-sala.md) |
