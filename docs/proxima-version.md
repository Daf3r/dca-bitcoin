# Próxima versión

El 23 dic 2026 el dueño preguntó qué le faltaba a la app, dijo «eso será la nueva versión» y mandó lo que ya había a `main`. Después pidió una
lista de ideas con bocetos y aprobó **las 100**: primero de la 1 a la 62 y después el resto («todas las ideas aprobadas, adelante, comencemos»). Las
que se le ocurran a quien trabaje aquí se añaden al final de la lista y a la página de bocetos, para que las vaya viendo.

**Orden**: primero que los ositos caminen de un lugar a otro (la 1) y hagan cosas juntos (la 2), porque casi todo lo demás se apoya en eso. Con calma:
cada escena se termina, se mira por todos los lados y se prueba antes de empezar la siguiente.

**Los PR van por lotes** (pedido del dueño): varias ideas terminadas y pulidas en un solo PR, probado todo antes de subirlo, para que el CI corra lo menos posible.

**Cuidado con**:

- Todo sale del reloj, sin estado que guardar, y nadie tapa a nadie. Cada escena que cambie cambia también su ficha en [los guiones](valle-3d-guiones.md), en el mismo commit.
- Informar sin recomendar (los gráficos), ningún dato antes de entrar (98) y nada de quién abrió la app ni cuándo (22).
- La tele (19) se mide en la de verdad antes de empezar. El recorrido está en [pruebas-aparatos.md](pruebas-aparatos.md).

## Las primeras (1 a 62)

### El pueblo vive

- **1. Caminan de una escena a otra** (hecha en el [467](campamentos/467-de-una-escena-a-otra-a-pie.md)). Al cambiar la hora, cada quien deja lo que hacía, camina a su nuevo sitio y saluda a quien se encuentra. Es el cambio que más se nota y casi todo lo demás se apoya en él.
- **2. Juntos, no solo al lado** (hecha en el [470](campamentos/470-juntos.md)). La abuela tapa a la osezna con su paraguas. En la cena se pasan los platos. El 17 de junio, el osezno y el cartero dan una ronda. Son gestos entre dos, que hoy casi no hay.
- **3. El farolero sale a trabajar** (hecha en el [468](campamentos/468-detalles-vivos.md)). El osito que vive en la barra de abajo baja a la plaza cuando oscurece y prende los faroles uno por uno. Al terminar vuelve a su lugar en la barra.
- **4. El perro sigue al cartero** (hecha en el [468](campamentos/468-detalles-vivos.md)). Los animales también caminan: el perro va detrás del cartero, el gato se baja de la banca y la venada entra del bosque con su cría.
- **5. El pueblo despierta y se duerme** (hecha en el [468](campamentos/468-detalles-vivos.md)). La panadera prende el horno a las cuatro y sale humo. De noche las ventanas se apagan una por una, y la última es la de la maestra.
- **6. Una obra que dura un mes** (hecha en el [540](campamentos/540-la-obra-de-un-mes.md)). El pueblo construye algo entre todos, por ejemplo una biblioteca. Cada día hay un poco más: andamios, techo, pintura. El último día la inauguran y se queda para siempre.

### La montaña y tú

- **7. La cámara te acompaña** (hecha en el [510](campamentos/510-la-camara-te-acompana.md); desde el [521](campamentos/521-al-guardar-una-compra.md), en la orilla). Al guardar una compra, la cámara baja contigo al sendero y sube a tu paso. Los faroles del tramo nuevo se prenden uno a uno. Dura unos segundos y se puede saltar.
- **8. La noche en la parada** (hecha en el [512](campamentos/512-la-noche-en-la-parada.md); desde el [521](campamentos/521-al-guardar-una-compra.md), en la orilla). El día que llegas a una meta, esa noche acampas ahí. Los de la cumbre bajan a visitarte y la carpa queda encendida hasta que amanece.
- **9. La película, en 3D** (hecha en el [484](campamentos/484-la-pelicula-en-3d.md)). Tu historia desde la primera compra: el sendero se enciende, pasan los días y llegas hasta hoy. Ahora es un dibujo; así sería con el valle de verdad.

### El cielo y las estaciones

