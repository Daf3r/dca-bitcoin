# 768 · Puppy a la vista todo el día

Lote 28, tercera entrega, lo último. El dueño quiere a Puppy **a la vista todo el día, como parte del grupo**. Medido minuto a minuto, todavía desaparecía: media hora los mediodías de librería, hasta dos horas las tardes con fiesta o posada, y doce minutos después de cenar.

## Dónde estaba cuando no se le veía
Siempre lo mismo: **se iba a cocinar aunque nadie lo fuera a ver**. Su plan daba por hecho que a esas horas estaba en la cocina, pero la plaza era de la fiesta, de la posada o de otro turno.

Ahora el plan sabe **de qué hora a qué hora se le ve cocinando ese día en ese mapa** (`hermanos-3d.js: enLaPlaza`, que viaja con el rato de la cena). Si no se le va a ver, no se va:

| Cuándo | Antes | Ahora |
|---|---|---|
| Mediodía de librería | Desde las 11:55, en la cocina | Espera junto al más chico en el pasto, afuera de la librería, y sale 80 segundos antes que los demás a traer el almuerzo |
| Al levantarse de la mesa | A veces no le daba tiempo de subir antes que los otros, y se quedaba abajo 20 minutos | El último viaje de la charola acaba 17 segundos antes, y sube primero |
| La tarde, si cocina en la plaza | Se iba a la hora en punto | Igual, y al apagar el fogón vuelve con ellos. En el remendado, donde cocina a las 17:00, juega hasta las 16:58 y se va en un descanso, por detrás de los demás |
| La tarde, si la plaza está ocupada | Desaparecía hasta la cena | Juega y ve irse el sol con ellos |
| Antes de la cena | – | Baja 78 segundos antes a ponerse el gorro |
| Después de la cena | Subía a las 19:31 | Sube a las 19:21 |

**La cena empieza a las 18:47**, tres minutos antes que antes: así no queda un hueco entre el último cliente de la plaza y la charola.

![Puppy y el más chico, afuera de la librería, en el remendado](../pulido-visual/lote-28/afuera-de-la-libreria.webp)

## Había dos
En el remendado, los días corrientes, de 17:00 a 17:34 se veían **dos Puppys**: uno jugando en el prado y otro cocinando en la plaza. Ya no: se va del juego cuando le toca encender el fogón.

## Nadie jugaba a las 16:39
Lo encontró la revisión de este mismo lote, y era del [767](767-todo-el-dia-jugando.md): los días corrientes, en los tres mapas, **de 16:39 a 17:27 los cinco se quedaban parados en la ronda**, 48 minutos. Cuando un juego va pegado a otro nadie camina entre los dos, así que el plan no apuntaba ese paso; Puppy y el más chico seguían en el juego anterior, y los otros tres los esperaban para empezar.

Ahora el paso de un juego al que sigue también se apunta (`juntos-plan.js: conJuegos`). La prueba no lo vio porque contaba **la hora del juego**, no si corrían. Ya cuenta las vueltas de verdad y exige que a cada juego del día lleguen los cinco.

De paso, el descanso del final de cada juego (46 segundos) era una pose fija; ahora toman aire hasta que se van.

![De la cuerda a la carrera, en el valle; y al final, Puppy se va a cocinar, en el remendado](../pulido-visual/lote-28/de-un-juego-a-otro.webp)

## Lo que se midió

| De 4:30 a 22:00 | Valle | Reino | Remendado |
|---|---|---|---|
| Lo más que falta de la vista (lo pedido, 2 minutos) | 110 s | 110 s | 100 s |
| Se le ve, de 7:00 a 22:00 | 100 % | 99 % | 100 % |
| El día que menos | 14.9 h | 14.8 h | 14.9 h |

Y cuánto se mueven los cinco de 7:00 a 18:00, los días sin fiesta ni lluvia, contado otra vez y ahora sí por lo que hacen:

| | Valle | Reino | Remendado |
|---|---|---|---|
| Andan o juegan, con lo que toman aire entre una vuelta y otra (lo pedido, 50 %) | 53 % | 56 % | 53 % |
| Solo cuando corren | 46 % | 47 % | 46 % |
| Lo más que se quedan quietos, sin almuerzo ni siesta (lo pedido, 25 min) | 25 min | 24 min | 25.5 min |

Lo comprueba `tests/los_cinco_juntos.mjs`: cada diez segundos de 75 días, en los tres mapas, que no falte más de dos minutos y que **nunca haya dos**. Solo cuenta donde de verdad se le dibuja. Aparte se contó con 400 días seguidos y salió lo mismo.

Los huecos que quedan son él caminando por detrás de las casas o cambiándose: el más largo, de 18:44:50 a 18:46:40, cuando baja a ponerse el gorro para subir la cena.

## El avioncito, rehecho
El más chico iba a hombros y las piernas le salían por la nuca del guía. No tiene arreglo con esos cuerpos: la cabeza del guía mide el doble que las piernas del más chico y no hay cuello donde sentarse. Ahora **el guía lo toma por los costados, lo levanta y lo lleva volando delante de la panza**, con los brazos abiertos y la barriga hacia abajo. Se les ven las dos caras, no se mete nada y sirve también con el gorro de Navidad.

