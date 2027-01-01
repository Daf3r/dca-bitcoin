import { $, S, api } from './estado.js';
import { ofrecerAvisos } from './cuenta.js';
import { osito } from './ositos.js';
import { alCambiarVoces, callar, leer, leyendo, vozEspanol } from './escuchar.js';

// «Qué hay de nuevo» (idea 158): tras una actualización, una tarjeta breve (una sola vez por persona) cuenta qué cambió. No es una ayuda:
// es un aviso corto. **Para cada versión con cambios que se vean, añade una entrada ARRIBA** con un `id` nuevo (se compara como texto
// y solo vale `[0-9a-z.-]`, hasta 40 caracteres) y 3 a 6 frases cortas, sin tecnicismos (con el teléfono
// acostado caben cuatro de dos renglones: `dieciocho_ruta`). La tarjeta enseña solo la primera
// (`CAMBIOS[0]`): si salen varias casi a la vez, la nueva las resume (quien no abrió la app esos días solo vería la última). Lo guardado
// por persona es el `id` de la última que vio (`usuarios.cambios_visto`); una cuenta nueva no ve nada «que haya cambiado» y se marca sin
// avisar. Si la novedad es alguien, `oso` pone su retrato (ositos.js) en vez de los tres que saludan. Aquí quedan solo las últimas entradas (el archivo se sirve entero); las anteriores están en el historial de git.
export const CAMBIOS = [
  {
    id: '2027-01-b-puppy-en-la-plaza',
    items: [
      'Los hermanos y Puppy ahora pasan el día en la plaza, entre los vecinos.',
      'Echan barquitos a la fuente, saltan la rayuela y bailan una serenata.',
      'Bañan a Puppy, y por la tarde le enseñan a dar la pata.',
      'Salen en el valle, en la montaña tortuga y en las islas del cielo.',
    ],
  },
  {
    id: '2027-01-a-noches-de-la-tele',
    items: [
      'La tele sube en la cabina del teleférico y ve pasar los pinos con quien viaja.',
      'Por la mañana se sienta con quien pesca en el lago. A ver qué saca.',
      'De noche mira detrás de las ventanas, y la luna en el agua.',
      'Cerca de las once, el pueblo apaga sus luces una por una.',
    ],
  },
  {
    id: '2026-12-x-islas-del-cielo',
    items: [
      'Dos mapas nuevos: las islas del cielo y la montaña tortuga. Están en «Tu cuenta», Apariencia.',
      'En las islas, la montaña es un barco que flota, con diez marineros a bordo.',
      'Abajo, el pueblo es un puerto, y el lago tiene ocho paradas nuevas.',
      'A los Reyes ya les quedan bien las coronas, y en el circo las manos agarran bien.',
    ],
  },
  {
    id: '2026-12-wz-yy-cada-quien-su-turno',
    items: [
      'Los vecinos ya no se topan al pasar de una escena a la siguiente.',
      'Al saludar, los osos enseñan la palma entera, con su almohadilla.',
      'En la computadora, bajar por la página le cuesta menos trabajo.',
    ],
  },
  {
    id: '2026-12-wz-y-llegan-los-reyes',
    items: [
      'A los tres Reyes ya les quedan bien las coronas, y el perro ya no los tapa.',
      'En el circo las manos ya agarran bien: la cuerda, el mazo y las pelotas.',
      'Los hermanos y Puppy también bajan a jugar en Navidad y fin de año.',
      'Hay un mapa nuevo, la montaña tortuga: está en «Tu cuenta», Apariencia.',
    ],
  },
  {
    id: '2026-12-wz-un-valle-mas-ligero',
    items: [
      'El agua del lago acompaña a la cámara cuando viaja, sin saltar al llegar.',
      'El valle le pide menos trabajo a tu computadora, y se ve igual.',
      'Los hermanos y Puppy también bajan a jugar en Navidad y fin de año.',
      'Hay un mapa nuevo, la montaña tortuga: está en «Tu cuenta», Apariencia.',
    ],
  },
  {
    id: '2026-12-wz-navidad-de-los-hermanos',
    items: [
      'En Navidad y fin de año, los hermanos y Puppy ya no se quedan en la cumbre: bajan a jugar.',
      'Mientras el pueblo barre, estrena o se toma la foto, ellos corren en el prado y van al muelle.',
      'Al mediodía de esos días tienen dos juegos más.',
    ],
  },
  {
    id: '2026-12-wz-montana-tortuga',
    items: [
      'Un mapa nuevo: la montaña tortuga. Se escoge en «Tu cuenta», en Apariencia.',
      'Se llama Marea. Fluffy, su cría, anda por la playa: tócala y te responde.',
      'De noche, otras tortugas salen a la arena a poner sus huevos.',
      'El cuaderno de campo dice a qué hora anda cada animal y te lleva a verlo.',
    ],
  },
  {
    id: '2026-12-wz-la-tele-en-vivo',
    items: [
      'La tele se acerca a quien anda en algo: los hermanos jugando, Puppy en su cocina o el cartero.',
      'Cada tanto el saldo vuelve atrás, y el valle es el de aquel día. En «Tu cuenta» está la historia completa.',
      'El pueblo amanece casa por casa, y se ven de cerca las canciones, las fogatas y el gato.',
      'Mientras la cámara pasea no hay nada encima. Al volver salen el saldo y el letrero.',
    ],
  },
  {
    id: '2026-12-wy-los-tres-mapas-de-cerca',
    items: [
      'Los tres mapas ganan detalle, y cada uno tiene su propio tren.',
      'El sol sale y se pone con la hora; de noche alumbran la luna y los faroles.',
      'Al bajar por las tarjetas, el osito de la barra ya no tapa lo que lees.',
      'Al retirar, te avisa si falta saldo para la comisión.',
    ],
  },
  {
    id: '2026-12-wx-el-mirador-del-reino',
    items: [
      'En el Reino flota una tarima junto al castillo: Asta, Yami, Julius, Yuno y Noelle dan once funciones cada día.',
      'Míralas de cerca en Cumbre, con «Ver el mirador». A ratos bajan al prado, con los hermanos.',
      'Cada mapa estrena su paisaje al otro lado del lago y su propio jardín al frente.',
      'En la tele, las flores se apartan cuando sale el letrero.',
    ],
  },
  {
    id: '2026-12-ww-cuentas-mas-claras',
    items: [
      'Al anotar con una frase, si algo no se entiende, el libro lo dice y espera a que lo corrijas.',
      'Toca el precio y convierte: 1,50 y 1.50 valen igual. Si lo escrito no es un número, te avisa.',
      'El Diario de la semana también cuenta lo que salió del libro.',
      'En un equipo compartido, la sesión se cierra tras una hora sin usarlo.',
    ],
  },
  {
    id: '2026-12-wv-todo-el-dia-jugando',
    items: [
      'Los cinco ya pasan el día jugando en el prado: carreras, escondidas, el avioncito, el barrilete y más.',
      'Cada mapa tiene su propio juego, y ninguno se repite el mismo día.',
      'En la pesca, Puppy corre detrás del pescado. En la escuela también se mide.',
      'Puppy está con ellos todo el día, y en la siesta se duerme junto a los chicos.',
    ],
  },
  {
    id: '2026-12-wu-los-cinco-juntos',
    items: [
      'Los cinco van juntos de un lugar a otro. Puppy va y viene, y el más chico corre para alcanzarlos.',
      'Muchos días juegan en el prado, a la lleva y a la pelota.',
      'En la cumbre, los mayores también se levantan a ver el pueblo.',
      'El más chico y Puppy ya duermen con su cobijita.',
    ],
  },
  {
    id: '2026-12-wt-los-cinco-en-la-cumbre',
    items: [
      'Puppy pasa la noche en la cumbre: cena, oye el cuento y duerme junto al hermano más chico.',
      'El más chico sube a saludar a los otros tres y mira a lo lejos. Después vuelve a su lugar.',
      'A las 12:20 almuerzan los cinco en la plaza, y Puppy les sirve.',
      'Es así en los tres mapas.',
    ],
  },
  {
    id: '2026-12-ws-el-mas-chico',
    items: [
      'Llegó otro hermano a la cumbre: el más chico. Copia todo lo que hacen los otros tres.',
      'A las 12:20, Puppy les sirve el almuerzo en la plaza y come con ellos.',
      'Dos estrenan ropa: un overol con tirantes y un camisón celeste.',
      'Está en los tres mapas.',
    ],
  },
  {
    id: '2026-12-wr-los-vecinos-del-reino',
    items: [
      'El reino tiene diez vecinos propios: la reina, el heraldo, el juglar, la halconera, la escudera con su caracol y cinco más.',
      'Cada quien tiene su oficio y su hora. Si esperas, los ves llegar y ponerse a lo suyo.',
      'Al llegar a una meta, la fiesta del reino la hacen ellos.',
      'Se ven con el mapa del reino. Tócalos y te dicen quiénes son.',
    ],
  },
  {
    id: '2026-12-wq-el-puppy-chef',
    oso: 'puppy',
    items: [
      'Llegó Puppy, el cachorrito de peluche de la familia. Corre con los oseznos alrededor de la fuente.',
      'Por la tarde se pone el gorro y cocina en la plaza. Los oseznos y la abuela llegan por su tazón.',
      'A diez para las siete les sube la cena a los tres hermanos y se queda a comer con ellos.',
      'En cada mapa tiene su uniforme, su cocina y su comida. Tócalo y te dice su nombre.',
    ],
  },
  {
    id: '2026-12-wp-el-mundo-remendado',
    items: [
      'Hay un mapa nuevo: el mundo remendado, cosido con un hilo de luz.',
      'Se escoge en «Tu cuenta», Apariencia, «Mapa». Cada aparato recuerda el suyo.',
      'Tiene sus vecinos, sus fiestas y otro camino a la cima.',
      'Las cuentas y las compras son las mismas en los tres.',
    ],
  },
  {
    id: '2026-12-wo-la-portada-despejada',
    items: [
      'La portada está más despejada: arriba quedan solo tu saldo y lo que vale.',
      'En el prado hay un letrero con la próxima parada; en la computadora, también con el precio. Se tocan.',
      'Al tocar el precio se ve cuánto cambió desde ayer. El total de compras está en Movimientos.',
      'Los números de las banderas salen al pasar por encima o al tocar una.',
    ],
  },
  {
    id: '2026-12-wn-ropa-para-cada-mapa',
    items: [
      'El osito que sube estrena ropa en cada mapa: montañista en el valle y aprendiz de mago en el reino.',
      'Cada parada le deja un recuerdo en la mochila. Los seis de una región se vuelven una cuenta de su color.',
      'En la orilla, tócalo y enseña lo que lleva. De noche alumbra su camino, y si llueve se pone un capote.',
      'Los tres hermanos ya no aparecen de golpe a su lado después de una compra.',
    ],
  },
  {
    id: '2026-12-wm2-la-tele-mas-lejos',
    items: [
      'La tele mira de más lejos: caben la montaña con su bandera, un poco de cielo encima y el pueblo entero.',
      'En el paseo se ve la plaza completa, y el cartel que cuenta qué pasa va abajo, sin taparle la cara a nadie.',
      'Ya no aparece un letrero flotando en el cielo al atardecer y de noche.',
      'Al entrar en la tele y al salir, la cámara va de un sitio al otro sin brincar.',
    ],
  },
  {
    id: '2026-12-wm-la-tele-despejada',
    items: [
      'La tele está más despejada: en el cielo queda solo el saldo; lo demás, en un letrero del prado.',
      'Al entrar una compra, la cámara vuela hasta «Tú», que saluda, y sale la cifra en grande.',
      'Si con ella se llega a una meta, la cámara alza la mirada y se lee en el cielo.',
      'Una vez por hora, el cartero cuelga un sobre en el letrero con la última compra.',
    ],
  },
  {
    id: '2026-12-wl-los-tres-hermanos',
    items: [
      'Los tres osos de la cumbre ya no se quedan siempre arriba: bajan por su atajo y andan por el valle.',
      'Pescan, reparten cartas, almuerzan en la plaza y buscan al gato. De noche vuelven a dormir a su nieve.',
      'Por la mañana salen al camino a saludar al osito que sube.',
      'En «Recorrer el valle», toca «Cumbre» dos veces y la cámara va a donde estén.',
    ],
  },
  {
    id: '2026-12-wj-cada-quien-escoge-su-mapa',
    items: [
      'Ya puedes escoger el mapa que se ve en este aparato: está en «Tu cuenta», en Apariencia.',
      'Hay uno nuevo, el reino de la montaña, con sus murallas, sus torres y su camino de piedra.',
      'Con él cambian el pueblo, la orilla y todas las fotos. El valle de siempre sigue ahí.',
      'Al volver de la película o de la tele, el río ya no llega cortado a la laguna.',
    ],
  },
  {
    id: '2026-12-wi-zz-todos-se-ven-en-diciembre',
    items: [
      'Al anotar una compra, el osito sube girando con el camino. Antes se volteaba de golpe.',
      'En el paseo del gato, el vecino que queda muy cerca se hace a un lado.',
      'En diciembre, el portal ya no le tapa la cara a nadie en la plaza.',
      'En la posada, la maestra canta delante con la estrella.',
    ],
  },
  {
    id: '2026-12-wi-z-el-paraguas-a-un-lado',
    items: [
      'En la plaza y en las fiestas, los vecinos se repartieron mejor y casi nadie tapa a nadie.',
      'Cuando llueve, cada quien lleva el paraguas a un lado y se le ve la cara.',
      'De noche, la luz del faro ya no alumbra lo que queda detrás de la montaña.',
      'Al llegar a una meta, la ronda gira a un lado, se para y vuelve.',
    ],
  },
  {
    id: '2026-12-wi-todos-se-ven-en-la-plaza',
    items: [
      'En la plaza y en las fiestas, los vecinos se repartieron mejor y casi nadie tapa a nadie.',
      'Al llegar a una meta, la ronda gira a un lado, se para y vuelve.',
      'Con la lluvia, las gotas caen del borde de cada tejado y de cada toldo.',
      'La rana del vado ya está encima de su piedra.',
    ],
  },
  {
    id: '2026-12-wh-todo-se-mueve-mejor',
    items: [
      'Cada ventana sale de donde tocas y vuelve ahí, sin hacerte esperar.',
      'De una pestaña a otra, y de la entrada a la app, ya no hay saltos.',
      'Al guardar una compra se sabe enseguida: el recibo sale antes.',
      'Los osos miran antes de girar, pisan firme y no se enciman.',
    ],
  },
  {
    id: '2026-12-wg-el-pueblo-crece',
    items: [
      'El pueblo crece: con cada etapa llega un vecino a su casa, o una obra nueva.',
      'Lo que ya se alcanzó llega poco a poco: un vecino por semana.',
      'Cada seis paradas se estrena una obra, y un árbol crece con los años del libro.',
      'En la plaza, toca «Ir a la calle nueva» y mira quién llegó y quién sigue.',
    ],
  },
  {
    id: '2026-12-wf-paseos-por-el-valle',
    items: [
      'Cada pestaña tiene su lugar arriba: la laguna, la plaza o el viaducto.',
      'Súbete al teleférico: toca una cabina. A las diez, los osos van a casa.',
      'Algunas mañanas sale un globo del prado. Tócalo y das la vuelta en él.',
      'En «Recorrer el valle», Plaza, puedes seguir al gato a su altura.',
    ],
  },
  {
    id: '2026-12-we-la-maqueta',
    items: [
      'El valle entero, sobre una mesa: en «Recorrer el valle», toca Maqueta.',
      'Gírala con el dedo o el ratón y acércate: todos siguen en lo suyo.',
      'La montaña ya tiene espalda, con su bosque, y cada casa, su patio.',
      'En el Modo ambiental, la maqueta gira sola, despacio.',
    ],
  },
  {
    id: '2026-12-wc-lugares-nuevos',
    items: [
      'En el lago hay una isla con su faro: un destello con cada bloque de Bitcoin.',
      'Detrás de la cascada hay una cueva, con un cristal por campamento alcanzado.',
      'Toca la cumbre y siéntate con los tres. Enfrente asoma la montaña que sigue.',
      'Detrás del puente hay una playa. En Semana Santa y en agosto se va en tren.',
    ],
  },
  {
    id: '2026-12-wc-los-farolitos-del-lago',
    items: [
      'En Gráficos, cada compra es un farolito en el lago: más alto si hoy vale más. Toca uno y míralo.',
      'El reloj del precio da la vuelta a las últimas 24 horas. Pasa el dedo y lee cada hora.',
      'La luna del halving se llena poco a poco y tarda unos cuatro años.',
    ],
  },
  {
    id: '2026-12-wc-la-orilla',
    items: [
      'Las paradas están al otro lado del lago. Toca el letrero del prado y pasea por ellas con las flechas.',
      'Al anotar, la cámara cruza a la orilla y ves cuánto caminas hacia la que sigue. Se puede saltar.',
      'Cada letrero dice lo que falta. Si lo tocas, enseña el otro lado: los dólares y el tiempo.',
      'Toca a «Tú» en la orilla para abrir «Equipo». «Simular aportes» está en Gráficos y las postales, en Historia.',
    ],
  },
  {
    id: '2026-12-wb-jugar-y-compartir',
    items: [
      'En «Recorrer el valle» puedes pescar en la laguna y poner una canción en la rockola.',
      'El gato amanece cada día en otro sitio. Si lo encuentras, queda en el cuaderno de campo.',
      'Los animales ya no se quedan en su sitio: cruzan el valle, pasean y se vuelven al monte.',
      'En Historia hay stickers y la foto de cada día. En el Modo ambiental, un clip de diez segundos.',
    ],
  },
  {
    id: '2026-12-wa-las-fiestas-que-faltaban',
    items: [
      'En septiembre hay noche de farolitos, como en Ahuachapán, y desfile con trajes típicos.',
      'En octubre y noviembre, concurso de piscuchas. En mayo, las palmas de Panchimalco.',
      'Los martes hay cuento en la plaza, cada vez uno distinto, y se puede leer.',
      'El cine cuenta el libro: el sendero se enciende desde la primera compra.',
    ],
  },
  {
    id: '2026-12-vza-tu-casa-y-la-familia',
    items: [
      'Toca la puerta de la cabaña y entra: cada meta deja un recuerdo en el estante.',
      'En «Tu cuenta» escoges tu osito, su ropa y su casa. En tu cumpleaños sopla las velas.',
      'Cada quien puede sellar una carta. El día que toca, la desentierran bajo la ceiba.',
      'Los oseznos crecen y pintan el mural de la escuela. Los domingos hay pizarra.',
    ],
  },
  {
    id: '2026-12-vz-pasa-algo-en-el-pueblo',
    items: [
      'En el pueblo pasan cosas nuevas: una obra que dura un mes, el huerto de la abuela y el circo.',
      'Algunos jueves el tren trae visitas: se bajan en la estación, saludan y venden sombreros.',
      'El sábado, en el mercado, se regatea. Y al escampar, los oseznos sueltan barquitos de papel.',
      'Todo lo que se mueve en el valle va más parejo.',
    ],
  },
  {
    id: '2026-12-vz-el-cielo-y-las-estaciones',
    items: [
      'El suelo del valle cambia poco a poco: verde en invierno y dorado en verano.',
      'La noche de luna llena, el lago se pone de plata. Y dos noches de diciembre llueven estrellas fugaces.',
      'Una o dos noches al año se va la luz: salen las candelas y el farolero lo arregla.',
      'El Sábado de Gloria y las tardes de la canícula, a la laguna. Las tarjetas se adornan según la época.',
    ],
  },
  {
    id: '2026-12-vy-anotar-y-subir',
    items: [
      'Al anotar, sale el recibo y la cámara sube por el sendero. Cada farol del camino es una semana.',
      'En Gráficos, «Resultado» es un lago: la barca flota a la altura de lo que vale hoy el saldo.',
      'En el mapa de metas, «Equipo», eliges quién sube contigo: un perro, un gato o un búho.',
      'El día que se llega a una meta, esa noche se acampa ahí. Y los avisos los trae el cartero.',
    ],
  },
  {
    id: '2026-12-vx-el-porton',
    items: [
      'La entrada es el portón del valle: al poner tu contraseña, las hojas se abren y entras caminando.',
      'El valle llega antes, y su calidad se ajusta sola a cada aparato.',
      'En el almanaque está el calendario 2027 para imprimir: doce hojas con sus fiestas y las lunas llenas.',
    ],
  },
  {
    id: '2026-12-vw-pestanas-en-orden',
    items: [
      'Las cuatro pestañas tienen un orden nuevo: arriba lo principal, menos tarjetas y nada repetido.',
      'En Gráficos ves cómo se formó tu promedio, compra por compra.',
      'Historia es un solo libro, año por año, con la vitrina y la sala de cuadros detrás.',
      'En Movimientos, tus sats están en dos casitas, y el cartero lleva cada traslado de una a otra.',
    ],
  },
  {
    id: '2026-12-vuelta-en-3d',
    items: [
      'Toda la app es ahora el valle en 3D: tarjetas, ventanas, metas, sellos y la Galería.',
      'El 3D ya viene encendido si el aparato puede. Se apaga en Tu cuenta, en Apariencia.',
      'En el modo TV la cámara pasea sola por el valle, de la plaza a la cumbre.',
      'Movimientos tiene su bodega: una repisa por mes y un saquito por compra.',
    ],
  },
  {
    id: '2026-12-vitrina-y-libro',
    items: [
      'Tus medallas están en una vitrina, tus años son una sierra y tus recuerdos, un libro que se abre.',
      'Con el valle en 3D, la película del ascenso recorre el valle y cada etapa tiene su letrero.',
      'En la computadora anotas escribiendo una línea y dejas el valle en una ventanita.',
      'El domingo pasa el periódico y la tormenta se ve venir. En la computadora corre más ligero.',
    ],
  },
  {
    id: '2026-12-viajar-por-el-ano',
    items: [
      'En el Modo ambiental viajas a cualquier día del año, o ves un día entero en medio minuto.',
      'En Gráficos mides lo que pasó entre dos días. En Movimientos tocas un mes y la lista va ahí.',
      'Con el valle en 3D hay un modo foto: mueves la cámara y la luz, y guardas tu fondo de pantalla.',
      'Los viernes hay fogata en el prado, y el 31 de diciembre el pueblo se junta para la foto del año.',
    ],
  },
  {
    id: '2026-12-valle-vivo',
    items: [
      'En el valle en 3D los vecinos caminan de una escena a otra. En el teléfono gasta menos.',
      'Al oscurecer, el farolero prende los faroles uno por uno. El 31, el pueblo come doce uvas.',
      'Cada lugar del valle tiene su sonido, y en Gráficos hay un teleférico y un tren.',
      'En una pantalla grande, tras cuatro minutos queda solo el paisaje. Se apaga en «Tu cuenta».',
    ],
  },
  {
    id: '2026-12-valle-en-3d',
    items: [
      'El valle ya se puede ver en 3D. Enciéndelo en «Tu cuenta», en Apariencia.',
      'Toca el pueblo para recorrerlo entero, también a pantalla completa.',
      'Los vecinos cambian de oficio con la hora y tienen fiestas todo el año.',
      'En Historia hay fondos de pantalla nuevos, y en el Anuario, tres postales de familia.',
    ],
  },
  {
    id: '2026-12-relieve-del-valle',
    items: [
      'La montaña tiene volumen: el sol y la luna iluminan cada cara de la roca, y el lago los refleja.',
      'En la computadora, el paisaje gana profundidad cuando mueves el ratón.',
      'Los osos giran la cabeza, platican entre ellos y te siguen con la mirada.',
      'La plaza es de losas y, de noche, los faroles la iluminan.',
    ],
  },
  {
    id: '2026-12-osos-del-valle',
    items: [
      'Los osos del pueblo y de la montaña tienen dibujo nuevo: cada uno con su cara y su ropa.',
      'Ahora mueven brazos y piernas: saludan, conversan, barren y se pasan la cesta.',
      'En la cumbre se turnan para saludar, mirar por el catalejo y sacar el farol.',
      'En Navidad, algunos llevan gorro.',
      'Con menos efectos, todo sigue como siempre.',
    ],
  },
  {
    id: '2026-12-noches-de-fiesta',
    items: [
      'La Nochebuena y el fin de año se ven con toda su luz, también a medianoche.',
      'El Resumen, las novedades y el comprobante hablan de la misma parada.',
      'El cambio de valor del mes ya no va en verde ni en rojo, salvo que elijas esos colores en «Tu cuenta».',
      'En el monitor, el saludo del día ya no tapa los botones.',
    ],
  },
  {
    id: '2026-12-luz-del-valle',
    items: [
      'En Resumen, la luna marca las semanas en pausa.',
      'Los gráficos muestran el tiempo entre compras.',
      'En Historia, compara dos años en el bosque.',
      'Desde Movimientos, vuelve al mes que elegiste.',
    ],
  },
  {
    id: '2026-12-libro-y-valle',
    items: [
      'El saldo y su unidad aparecen a la vez.',
      'El historial conserva fracciones de centavo.',
      'En TV, elige el tiempo de cada lámina.',
      'En Visitas, P pausa el paisaje.',
      'Al salir de Visitas, las cifras quedan ocultas.',
    ],
  },
  {
    id: '2026-12-precision',
    items: [
      'Anotar avisa si una cifra o el TXID no cuadran.',
      'El historial distingue fracciones de centavo.',
      'En el álbum de TV puedes ajustar el tiempo.',
      'En Visitas, P pausa el paisaje.',
      'Al salir de Visitas, las cifras quedan ocultas.',
    ],
  },
  {
    id: '2026-12-visitas',
    items: [
      'En Visitas, pulsa P para pausar el paisaje.',
      'Busca golondrinas de día y luciérnagas de noche.',
      'Al salir, las cifras siguen ocultas.',
      'Gráficos muestra cuándo llegó el precio de BTC.',
      'Al anotar, verás qué campos recuperaste.',
    ],
  },
  {
    id: '2026-12-pulso',
    items: [
      'Gráficos indica cuándo llegó el precio de BTC.',
      'El tren cuenta los bloques de los últimos 60 minutos.',
      'En TV, el reloj deja libre la orilla.',
      'Un osezno saluda en el lago por Navidad.',
      'Visitas vuelve con las cifras ocultas.',
      'Al anotar, verás qué campos recuperaste.',
    ],
  },
  {
    id: '2026-12-ensenada',
    items: [
      'En Navidad, un osezno saluda desde el lago.',
      'La cima y la próxima parada indican los sats.',
      'El tren conserva el recorrido al girar la pantalla.',
      'Visitas vuelve con las cifras ocultas.',
      'El álbum de TV te deja elegir el ritmo.',
      'Al anotar, verás qué campos recuperaste.',
    ],
  },
  {
    id: '2026-12-viaducto',
    items: [
      'El tren sigue su camino al girar la pantalla.',
      'Visitas vuelve al libro con las cifras ocultas.',
      'El álbum de TV te deja elegir el ritmo.',
      'Al anotar, verás qué campos recuperaste.',
    ],
  },
  {
    id: '2026-12-sala',
    items: [
      'Visitas muestra el valle y al salir deja los importes ocultos.',
      'En TV, elige cuánto dura cada página del álbum.',
      'P pausa o continúa. V vuelve al valle.',
      'La hoja revisa tus cifras y señala qué recuperó del borrador.',
    ],
  },
  {
    id: '2026-12-anotar',
    items: [
      'La hoja revisa los importes, la fecha y el TXID.',
      'Al vender, verás si faltan sats en la wallet.',
      'Cada borrador muestra qué campos recuperaste.',
      'El comprobante muestra fracciones de centavo.',
    ],
  },
  {
    id: '2026-12-postales',
    items: [
      'Línea abre las postales del valle.',
      'Río recorre los meses y Cámara compara el saldo de dos días.',
      'Constelación une las compras de cada mes. Manta marca rachas y pausas.',
      'En Gráficos, compara dos meses con el mismo presupuesto.',
    ],
  },
  {
    id: '2026-12-pueblo',
    items: [
      'Los osos ya animan la plaza.',
      'Elige las tarjetas de Resumen.',
      'El cierre separa aportes y cambios de precio.',
      'Compara dos periodos y lee el Anuario de corrido.',
      'En la tele, recorre un año del valle en un minuto.',
      'Comparte el atardecer por QR sin mostrar el libro.',
    ],
  },
  {
    id: '2026-12-calendario',
    items: [
      'En Gráficos, toca una fecha de la red para abrir su postal.',
      'Abre la era actual para ver la historia de la emisión.',
      'Toca un vagón para consultar su carga y su comisión.',
      'La plaza celebra el bloque un millón con un globo y el halving con ocho faroles.',
      'El retiro y su comisión se guardan juntos.',
      'Si se corta la conexión, comprueba el envío desde el borrador.',
    ],
  },
  {
    id: '2026-12-vuelta',
    items: [
      'Si pierdes la conexión, comprueba el envío en el borrador.',
      'El retiro y su comisión se guardan juntos.',
      'Vuelve al saldo desde Costo, Racha o Compras.',
      'En Gráficos, toca el puente para ver el billete de cada bloque.',
      'De noche, toca la estrella de Constancia para ver esa semana en el cielo.',
      'En la plaza, recibe al tren de la sierra y saluda al maquinista.',
    ],
  },
  {
    id: '2026-12-octava-expedicion',
    items: [
      'En Historia, dibuja tu cielo, teje una racha o escucha dos melodías.',
      'Sigue un día entre obras. Explora el nuevo certificado, el Diario y los comprobantes.',
      'Toca una bandera para recorrer la montaña o revivir una llegada.',
    ],
  },
  {
    id: '2026-12-sexta-expedicion',
    items: [
      'Toca una fecha en la Línea para visitar el lago de ese día.',
      'Al girar la pantalla, los años quedan arriba en la partitura.',
      'Historia prepara la portada con menos cálculos.',
    ],
  },
  {
    id: '2026-12-quinta-expedicion',
    items: [
      'Amplía la partitura y toca desde una nota.',
      'Desde la Línea, visita el lago de ese día.',
      'Explora la galería con el mando de la tele.',
      'Revisa el cierre diario antes de guardar.',
    ],
  },
  {
    id: '2026-12-cuarta-expedicion',
    items: [
      'La ruta empieza con un sat. La bandera sube contigo.',
      'Explora Historia y toca la partitura con el oso.',
      'Escucha al guía y guarda postales del bosque.',
      'Ahora verás si los traslados superan el saldo.',
    ],
  },
  {
    id: '2026-12-tercera-expedicion',
    items: [
      'Desde Resumen se puede abrir el último comprobante, las metas y el anuario.',
      'En Gráficos, el costo y el máximo dejan la curva a la vista.',
      'En Historia, abre el bosque para comparar dos años del valle.',
      'En Movimientos, elige un mes sin escribir fechas.',
      'Medir este aparato compara los fps del recorrido y del tramo con la montaña visible.',
    ],
  },
  {
    id: '2026-12-segunda-expedicion',
    items: [
      'Sigue a los osos por la plaza y el sendero.',
      'Compara dos periodos en el Observatorio.',
      'Abre un mes del anuario para ver sus movimientos.',
      'De noche, busca una luz en el cuaderno de campo.',
    ],
  },
  {
    id: '2026-12-expedicion',
    items: [
      'Las cuatro pestañas estrenan iconos y nombres siempre visibles.',
      'Toca el ritmo de ahorro para comparar la etapa con el avance total.',
      'En Historia, recorre el anuario por meses o en familia.',
      'El modo TV tiene un álbum y un paisaje para visitas.',
    ],
  },
  {
    id: '2026-12-refugio',
    items: [
      'Cada oso tiene su propia cara, desde la cumbre hasta la plaza.',
      'En «Próxima etapa», la familia toma café al amanecer y se reúne junto al fuego por la noche.',
      'El osito con mochila marca el avance. Su carpa gana un banderín cada 25 compras, hasta doce.',
      'Entre los cultivos y las cascadas, busca al panadero en bicicleta.',
    ],
  },
  {
    id: '2026-12-familia',
    items: [
      'Los osos de la cumbre y del pueblo estrenan caras, sonrisas y ropa.',
      'En «Próxima etapa» un osito con mochila te muestra cuánto llevas recorrido hasta el siguiente refugio.',
      'El panadero pedalea entre casas con persianas y macetas en las ventanas.',
      'Dos cascadas bajan de la nieve al lago y en invierno llevan más agua.',
      'Con todos los efectos y aceleración gráfica, busca el tren, el torogoz entre las ramas y las luciérnagas de la noche.',
    ],
  },
  {
    id: '2026-12-cuenca',
    items: [
      'Dos cascadas bajan de la nieve al lago. En invierno llevan más agua.',
      'Busca el puente de madera entre los cultivos y el vapor del Izalco.',
      'Los pinos que plantas con tus compras tienen distintas formas.',
      'Con aceleración gráfica y todos los efectos, el bosque se refleja en el embalse y un tren cruza el valle.',
    ],
  },
  {
    id: '2026-12-sierra',
    items: [
      'Un tren de vapor cruza el viaducto y se pierde en la montaña.',
      'Busca a los ositos en las ventanillas y las luces de la locomotora en Navidad.',
      'El tren aparece con todos los efectos en equipos con aceleración gráfica.',
    ],
  },
  {
    id: '2026-12-expedicion',
    items: [
      'Los ositos estrenan sonrisas en la cumbre y ropa nueva en el pueblo.',
      'Las espigas se mecen y el sol se refleja en el lago.',
      'Toca el paisaje para levantar hojas, flores o papel de fiesta.',
      'La montaña tiene nuevos bosques y neveros. El sendero sigue marcando el saldo.',
      'El Resumen, los gráficos y tu historia tienen nuevos colores y se adaptan a tu pantalla.',
    ],
  },
  {
    // (Campamento 71) Pulido de las pestañas: el Resumen, los gráficos y la lista se leen mejor en el teléfono y en la computadora. La
    // última frase resume la entrada anterior (traslados entre wallets), por si salen casi a la vez. Cuatro frases cortas: con cinco y la
    // primera larga, la tarjeta no cabía entera en 360×640.
    id: '2026-12-zq',
    items: [
      'En el Resumen, «Ganancia» es una tarjeta con el total primero.',
      'En Gráficos, el dibujo va pegado al rango; la escala logarítmica bajó junto a la leyenda.',
      'En la computadora, las columnas quedan parejas y cada movimiento cabe en un renglón.',
      'Un traslado ya puede ir de una wallet a otra, con su comisión de red.',
    ],
  },
  {
    // (70) Traslados entre wallets (migración 22), con su comisión de red. Resume la primera frase de la anterior (método de compra), por
    // si salen casi a la vez.
    id: '2026-12-zp',
    items: [
      'Un traslado ya puede ir de una wallet a otra, como de «Mi wallet» a «Ledger», sin pasar por Quantfury.',
      'La comisión de red de ese envío sale de la wallet de origen y baja el saldo.',
      'La lista y el comprobante dicen de dónde a dónde: «Mi wallet → Ledger».',
      'Al anotar un traslado, las wallets se escogen con un toque.',
      'Cada compra dice dónde quedaron los sats: en Quantfury o directo en la billetera.',
    ],
  },
  {
    // Método de compra: Quantfury o billetera (`compras.destino`). Resume también la entrada anterior (campamento 69), que salió casi a la vez.
    id: '2026-12-zo',
    items: [
      'Cada compra dice dónde quedaron los sats: en Quantfury o directo en la billetera.',
      'Lo comprado directo a la billetera ya cuenta en la wallet, y su comprobante dice dónde quedó.',
      'Un osito con su farol se asoma en el menú de abajo, y al guardar el oso sella el libro con lacre.',
      'Ya se puede pasar de una pestaña a otra deslizando el dedo.',
      'En «Tu cuenta», los últimos avisos y las novedades de antes.',
    ],
  },
  {
    // (Campamento 69) Los osos hacen de guía: el osito del farol en el dock, el sello de lacre al guardar, deslizar entre pestañas,
    // «Repetir la última», la bandeja de avisos y lo que espera en la red.
    id: '2026-12-zn',
    items: [
      'Un osito con su farol se asoma en el menú de abajo y va a la pestaña que tocas.',
      'Al guardar una compra, el oso sella el libro con lacre.',
      'Ya se puede pasar de una pestaña a otra deslizando el dedo.',
      'De noche se ven Marte, Júpiter y Saturno cuando de verdad están.',
      'Un envío que espera su bloque se sigue en vivo en su comprobante.',
      'En «Tu cuenta», los últimos avisos y las novedades de antes.',
    ],
  },
  {
    // (Campamento 68) Diseño pro: el dock con su farol, el nodo rediseñado (el reloj del bloque, también en la tele), «Historia» en
    // cifras y «Tu cuenta» por grupos. Resume también la entrada anterior (el paisaje del 50), que salió casi a la vez.
    id: '2026-12-zm',
    items: [
      'El menú de abajo es nuevo: un farol sigue a la pestaña en la que estás.',
      '«Pulso de la red» estrena el reloj del bloque: un tramo del aro por minuto.',
      'En la tele, el último bloque se ve sobre el pueblo, con su reloj.',
      '«Historia» abre con el libro en cifras y sus vistas se deslizan con el dedo.',
      '«Tu cuenta» está más ordenada, en tres bloques.',
      'La plaza ya tiene su kiosko y su ceiba; en pantallas anchas, el lago creció.',
    ],
  },
  {
    // (Campamento 50) Cambios grandes al paisaje: la plaza con kiosko y ceiba, la orilla del lago y el muelle en pantallas anchas, y el
    // valle por encima del velo en los teléfonos bajos y acostado. Y, en la misma tanda, el pulso de «Pulso de la red» y los menús.
    id: '2026-12-zl',
    items: [
      'La plaza del pueblo ya tiene su kiosko y su ceiba.',
      'En pantallas anchas el lago es más grande y hay vida en su orilla; en monitores grandes, un muelle.',
      'En los teléfonos bajos, el pueblo se ve entero al abrir.',
      '«Pulso de la red» ya tiene pulso: un latido por bloque.',
      'Los menús y los botones responden al tocarlos.',
    ],
  },
  {
    // (Campamento 60) El nodo de la casa: «Pulso de la red», la campana del pueblo con cada bloque y lo raro de la red.
    id: '2026-12-zk',
    items: [
      'El libro ya escucha a la red de Bitcoin desde el nodo de la casa.',
      'En «Gráficos», al final, «Pulso de la red»: el último bloque, la última hora en bloques de piedra y las fechas de la red.',
      'Con cada bloque nuevo, la campana de la iglesia del pueblo da un toque.',
      'Cada mil bloques suben tres farolitos de la plaza; el halving y el bloque un millón traen fiesta.',
      'En la pantalla grande, el último bloque se lee en el cielo y la última hora es un camino de bloques.',
    ],
  },
  {
    // (67b, la pasada general de Fable) Los oseznos con ojos, el disfrazado fuera del pino, el oso de nieve que se empieza con dos bolas,
    // los regalos más grandes, la semana de la cumbre (libro, naipes, termo, binoculares) y la luz de la montaña con más relieve. Resume también la 67a (2026-12-zi).
    id: '2026-12-zj',
    items: [
      'Todo diciembre, un osezno del pueblo anda disfrazado: capucha y capa verdes y máscara plateada.',
      'Los oseznos ya tienen ojitos y la montaña, más relieve.',
      'El oso de nieve empieza con dos bolas.',
      'Los osos de la cumbre dejan algo en la nieve: un libro, naipes, un termo o binoculares.',
      'El día que el libro cruza una etapa, se toman un chocolate.',
    ],
  },
  {
    // (67a, la primera tanda de Fable) El osezno de diciembre, redibujado (capucha en punta, capa y máscara plateada); la cara del oso de
    // nieve y las tazas con asa al pie de los osos. Resume también el osezno y la cumbre a tu ritmo (2026-12-zh y 2026-12-zg).
    id: '2026-12-zi',
    items: [
      'Todo diciembre, un osezno del pueblo anda disfrazado: capucha en punta y capa verdes, y máscara plateada.',
      'Va donde van los demás oseznos: a la plaza, a las posadas y a la cena de Nochebuena.',
      'El oso de nieve de la cumbre ya tiene cara: dos ojitos y su nariz de carbón.',
      'El día que el libro cruza una etapa, los osos se toman un chocolate: tres tazas a sus pies hasta la medianoche.',
      'Junto a los osos hay una sola cosa a la vez: el oso de nieve, los regalos, la banderita, el paraguas o el sombrero.',
    ],
  },
  {
    // (Campamento 57) El osezno de capa verde y máscara de metal (todo diciembre de 2026); resume también la cumbre a tu ritmo (2026-12-zg).
    id: '2026-12-zh',
    items: [
      'Todo diciembre, un osezno del pueblo anda disfrazado de caballerito, con capa verde y máscara de metal.',
      'Va donde van los demás oseznos: a la plaza, a las posadas y a la cena de Nochebuena.',
      'El día que el libro cruza una etapa, los osos de la cumbre se toman un chocolate: tres tacitas junto a ellos hasta la medianoche.',
      'Y junto a los osos hay ahora una sola cosa a la vez: el oso de nieve, los regalos, la banderita, el paraguas o el sombrero.',
    ],
  },
  {
    // (Campamento 56) La cumbre, a tu ritmo: las tazas del día de una etapa (268) y un solo objeto junto a los osos (267); resume también
    // los encuentros raros y visitas (2026-12-zf). La regla de oro (270) es una prueba: no lleva frase; el cordel, la semana y las
    // noches de «Tú» (269, 271, 272) aún no tienen dibujo: tampoco.
    id: '2026-12-zg',
    items: [
      'El día que el libro cruza una etapa, los osos de la cumbre se toman un chocolate: tres tacitas junto a ellos hasta la medianoche.',
      'Junto a los osos hay ahora una sola cosa a la vez: el oso de nieve, los regalos, la banderita, el paraguas o el sombrero, según el día.',
      'Desde enero llegan visitas al pueblo: el de los globos, el paletero, un viajero de paso y, en febrero, una boda.',
      'Y la noche de luna nueva los oseznos hacen fila para mirar el cielo; a mediados de mayo, el primer aguacero saca a medio pueblo a la calle.',
    ],
  },
  {
    // (Campamento 55) Encuentros raros y visitas (257, 259, 260, 262, 263 y 265); resume también la memoria del día (2026-12-ze).
    id: '2026-12-zf',
    items: [
      'Desde enero llegan visitas al pueblo: un domingo al mes, el de los globos; los domingos de marzo y abril, el paletero.',
      'Una vez al mes pasa un viajero, y la noche de luna nueva los oseznos hacen fila en la plaza para mirar el cielo.',
      'En febrero hay boda en la iglesia y, a mediados de mayo, el primer aguacero saca a medio pueblo a la calle.',
      'Y desde la última vez: los papelitos, los charcos que se secan y la pelota y el perro que se quedan de noche.',
    ],
  },
  {
    // (Campamento 54) La memoria del día (249, 250, 252, 254 y 255); resume también las historias de varios días (2026-12-zd).
    id: '2026-12-ze',
    items: [
      'En el pueblo queda rastro de lo que pasó: la mañana después de la piñata hay papelitos en la plaza, y alguien los barre.',
      'Después de la lluvia, los charcos se secan poco a poco.',
      'De noche, la pelota se queda en la plaza y el perro duerme junto al puesto de pupusas o en el corredor de la abuela.',
      'Y desde la última vez: el circo, la ramada, el globo que llega a la cumbre, el osezno, la casa pintada y el mural.',
    ],
  },
  {
    // (Campamento 53C) Historias de varios días (239–244, 247 y 248); resume también lluvia y verano (2026-12-zc).
    id: '2026-12-zd',
    items: [
      'En el pueblo pasan cosas que duran varios días: llega el circo en enero y se levanta la ramada antes de la atolada.',
      'Un globo rojo se escapa de la plaza, se enreda en el árbol y al tercer día está en la cumbre con los osos.',
      'Nace un osezno, una casa se pinta de otro color y los oseznos pintan un mural en la escuela, que se queda.',
      'Y desde la última vez: las tardes de lluvia con paraguas, los charcos y la canícula.',
    ],
  },
  {
    // (Campamento 44) Lluvia y verano (165, 166, 167 y 171); resume también luna y estrellas (2026-12-zb).
    id: '2026-12-zc',
    items: [
      'Las tardes de lluvia, en el pueblo salen los paraguas y los oseznos se quedan bajo el corredor; al escampar, dos saltan en los charcos.',
      'En la canícula, de mediados de julio a mediados de agosto, las tardes no traen lluvia.',
      'Las noches de la época de lluvias, con la luna crecida, la luna lleva un cerco pálido.',
      'Y desde la última vez: el conejo en la luna llena, las estrellas del cielo de aquí, el lucero y los animales del pueblo a su hora.',
    ],
  },
  {
    // (Campamento 46) Luna y estrellas y la hora exacta de los animales; resume también los animales de aquí (2026-12-za).
    id: '2026-12-zb',
    items: [
      'El gallo, el garrobo y los zanates del pueblo llegan y se van a su hora, también con la app abierta.',
      'Las noches de luna llena, en la luna se ve el conejo.',
      'Las estrellas se ponen como en el cielo de aquí: Orión de noviembre a marzo y el Escorpión de mayo a agosto.',
      'El lucero sale al anochecer o antes del alba, y las noches de estrellas fugaces de diciembre los osos de la cumbre miran arriba.',
    ],
  },
  {
    // (Campamento 45) Los animales de aquí; resume también las temporadas y las fiestas del pueblo (2026-12-z y 2026-12-y).
    id: '2026-12-za',
    items: [
      'El pueblo vive sus fiestas y sus temporadas: mangos en marzo, posadas en diciembre y mejenga los domingos.',
      'Llegan los animales de aquí: un gallo al amanecer, un garrobo al sol en la época seca y zanates al atardecer.',
      'Algunas noches, un tecolote vela en el árbol de la plaza.',
      'A mediodía las vacas se echan y por la tarde la garza pesca en la otra orilla del lago.',
    ],
  },
  {
    // (Campamento 43) Las temporadas del pueblo; resume también las fiestas del año (2026-12-y), un solo material (x) y el precio (w).
    id: '2026-12-z',
    items: [
      'El pueblo vive sus fiestas del año, cada una el día entero, y ahora también sus temporadas.',
      'En marzo hay mangos, la milpa tiene quien la siembre y los sábados de julio hay atol.',
      'En diciembre hay posadas, los domingos mejenga y, con luna llena, cuentos en la plaza.',
      'Los botones van más ordenados y el pueblo sigue la semana del precio.',
    ],
  },
  {
    // (Campamento 42) Las fiestas del resto del año; resume también un solo material (2026-12-x) y el precio a su ritmo (2026-12-w).
    id: '2026-12-y',
    items: [
      'El pueblo vive sus fiestas del año, cada una el día entero: Semana Santa, mayo, junio, agosto y septiembre.',
      'El 14 de septiembre salen los farolitos, el Día del Niño hay piñata y el 2 de noviembre una velita en cada casa.',
      'Los botones van más ordenados: el naranja es solo para anotar y guardar.',
      'Y el pueblo sigue la semana del precio: unas semanas los vecinos se juntan y otras salen a la plaza.',
    ],
  },
  {
    // (Campamento 64) Un solo material; resume también el precio a su ritmo (2026-12-w). El renglón de «Dónde están tus sats» sin
    // traslados solo lo ve el dueño: no lleva frase.
    id: '2026-12-x',
    items: [
      'Los botones van más ordenados: el naranja es solo para anotar y guardar; lo demás es una píldora con borde o un enlace subrayado.',
      'Las tarjetas del Resumen tienen todas la misma forma y el mismo título, y «Próxima etapa» lleva el suyo como las demás.',
      'En el teléfono, en Gráficos, el rango de fechas y «Ampliar» van juntos, pegados al dibujo, y el gráfico queda más arriba.',
      'Y el pueblo sigue la semana del precio: unas semanas los vecinos se juntan y otras salen a la plaza.',
    ],
  },
  {
    // (Campamento E) El precio, a su ritmo; resume también «Tú» con más gestos (2026-12-v) y los osos de la cumbre (2026-12-u).
    id: '2026-12-w',
    items: [
      'El pueblo sigue la semana del precio: unas semanas los vecinos se juntan y otras salen a la plaza y tienden la ropa.',
      'Casi siempre está en calma. Se apaga en «Tu cuenta», en «Más ajustes de este aparato».',
      'El osito «Tú» acampa de noche, mira el atardecer y lleva en su mochila lo ya logrado.',
      'Los osos de la cumbre se estiran por la mañana, y al llegar a una etapa hay fiesta en el pueblo.',
    ],
  },
  {
    // (Campamento 48) «Tú» con más gestos; resume también los osos de la cumbre (2026-12-u) y el pueblo que se mueve (2026-12-t).
    id: '2026-12-v',
    items: [
      'El osito «Tú» acampa de noche en su carpita, mira el atardecer de espaldas y, en las tardes de lluvia, sube con capote amarillo.',
      'Por la mañana se estira con los osos de la cumbre, y al abrir la app se para un instante en cada campamento que pasa.',
      'Su mochila cuenta lo ya logrado: cuerda y piolet en los campamentos altos, un parche por cada medalla y una flor el día del aniversario.',
      'Los osos de la cumbre duermen de noche, se asoman cuando pasa algo en el pueblo y en diciembre hacen su oso de nieve.',
      'En el pueblo se mueven más vecinos, y al llegar a una etapa hay fiesta para toda la familia.',
    ],
  },
  {
    // (Campamento 47) Los osos de la cumbre; resume también el pueblo se mueve 2 (2026-12-t) y la fiesta del hito, que salen casi a la vez.
    id: '2026-12-u',
    items: [
      'Los osos de la cumbre duermen de noche y, al atardecer, se ponen de espaldas a mirar cómo baja el sol.',
      'Cuando pasa algo en el pueblo, uno de ellos se asoma a mirar.',
      'De vez en cuando se acomodan o se estiran, y en diciembre va creciendo a su lado un oso de nieve.',
      'En el pueblo se mueven más vecinos: el panadero en su bicicleta, la tortillera y la hamaca de la siesta.',
      'Al llegar a una etapa, el pueblo hace fiesta una vez para toda la familia.',
    ],
  },
  {
    // (Campamento 49) El pueblo se mueve 2; resume también la pantalla grande (2026-12-s) y la fiesta del hito (2026-12-r), que salen casi a la vez.
    id: '2026-12-t',
    items: [
      'Los osos del pueblo se mueven más: el panadero cruza en su bicicleta, la tortillera palmea y la hamaca de la siesta se mece.',
      'A mediodía la campana de la torre se mece unos minutos.',
      'Cuando cambia la hora del pueblo, algún vecino camina hasta su sitio nuevo.',
      'En las pantallas anchas pueden moverse dos cosas a la vez, lejos una de la otra.',
      'Al llegar a una etapa, el pueblo hace fiesta una vez para toda la familia, y en la pantalla grande todo se lee de lejos.',
    ],
  },
  {
    // (Campamento D) La pantalla grande a 1920×1080; resume también la fiesta del hito (2026-12-r), la neblina y los vecinos con oficio, que salen casi a la vez.
    id: '2026-12-s',
    items: [
      'En la pantalla grande los nombres de la montaña se leen de lejos, con menos datos a la vista.',
      'En las pantallas anchas el pueblo se ve más grande.',
      'En la pantalla grande el saldo se corre un poquito cada rato, para cuidar la pantalla.',
      'Al llegar a una etapa, el pueblo hace fiesta una vez para toda la familia: campana, farolitos y cohetes.',
      'La neblina de la mañana es más suave, y los vecinos tienen oficio.',
    ],
  },
  {
    // (Campamento 59) La fiesta del hito; resume también la neblina (2026-12-p y q) y los vecinos con oficio (2026-12-o), que salen casi a la vez.
    id: '2026-12-r',
    items: [
      'Al llegar a una etapa, el pueblo hace fiesta: campana, osos en la plaza, farolitos y cohetes.',
      'La ve toda la familia ese día, una vez, y queda un farol en la plaza hasta la medianoche.',
      'Un toque la salta, y cada etapa tiene su fiesta una sola vez.',
      'La neblina de la mañana es más suave y se levanta poco a poco hasta las nueve.',
      'Los vecinos tienen oficio, y el pueblo y su suelo se ven limpios.',
    ],
  },
  {
    // (Campamento 53B) La neblina, segunda pasada; resume también la primera (2026-12-p) y los vecinos con oficio (2026-12-o).
    id: '2026-12-q',
    items: [
      'La neblina dura más: se forma desde las cinco y se va levantando poco a poco hasta las nueve.',
      'Al caer la tarde vuelve, fina, y se va antes de la noche.',
      'En pantallas grandes, una bruma baja se queda detrás de las casas del pueblo, sin tocar el suelo.',
      'Es clara y suave, sin bordes, y el pueblo y su suelo se ven limpios.',
      'Los vecinos del pueblo tienen oficio: el panadero, la maestra, el pescador, el sacristán… y cada uno sigue su día.',
    ],
  },
  {
    // (Campamento 53A) La neblina de la mañana; resume también los vecinos con oficio (2026-12-o) y el día entero del pueblo (2026-12-n),
    // que salen casi a la vez.
    id: '2026-12-p',
    items: [
      'La neblina de la mañana ahora parece neblina: suave, sin bordes, y deja ver lo que hay detrás.',
      'Se queda en el fondo del valle, detrás de la loma y de la montaña: el pueblo y su suelo se ven limpios.',
      'Los vecinos del pueblo tienen oficio: el panadero, la maestra, el pescador, el sacristán… y cada uno sigue su día.',
      'El pueblo vive el día entero, de las tortillas a la fresca en la acera, y los lunes el panadero descansa.',
      'Con muchas compras, «Tu historia» va por semanas: toca una para verla día por día.',
    ],
  },
  {
    // (Campamento 52) Vecinos con oficio; resume también el día entero del pueblo (2026-12-n) y «Tu historia» a miles (2026-12-m).
    id: '2026-12-o',
    items: [
      'Los vecinos del pueblo tienen oficio, y cada uno lleva siempre su ropa: el panadero, la maestra, el pescador, el sacristán…',
      'Cada uno sigue su día: el pan de madrugada, el pescado a media mañana y la iglesia que se abre y se cierra.',
      'Dos vecinos se encuentran cada mañana y cada tarde, y un osezno lleva un recado.',
      'Los lunes el panadero descansa y los sábados hay tamales.',
      'El pueblo vive el día entero, de las tortillas a la fresca en la acera.',
      'Con muchas compras, la partitura de «Tu historia» va por semanas.',
    ],
  },
  {
    // (Campamento 40) El día entero del pueblo; resume también «Tu historia» a miles (2026-12-m), anotar y buscar (2026-12-l) y los menús
    // (2026-12-k), que salen casi a la vez.
    id: '2026-12-n',
    items: [
      'El pueblo vive el día entero: el pan de madrugada, las tortillas, la salida de la escuela, la hamaca y la fresca en la acera.',
      'Cada día el pueblo está un poco distinto, y los lunes y jueves hay ropa tendida.',
      'Al anochecer las luces se encienden una a una, y las sombras de las casas siguen al sol.',
      'Con muchas compras, la partitura de «Tu historia» va por semanas: toca una para verla día por día.',
      'En «Movimientos», buscar y filtrar van en una fila.',
      '«Tu cuenta» se cierra desde arriba y es más corta.',
    ],
  },
  {
    // (Campamentos 57 y 58) «Tu historia» a miles de compras; resume también anotar y buscar (2026-12-l), que sale casi a la vez.
    id: '2026-12-m',
    items: [
      'Con muchas compras, la partitura de «Tu historia» va por semanas: toca una para verla día por día.',
      'La partitura tiene «Todos»: cada año en una línea, una figura por mes.',
      'Con cientos de compras, la constelación lleva una estrella por semana.',
      'Las compras extra se marcan donde fueron más de la mitad.',
      'En «Movimientos», buscar y filtrar van en una fila.',
    ],
  },
  {
    // (Campamento 63) Anotar y buscar; resume también los menús (2026-12-k), que salen casi a la vez. Lo de la hoja de anotar («Guardar»
    // dice qué falta, ayudas más cortas) solo lo ve quien anota: no va aquí.
    id: '2026-12-l',
    items: [
      'En «Movimientos», buscar y filtrar van en una fila.',
      'En el teléfono, los filtros se abren con «Filtros», que dice cuál está puesto.',
      'Los campos donde se escribe se distinguen mejor, también con sol.',
      '«Tu cuenta» se cierra desde arriba y es más corta.',
      'En el pueblo sale humo de una chimenea y el cayuco se mece en el lago.',
    ],
  },
  {
    // (Campamento 62) Los menús; resume también el director del valle (2026-12-j), que sale casi a la vez.
    id: '2026-12-k',
    items: [
      '«Tu cuenta» se cierra desde arriba y es más corta.',
      'Los ajustes que casi no se tocan van en «Más ajustes de este aparato».',
      'En la computadora, «Anotar compra» queda junto a las pestañas.',
      'En la barra de abajo, «Movimientos» ya cabe en su sitio.',
      'En el pueblo sale humo de una chimenea y el cayuco se mece en el lago.',
      'Los días de fiesta un aviso corto lo cuenta, y en Navidad el pueblo vive el día entero.',
    ],
  },
  {
    // (Campamento 51) El director del valle; resume también el tempo (2026-12-i) y la Navidad (2026-12-h), que salen casi a la vez.
    id: '2026-12-j',
    items: [
      'De día sale humo de una chimenea del pueblo y el cayuco del pescador se mece en el lago.',
      'El valle va con más calma: las piscuchas se mecen despacio y la que barre descansa entre pasadas.',
      'Un día de fiesta, de luna llena o cuando llegan los azacuanes, un aviso corto lo cuenta.',
      'En Navidad el pueblo vive el día entero, del pan de madrugada a los abrazos de las doce.',
      'La celebración de una etapa dura un poco más; un toque la cierra.',
    ],
  },
  {
    id: '2026-12-i',
    items: [
      'El valle va con más calma: el humo sale en bocanadas y las piscuchas se mecen despacio.',
      'En el pueblo la pelota bota, rueda y vuelve, y la que barre descansa entre pasadas.',
      'La celebración de una etapa dura un poco más; un toque la cierra.',
      'En Navidad el pueblo vive el día entero, del pan de madrugada a los abrazos de las doce.',
    ],
  },
  {
    id: '2026-12-h',
    items: [
      'En Navidad, el pueblo vive el día entero: el 24 hay pan de madrugada, tamales, cena en la calle, misa de gallo y abrazos a las doce.',
      'El 25 los oseznos estrenan juguetes; el 31, a las once, todo el pueblo espera las doce mirando la torre.',
      'El 1 de enero el pueblo duerme hasta tarde y el 6 se guarda la Navidad.',
      'A medianoche aparecen regalos junto a los osos de la cumbre y «Tú» levanta los brazos para ver los cohetes.',
    ],
  },
  {
    id: '2026-12-g',
    items: [
      'El punto naranja del sendero es ahora un osito con mochila: anda al subir, festeja y deja huellas.',
      'Los osos de la cumbre también leen en la lista vacía, saludan al entrar por primera vez, van en teleférico y duermen en la tele.',
      'De madrugada duermen, en Navidad se abrigan, con lluvia sacan paraguas y en fiestas patrias, la banderita.',
      'En el pueblo los vecinos son osos: a cada hora hay otros en la calle, el domingo van a misa y el 15 de septiembre desfilan.',
    ],
  },
  {
    id: '2026-12-f',
    items: [
      'En la nieve, bajo la cumbre, se sentaron tres osos polares de peluche: el grande con su camiseta azul y su cinta roja, el chico y el del mameluco celeste.',
      'Si un rótulo o «Tú» les cae encima, se esconden un rato; en una pantalla pequeña a veces cabe uno solo, o ninguno.',
      'Dan un saltito cuando se anota una compra y, con la aurora, miran al cielo. En Navidad llevan bufanda y, el día de un cumpleaños de la familia, el grande estrena gorrito.',
      'Y el sello de 1 BTC lleva ahora la cara de un oso.',
    ],
  },
  {
    id: '2026-12-e',
    items: [
      'Al pie de la montaña hay ahora un pueblo, con campos, un lago y un bosque que crece con cada compra; el paisaje cambia con las épocas del año.',
      'De noche se encienden luces en el valle, una por cada mes del libro, y en Navidad toda la montaña se viste de fiesta.',
      'En «Tu historia» está la película del ascenso: el camino del libro, de la primera compra a hoy, en quince segundos.',
      'En «Movimientos», al elegir una etiqueta en «Fechas y orden», se ve cuántos sats suman.',
    ],
  },
];
const ULTIMO = CAMBIOS[0];