- **10. Verde en invierno, dorado en verano** (hecha en el [530](campamentos/530-verde-en-invierno-dorado-en-verano.md)). El zacate se seca de noviembre a abril y reverdece con las primeras lluvias de mayo, poco a poco, como allá. La milpa y los árboles en flor ya siguen ese calendario; falta el suelo.
- **11. Noche de Gemínidas** (hecha en el [532](campamentos/532-las-geminidas.md)). La escena dibujada ya las tiene y el 3D todavía no. Los tres bajan de la cumbre, se acuestan en el prado y cuentan estrellas fugaces.
- **12. Verano en la laguna** (hecha en el [534](campamentos/534-verano-en-la-laguna.md)). El Sábado de Gloria y la canícula de julio pasan al agua: flotadores, clavados desde el muelle, sandía y el pescador que se queja del ruido.
- **13. Luna llena** (hecha en el [531](campamentos/531-luna-llena.md)). Una noche al mes el lago se pone de plata, hay sombra de luna y el músico se queda tocando hasta tarde.

### Gráficos dentro del mismo valle

- **14. Sats por dólar viaja en teleférico** (hecha en el [464](campamentos/464-graficos-dentro-del-valle.md)). La línea es el cable y la cabina va en el precio de hoy. Si tocas otra fecha, la cabina baja o sube hasta ahí.
- **15. El tren trae los bloques** (hecha en el [464](campamentos/464-graficos-dentro-del-valle.md)). En «Pulso de la red», cada vagón es un bloque. Cuando se mina uno nuevo, el tren pita y se engancha un vagón más. Los que esperan están en el andén.
- **16. La más barata y la más cara** (hecha en el [464](campamentos/464-graficos-dentro-del-valle.md)). El precio más bajo del año, junto a la laguna; el más alto, en la cumbre.
- **17. Año por año es un bosque** (hecha en el [464](campamentos/464-graficos-dentro-del-valle.md)). Cada mes es un pino y su altura es lo que juntaste. Al pasar a otro año caminas por el bosque, y el mes en curso todavía está creciendo.

### Que se oiga, y que se vea en grande

- **18. Cada escena con su sonido** (hecha en el [465](campamentos/465-el-valle-suena.md)). Hecho con código, sin grabaciones. Empiezan apagados y cambiarían solos con lo que pasa en el valle.
- **19. El valle en 3D en la tele** (hecha en el [495](campamentos/495-el-modo-tv-en-3d.md)). La sala ya tiene su vista, con fotos del valle. En vivo se verían la plaza, el tren y las fiestas moviéndose. Primero hay que probar si tu tele lo aguanta.
- **20. El valle mientras no tocas nada** (hecha en el [465](campamentos/465-el-valle-suena.md)). Si dejas la app abierta en el monitor unos minutos, los menús y los números se van y queda el valle con la hora. Al mover el ratón, todo vuelve.
- **21. Un director de cámara** (hecha en el [465](campamentos/465-el-valle-suena.md)). El Modo ambiental recorre siempre los mismos lugares, en el mismo orden. Con esto escogería el plano según lo que esté pasando.

### La familia y los recuerdos

- **22. El osito de cada quien** (hecha en el [574](campamentos/574-el-osito-de-cada-quien.md)). Cada persona de la casa escoge su osito, su ropa y dónde vive en el pueblo. En su cumpleaños es quien sopla las velas. Está siempre en la plaza: no dice quién abrió la app ni cuándo.
- **23. Un clip para tus historias** (hecha en el [602](campamentos/602-un-clip-para-tus-historias.md)). Un botón que graba diez segundos del valle en vertical, a la hora que quieras. Solo sale el paisaje: ni saldo, ni nombres, ni metas.
- **24. La foto del día** (hecha en el [603](campamentos/603-la-foto-del-dia.md); sin tablón, en la sala de cuadros). El fotógrafo del pueblo toma una foto de la plaza cada día y la pega en el tablón. Al año tienes 365, y puedes pasar las hojas para ver cómo cambió el valle.
- **25. Postales que respiran** (hecha en el [604](campamentos/604-postales-que-respiran.md): el libro de Historia y la foto del día). Al pasar el ratón por una foto del álbum, se mueve un poco: el humo sube, el agua corre, alguien parpadea.