![El avioncito: arriba, en el valle; abajo, en el reino y en el remendado](../pulido-visual/lote-28/el-avioncito.webp)

## De paso, en la cena
Al mover la hora salió un roce que ya estaba y se veía solo a ratos: **al quitarse el gorro, la patita de Puppy le pasaba por dentro del hocico**. Dependía de en qué punto iba su vaivén. Ahora la sube por afuera de la cara y toma el gorro por la orilla. El chiquitín también se hace un poco más a un lado cuando Puppy pasa, porque a ratos le rozaba la cabeza al guía. `FASE=2.5 node valle3d/movimiento.mjs --fino cena` mira el mismo momento con el vaivén en otro punto; se probaron seis en cada mapa.

## Lo que en la app contaba tres
- **La guía y «Mi osito»**: el más chico tiene su retrato, sentado y saludando, junto al de Puppy. En «Mi osito» los dos se ven, pero no se eligen: ya son alguien.
- **Los textos y los nombres** dicen la ropa de ahora, y ya no llaman «el pequeño» al chiquitín.
- **Los carteles** dicen «los cinco» en los ratos en que siempre van los cinco (`arriba-3d.js: VAN_LOS_CINCO`, que la prueba compara con el plan) y «los hermanos» en los demás, donde a veces alguien se queda arriba. «Los tres» queda solo donde bajan tres: las cartas del castillo y la noche de las Gemínidas.
- **La ventana de los vigías** se queda con los tres de la cornisa, que son los que vigilan desde ahí.
- **Donde no hay 3D** no se dibuja al más chico: nada nuevo se dibuja en SVG.

## La noche de las Gemínidas
El 13 de diciembre los tres hermanos bajan a ver las estrellas a su manta, y **Puppy y el más chico desaparecían de la cumbre hasta que ellos volvían**. Ahora se quedan despiertos en su tablado y miran pasar las estrellas (`tres.js: estrellas`). No bajan a la manta. `tests/los_cinco_juntos.mjs` mira esa noche en los tres mapas.

## El palo seco y los animales
Para que no tapara a los hermanos, el [767](767-todo-el-dia-jugando.md) pasó el palo seco al otro lado del prado, y las rutas de los animales contaban con él donde estaba:
- **La venada y su cría** llegaban a encimarse (1.7 m). Con otra semilla (`rutas.js: SEMILLAS.ancho`), lo más cerca que pasan es a 2.47 m.
- **El torogoz** se quedaba quieto el 61 % del rato. Ahora baja a cazar a otro punto y vuelve al 60 %, que es el tope.
- **En la semana del circo**, los pájaros se posaban en el aire, a 1.7 m de la rama: el palo se dibujaba en un sitio y ellos lo buscaban en otro. Ahora hay un claro por encuadre (`visitas.js`), y la prueba mide que cada rama tenga su palo.

![La venada y su cría, cada 2.4 segundos: valle, reino y remendado](../pulido-visual/lote-28/la-venada-y-su-cria.webp)

## Las fotos que seguían con la ropa de antes
Quedaban más de cien, y el [760](760-la-ropa-de-verdad-y-el-mas-chico.md) decía que ninguna. Se rehicieron 122 archivos. Ya no hay camisita con botones ni guía con suéter y botas. **Ninguna pesa más que la que reemplaza.**

| Foto | Qué cambió |
|---|---|
| El fondo del ocaso (12) y «Lo más alto» de Reportes (9) | Salen los cinco, sentados donde se sientan, y el texto dice «Los cinco en la cumbre» |
| El libro de firmas (72) | La camisita, con su camisón |
| Las tiras de los vigías (6) y del cronista del álbum (12) | El guía con su overol y la camisita con su camisón, cuadro por cuadro |
| Cinco láminas que se mueven del libro, los capítulos del Anuario y las miniaturas de las luces y de «Claro» y «Oscuro» | Lo mismo |

- Las tiras de los vigías y del cronista no tenían receta. Ahora sí: `node cumbre-album.mjs > lista.json`, `node retratos.mjs lista.json <carpeta>` y `python3 cumbre-album.py <carpeta>`. La cámara sale de la toma de su foto, así que cada oso cae en su sitio.
- El guía, entre los otros dos, saluda delante del pecho, como en el valle: con el brazo abierto la patita le salía por detrás de la oreja al chiquitín.

![Las fotos rehechas](../pulido-visual/lote-28/las-fotos-con-la-ropa-de-ahora.webp)

## Lo que se sabe
- Al pasarle su tazón al chiquitín, según el vaivén, el gorro de Puppy y la oreja del chiquitín a ratos se tocan por medio segundo (19 cm en el reino, 12 en los otros dos). Ya pasaba.
- El dueño no ha dicho cómo se llama el más chico. Su nombre está en un solo lugar (`hermanos-3d.js`).
- Falta verlo en el iPhone y en la tele de la sala.