const dCam = $('d-cambios');
/** De qué versión es lo último: así se sabe si el cartero ya trajo esa carta. */
export const ultimoCambio = ULTIMO.id;
/** ¿Falta mostrar el aviso de cambios a esta persona? (Con `null` —cuenta nueva— se marca en silencio y no hay nada que mostrar.) */
export function cambiosPendientes() {
  if (!S.rol || S.cambios === undefined) return false;
  if (S.cambios === null) { marcarVisto(); return false; }
  return S.cambios !== ULTIMO.id;
}
async function marcarVisto() {
  S.cambios = ULTIMO.id;
  try { await api('/api/cambios-visto', { metodo: 'POST', cuerpo: { id: ULTIMO.id } }); } catch { /* sin red: saldrá otra vez */ }
}
export function mostrarCambios() {
  if (dCam.open) return;
  const lista = $('cam-lista');
  lista.textContent = '';
  for (const t of ULTIMO.items) { const li = document.createElement('li'); li.textContent = t; lista.append(li); }
  // (Campamento 69, idea 67) Las cinco entradas anteriores, plegadas: cada una, su lista, separadas por una raya.
  const antes = $('cam-antes'), caja = $('cam-antes-c');
  antes.open = false;
  antes.hidden = CAMBIOS.length < 2;
  caja.replaceChildren(...CAMBIOS.slice(1, 6).map((c) => {
    const ul = document.createElement('ul');
    ul.className = 'nov-lista';
    for (const t of c.items) { const li = document.createElement('li'); li.textContent = t; ul.append(li); }
    return ul;
  }));
  const cabina = $('cam-cabina');
  if (!cabina.firstElementChild) cabina.innerHTML = osito(ULTIMO.oso ?? 'saludan', { tam: 120 });
  pintarOirCam();
  dCam.showModal();
  $('cam-cuerpo').scrollTop = 0;
}
$('cam-ok').addEventListener('click', () => dCam.close());
// (Campamento 69, idea 72) «Escuchar» también aquí: las novedades leídas por la voz del propio aparato (escuchar.js; sin una voz en
// español del aparato, el botón no sale). Es un interruptor; se calla al cerrar la tarjeta.
const bOirCam = $('cam-oir');
const pintarOirCam = () => { bOirCam.hidden = !vozEspanol(); };
bOirCam.addEventListener('click', () => {
  if (leyendo()) { callar(); bOirCam.setAttribute('aria-pressed', 'false'); return; }
  if (leer(['Qué hay de nuevo.', ...ULTIMO.items], { alTerminar: () => bOirCam.setAttribute('aria-pressed', 'false') })) bOirCam.setAttribute('aria-pressed', 'true');
  else pintarOirCam();
});
alCambiarVoces(pintarOirCam);
dCam.addEventListener('close', () => { if (bOirCam.getAttribute('aria-pressed') === 'true') { callar(); bOirCam.setAttribute('aria-pressed', 'false'); } });
dCam.addEventListener('close', async () => {
  await marcarVisto();
  ofrecerAvisos(); // lo que sigue: la oferta de avisos
});