### Fiestas que faltan

- **26. Doce uvas y doce campanadas** (hecha en el [466](campamentos/466-las-doce-uvas-y-las-manos.md)). La del 31 de diciembre, y es la única con prisa. La mesa ya existe. Faltan las uvas, la campana que da las doce y que todos coman una con cada golpe.
- **27. El desfile con sus trajes** (hecha en el [581](campamentos/581-el-desfile-con-sus-trajes.md)). El 15 de septiembre con trajes típicos completos, cachiporristas y la antorcha pasando de mano en mano. Hoy desfilan con su ropa de siempre.
- **28. Los farolitos de septiembre** (hecha en el [580](campamentos/580-la-noche-de-los-farolitos.md)). La noche del 7, como en Ahuachapán: el pueblo entero con farolitos de papel en puertas, ventanas y suelo, con la luz de los postes apagada.
- **29. Noches de cuento** (hecha en el [584](campamentos/584-noches-de-cuento.md)). La maestra ya cuenta cuentos con velas. Que cada noche sea uno distinto y se pueda leer. Y que el Cipitío, con su sombrerote, se asome detrás de la ceiba.
- **30. Flores y palmas** (hecha en el [583](campamentos/583-flores-y-palmas.md)). En mayo, como en Panchimalco: palmas cargadas de flores de colores, en procesión desde la iglesia hasta el pie de la montaña.

### Por dentro

- **31. La calidad se ajusta sola** (hecha en el [506](campamentos/506-abrir-mas-rapido.md)). El valle mide cómo va tu aparato y sube o baja el detalle sin preguntarte: todo en la PC, lo justo en un teléfono viejo.
- **32. Primero la plaza** (hecha en el [506](campamentos/506-abrir-mas-rapido.md)). Al abrir se ve enseguida la plaza y lo demás llega después: el bosque, los animales y las fiestas de otros días.

### Pasa algo nuevo en el pueblo

- **33. Un paseo en globo** (hecha en el [562](campamentos/562-un-paseo-en-globo.md)). Algunas mañanas sale un globo desde el prado. Va despacio sobre el pueblo, pasa junto a la montaña y desde la canasta te saludan. En el monitor se vería cruzar la pantalla entera.
- **34. El tren trae visitas** (hecha en el [543](campamentos/543-el-tren-trae-visitas.md)). Hoy el tren solo pasa. Aquí se detiene y baja gente nueva con sus maletas: una maestra de otro pueblo, un abuelo que vende sombreros. Se quedan unos días, conocen a los vecinos y se van en el mismo tren.
- **35. El cine proyecta tu película** (hecha en el [585](campamentos/585-el-cine-proyecta-tu-pelicula.md)). La noche de cine ya existe, con sombras en la sábana. La idea es que ahí pasen tu historia: el sendero que se enciende desde la primera compra, con todo el pueblo mirando.
- **36. Concurso de piscuchas** (hecha en el [582](campamentos/582-el-concurso-de-piscuchas.md)). En octubre y noviembre, cuando sopla. Diez piscuchas en el aire, una que se enreda en la ceiba y un ganador distinto cada año.
- **37. Regateo en el mercado** (hecha en el [544](campamentos/544-regateo-en-el-mercado.md)). El mercado del sábado ya se pone. Falta que compren de verdad: uno pregunta, la otra lo piensa, cierran el trato con un apretón de manos y se llevan la canasta.
- **38. Barquitos de papel** (hecha en el [545](campamentos/545-barquitos-de-papel.md)). Después de la lluvia los oseznos sueltan barquitos en la quebrada. Bajan con la corriente hasta la laguna y el pescador los va devolviendo.
- **39. Un día en la playa** (hecha en el [554](campamentos/554-un-dia-en-la-playa.md)). Un lugar nuevo, detrás del puente: arena oscura, palmeras y olas. En Semana Santa y en agosto el pueblo se va para allá en tren y la plaza se queda tranquila.
- **40. La noche que se va la luz** (hecha en el [533](campamentos/533-la-noche-que-se-va-la-luz.md)). Una o dos veces al año se apagan los postes. Salen las candelas, se ven más estrellas que nunca y el farolero es el héroe de la noche.
- **41. Llega el circo** (hecha en el [542](campamentos/542-llega-el-circo.md)). Una semana al año levantan una carpa a rayas en el prado. El globero hace malabares, el músico toca y los oseznos ensayan su número.

### Para jugar y para mirar

- **42. ¿Dónde está el gato?** (hecha en el [600](campamentos/600-donde-esta-el-gato.md)). Cada día amanece en otro lado: en el tejado, en el kiosko, detrás de un puesto. Si lo encuentras, maúlla y queda en el cuaderno.
- **43. La maqueta que giras** (hecha en el [622](campamentos/622-la-maqueta.md)). El valle entero visto como una maqueta de mesa: lo giras con el ratón, te acercas y sigues viendo a todos moverse. Por detrás de la montaña todavía no hay nada, así que también habría que construir ese lado.
- **44. Viaja a cualquier día** (hecha en el [472](campamentos/472-viajar-por-el-ano.md)). El pueblo tiene fiestas todo el año, pero solo las ves si abres la app ese día. Con esto eliges una fecha y el valle te la enseña.
- **45. Modo foto** (hecha en el [476](campamentos/476-el-modo-foto.md)). Se congela el valle, mueves la cámara y la luz, eliges el formato y la guardas. Sirve para tu fondo de 1920 × 1080 o para mandarla a la familia, siempre sin cifras.
- **46. Pesca en la laguna** (hecha en el [606](campamentos/606-pesca-en-la-laguna.md)). Un juego de un minuto con el pescador. A veces sale una mojarra y a veces una bota. Cada pez nuevo queda en el cuaderno de avistamientos.
- **47. La rockola del pueblo** (hecha en el [601](campamentos/601-la-rockola-del-pueblo.md)). Una rockola en la plaza con música propia. Eliges una canción, el músico la toca y los que estén cerca bailan.
- **48. Stickers del pueblo** (hecha en el [605](campamentos/605-stickers-del-pueblo.md)). Los vecinos como stickers para mandarlos por mensaje, con sus frases y sin nada del libro. Los guardas desde la app y los usas en el chat de la familia.
- **49. El calendario 2027** (hecha en el [508](campamentos/508-el-calendario-para-imprimir.md)). Doce hojas para imprimir y pegar en la cocina, cada mes con su escena del pueblo y las fiestas marcadas.

### Tu historia, dentro del valle

- **50. Tu casa por dentro** (hecha en el [575](campamentos/575-tu-casa-por-dentro.md)). Tocas la puerta de la cabaña y entras. Cada meta deja algo en el estante, así que la sala se va llenando contigo. Por la ventana se ve la montaña a la hora que es.
- **51. La cápsula del tiempo** (hecha en el [573](campamentos/573-la-capsula-del-tiempo.md)). Las cartas selladas ya existen. Aquí las entierran en un cofre bajo la ceiba, cada quien con la suya. El día que toca abrirlas, el pueblo se junta con el farol y la desentierran.
- **52. Los oseznos crecen** (hecha en el [570](campamentos/570-los-oseznos-crecen.md)). Cada año crecen un poquito. En el marco de la puerta de la escuela quedan las rayitas con la fecha, como en las casas de verdad. En unos años los vas a ver grandes.
- **53. La pizarra del domingo** (hecha en el [572](campamentos/572-la-pizarra-del-domingo.md)). Los domingos por la tarde la maestra saca la pizarra y cuenta la semana del libro y la del pueblo, en tres renglones escritos con tiza.
- **54. El cartero trae los avisos** (hecha en el [514](campamentos/514-el-cartero-trae-los-avisos.md)). Los avisos dentro de la app llegan con él: camina hasta el frente, te enseña el sobre y lo abres. Si no lo abres, lo deja en el buzón.
- **55. Un compañero para la subida** (hecha en el [511](campamentos/511-un-companero-para-la-subida.md)). Eliges quién sube contigo: el perro, el gato en la mochila o un búho que solo sale de noche. Te sigue por el sendero y duerme en la carpa.
- **56. La montaña siguiente** (a medias: se ve desde la cumbre desde el [555](campamentos/555-la-montana-que-sigue.md), y el pueblo ya crece con cada etapa, del [630](campamentos/630-el-plano-del-pueblo.md) al [637](campamentos/637-quien-llego-y-quien-sigue.md); faltan la montaña y el valle nuevos). Cuando llegues a la cima, desde arriba se ve otra más grande al otro lado del lago. El tren te lleva y empieza un valle nuevo. El anterior se queda como está, para visitarlo.

### Detalles chiquitos

- **57. Huellas y vaho** (hecha en el [468](campamentos/468-detalles-vivos.md)). Tus huellas quedan un rato en el sendero después de anotar una compra. En las madrugadas de diciembre a todos les sale vaho al hablar.
- **58. El reloj de la torre da la hora** (hecha en el [468](campamentos/468-detalles-vivos.md)). La hora de verdad, en la torre de la iglesia, con una campanada suave a las seis, a las doce y otra vez a las seis.
- **59. El perro oye el tren** (hecha en el [468](campamentos/468-detalles-vivos.md)). Levanta una oreja antes de que pite y ladea la cabeza. El gato, en cambio, ni se inmuta.
- **60. Los tejados gotean** (hecha en el [468](campamentos/468-detalles-vivos.md)). Cuando para de llover sigue goteando un rato, sale un poco de vapor del suelo y los pájaros vuelven de uno en uno.
- **61. Te voltean a ver** (hecha en el [468](campamentos/468-detalles-vivos.md)). Si dejas el ratón quieto cerca de alguien, levanta la vista y te saluda con la cabeza. Luego sigue en lo suyo.
- **62. Cada quien con su maña** (hecha en el [468](campamentos/468-detalles-vivos.md)). La abuela busca la sombra a mediodía, el cartero se sacude los zapatos, la maestra se acomoda los lentes y el músico afina antes de tocar.

## La segunda tanda (63 a 100)

### La escena, con más rincones

- **63. Las pestañas son lugares** (hecha en el [563](campamentos/563-las-pestanas-son-lugares.md)). Al cambiar de pestaña, la cámara viaja a otro sitio del pueblo y ese sitio queda arriba. Así cada parte de la app tiene su propio lugar y no siempre la misma portada.
- **64. La isla del faro** (hecha en el [550](campamentos/550-la-isla-del-faro.md)). Una islita en el lago con su faro y la casa del farero. De noche la luz da vueltas despacio y pasa por el agua, el puente y la falda de la montaña.
- **65. La cueva detrás de la cascada** (hecha en el [552](campamentos/552-la-cueva-de-los-cristales.md)). La cascada esconde una entrada. Adentro hay cristales de colores, uno por cada campamento que alcanzaste, y el farolero te alumbra el camino.
- **66. Nieve en la cumbre** (hecha en el [468](campamentos/468-detalles-vivos.md)). De diciembre a enero nieva allá arriba, solo arriba. Los tres hacen un muñeco, le prestan un gorro y se tiran bolas de nieve.
- **67. Amanece con neblina** (hecha en el [468](campamentos/468-detalles-vivos.md)). Algunas mañanas de noviembre a enero el pueblo amanece entre neblina y asoman los tejados. Se va levantando sola mientras sube el sol.
- **68. Súbete al teleférico** (hecha en el [561](campamentos/561-subete-al-teleferico.md)). Tocas la cabina y haces el viaje completo por dentro, con alguien del pueblo al lado. Y a las 22:00, el último viaje: los oseznos se bajan y vuelven a pie al pueblo. Sirve también como paseo tranquilo cuando dejas la app abierta.
- **69. La fogata del viernes** (hecha en el [471](campamentos/471-la-fogata-del-viernes.md)). Los viernes por la noche encienden una fogata en el prado. El músico toca, los pequeños queman bombones y la abuela cuenta algo.
- **70. La vista desde arriba** (hecha en el [553](campamentos/553-la-vista-desde-la-cumbre.md)). Tocas la cumbre y te sientas con los tres a mirar lo que quedó abajo: el pueblo encendido, el cafetal y el lago.
- **71. A la altura del gato** (hecha en el [560](campamentos/560-a-la-altura-del-gato.md)). La cámara baja al suelo y sigue al gato por la plaza. Todo se ve enorme. Sería una vista más en «Recorrer el valle».
- **72. Un día en medio minuto** (hecha en el [472](campamentos/472-viajar-por-el-ano.md)). Un botón que pasa el día entero en treinta segundos: el sol cruza, las sombras giran, la gente va y viene, se encienden los faroles y salen las estrellas.
- **73. La tormenta se ve venir** (hecha en el [482](campamentos/482-la-tormenta-se-ve-venir.md)). Antes de llover, una cortina gris cruza el lago y se levanta viento. La gente recoge la ropa, tapa los puestos y corre a los portales. Hoy la lluvia empieza de golpe.
- **74. El huerto de la abuela** (hecha en el [541](campamentos/541-el-huerto-de-la-abuela.md)). Detrás de su casa siembra en mayo, y cada mes hay algo distinto: tomates, güisquiles, flor de izote. Cuando cosecha, reparte por la plaza.
- **75. El mural de la escuela** (hecha en el [571](campamentos/571-el-mural-de-la-escuela.md)). Los pequeños pintan una pared. Cada mes agregan un dibujo de lo que pasó en el pueblo y al final del año está llena.

### Gráficos que se tocan

- **76. Mide entre dos días** (hecha en el [474](campamentos/474-medir-entre-dos-dias.md)). Arrastras dos marcas sobre el gráfico y te dice qué pasó en ese tramo: cuánto cambió el precio, cuántas compras hubo y cuánto juntaste.
- **77. Mira cómo se forma tu promedio** (hecha en el [503](campamentos/503-como-va-lo-que-compre.md)). Las compras caen una por una y la línea del costo promedio sube o baja con cada una. Al principio salta mucho. Después de cincuenta, casi no se mueve.
- **78. Los farolitos del lago** (hecha en el [592](campamentos/592-los-farolitos-del-lago.md)). Cada compra es un farolito sobre el agua. Vuela más alto si hoy vale más que el día que la hiciste, y flota más bajo si vale menos. Todos tienen el mismo color.
- **79. El reloj del precio** (hecha en el [591](campamentos/591-el-reloj-del-precio.md)). Las últimas veinticuatro horas dadas la vuelta como un reloj. El color de fondo es el cielo de esa hora.
- **80. La luna del halving** (hecha en el [590](campamentos/590-la-luna-del-halving.md)). Una luna que tarda cuatro años en llenarse. El día del halving sale llena sobre el lago y empieza otra vez.
- **81. Todo de un vistazo en el monitor** (hecha en el [483](campamentos/483-todo-de-un-vistazo.md)). En una pantalla de 1920 hay espacio de sobra. Una vista para la PC con los cuatro gráficos juntos, sin deslizar, y el valle arriba como una franja. Al pasar por uno, los otros marcan el mismo día.
- **82. El faro late con cada bloque** (hecha en el [551](campamentos/551-el-faro-late-con-cada-bloque.md)). Cuando la red mina un bloque nuevo, el faro del lago da un destello más fuerte. Es una forma tranquila de ver que Bitcoin sigue andando, sin números.

### Un Resumen que se siente en las manos

- **83. La mesa del guía**. En el monitor, el Resumen puede ser la mesa de trabajo del guía. Cada objeto es una tarjeta de las de hoy y se abre al tocarlo. Las tarjetas de siempre siguen ahí para quien las prefiera.
  **No se hace**: la descartó el dueño el 24 dic 2026. Era para un Resumen de nueve tarjetas; desde el [502](campamentos/502-el-resumen-de-un-vistazo.md) son cuatro y a 1920 se ven casi sin deslizar. En la mesa,
  «¿cómo voy hoy?» costaría un toque por objeto, y lo que hoy se lee de un vistazo quedaría tapado. Lo de tocar objetos del valle ya está: los letreros de [la orilla](campamentos/522-el-menu-repartido.md),
  el buzón y el voceador. Y sería una segunda portada que mantener, detrás de un ajuste.
- **84. Cada wallet tiene su casa** (hecha en el [505](campamentos/505-que-anote-y-donde-esta.md)). «Dónde están tus sats» se vuelve dos casas: la tuya, con el cofre, y la tienda del exchange. Al anotar un traslado, el cartero lleva el saquito de una a otra.
- **85. El voceador del domingo** (hecha en el [480](campamentos/480-el-voceador.md)). El domingo el osezno sale a la plaza con el periódico en alto. Lo tocas y se abre el Diario.
- **86. Cada farol, una semana** (hecha en el [509](campamentos/509-cada-farol-una-semana.md)). El sendero ya tiene faroles. Aquí cada uno es una semana tuya: al pasar por encima se aviva y te dice qué compraste. Una semana sin compra tiene su farol igual, solo que apagado.

### La historia, para volver a verla

- **87. El libro que se abre** (hecha en el [485](campamentos/485-el-libro-que-se-abre.md)). Tu historia como un libro de esos que se levantan al abrirlos. Cada capítulo es un día importante: la primera compra, el millón, la mejor racha. Pasas la página y se arma otra escena.
- **88. La medalla se va tallando** (hecha en el [487](campamentos/487-la-vitrina.md)). La próxima medalla no sale de golpe. Está en el taller y se ve cuánto le falta: primero es madera con el dibujo a lápiz y se termina con tu compra número cien.
- **89. El mismo lugar, el primer día y hoy** (hecha en el [486](campamentos/486-el-mismo-lugar.md)). La misma cámara, con todo como estaba tu primer día y como está hoy. Vale para cualquier fecha de tu historia.
- **90. Cada parada con su letrero** (hecha en el [489](campamentos/489-los-letreros-del-camino.md)). En cada meta que pasaste queda un letrero de madera con la cifra y el día. Al recorrer el sendero te los vas encontrando.
- **91. La foto de fin de año** (hecha en el [469](campamentos/469-la-foto-de-fin-de-ano.md)). El 31 el fotógrafo junta a todos y saca una foto. Se cuelga en la pared, al lado de la del año anterior, y la siguiente ya tiene su marco esperando.

### Movimientos y anotar

- **92. La bodega** (hecha en el [492](campamentos/492-la-bodega.md)). Cada compra es un saquito y su tamaño es lo que juntaste. Hay una repisa por mes. La lista de siempre sigue abajo, y al tocar un saquito se abre su comprobante.
- **93. Llévame a ese día** (hecha en el [479](campamentos/479-llevame-a-ese-dia.md)). Cada compra pasó en un punto del sendero. Un botón en el comprobante te lleva a ese punto, con la hora y el tiempo que hacía.
- **94. El recibo sale de la caja** (hecha en el [513](campamentos/513-el-recibo-sale-de-la-caja.md)). Al guardar, la panadera marca la venta y el comprobante sale de la máquina. Dura un segundo y se puede saltar.
- **95. Anota escribiendo una línea** (hecha en el [477](campamentos/477-anotar-en-una-linea.md)). En la PC, un renglón que entiende «25 ayer» o «40 el 12 a 81000» y enseña cómo lo entendió antes de guardar.
- **96. La franja del año** (hecha en el [475](campamentos/475-la-franja-del-ano.md)). Encima de la lista, una franja con los doce meses. Tocas uno y la lista salta ahí. Con varios años, se desliza.
- **97. El baúl de lo anulado** (hecha en el [481](campamentos/481-el-baul-de-lo-anulado.md)). Lo que anulas no desaparece: va a un baúl aparte, con la fecha y el motivo si lo escribiste. Hoy está, pero cuesta encontrarlo.

### Toda la app

- **98. El portón se abre** (hecha en el [507](campamentos/507-el-porton-se-abre.md)). La pantalla de entrada pasa a ser el portón del valle. El farolero te espera ahí. Pones tu clave, se abren las hojas y entras caminando. No enseña ningún dato antes de entrar.
- **99. El valle en una ventanita** (hecha en el [478](campamentos/478-la-ventanita.md)). Mientras trabajas en la PC, el valle se queda en una ventana pequeña en la esquina, encima de lo demás, con el precio. Chrome y Edge ya lo permiten.
- **100. Los menús cambian con la estación** (hecha en el [535](campamentos/535-los-menus-cambian-con-la-estacion.md)). Un detalle pequeño en el borde de las tarjetas según la época: hojas en noviembre, luces en diciembre, gotas en invierno, papel picado en las fiestas de agosto.
