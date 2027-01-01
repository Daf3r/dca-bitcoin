# La tele en vivo · encargo

El dueño pidió (28 dic 2026) mejorar **todo el modo TV**, con creatividad y dentro del valle en 3D. De Historia en la tele dijo que hoy se ve aburrida: cada diez minutos un cuadro a media pantalla tapa el valle 40 segundos.

Este documento manda sobre los demás de la carpeta. [El encargo de Codex](encargo-de-codex.md) y [su guía de integración](integracion.md) son el punto de partida, con sus tres bocetos.

| El valle | El reino | El mundo remendado |
|---|---|---|
| ![](tv/valle.webp) | ![](tv/reino.webp) | ![](tv/remiendo.webp) |

![La tira de fechas en la app](app/concepto.webp)

**El segundo grupo de ideas** (campamento [815](../../campamentos/815-la-noche-y-el-lago.md)), una toma por renglón: la luna en el agua, la cabina del teleférico, las ventanas de noche, la pesca y el pueblo que apaga sus luces; en el remendado, además, la cena de los cinco, que quedó a la vista con el [878](../../campamentos/878-lo-que-seguia-liso.md) y ahora se ve de cerca.

| El valle | El reino | El mundo remendado | La montaña tortuga | Las islas del cielo |
|---|---|---|---|---|
| ![](grupo-2-valle.webp) | ![](grupo-2-reino.webp) | ![](grupo-2-remiendo.webp) | ![](grupo-2-tortuga.webp) | ![](grupo-2-islas.webp) |

Las patitas de los grupos 2 y 3, de cerca:

![El pescador, la cabina, la hornada y el cartero](manos.webp)

## Lo que ya está decidido
- El cielo limpio, solo con el saldo, y el letrero del prado con el vuelo de la compra ([680](../../campamentos/680-la-tele-despejada.md), [681](../../campamentos/681-el-vuelo-de-la-compra.md)). No se vuelve a preguntar.
- Los planos abiertos ([710](../../campamentos/710-la-tele-de-mas-lejos.md)): la tele no debe sentirse con un acercamiento.
- **Los recuerdos salen solos**, sin mando, dentro del valle.
- Nada flota sobre el mapa: ni menús ni tarjetas nuevas.
- Una compra nueva gana siempre, en cualquier segundo.
- En las visitas no hay cifras ni recuerdos.
- Lo que se ve existió de verdad. Si un día no tiene recuerdo, no se fabrica uno.
- Cada mapa resuelve cada escena a su manera; no vale repetir la del valle.

## Primera entrega: que se pueda ver y escoger
1. **«La cámara del tiempo»**, funcionando en la tele de la app, en los tres mapas.
2. **La parrilla de la tele**: una página con lo que pasa a lo largo de un día entero, minuto a minuto y sin repetirse en dos horas.
3. **Dos ideas propias**, ya montadas, a elegir entre las de abajo o mejores.
4. **En la app**, dos momentos de Historia dentro del mapa con la tira de fechas: la primera compra y una meta. Como boceto que se mueve; no hace falta terminarlos.

Con eso el dueño escoge. El resto se hace después.

### Correcciones a los bocetos
- **La voz.** La tele es la pantalla de la sala y habla siempre con la voz del libro. «Llegaste al primer campamento» pasa a algo como «El libro llegó al primer campamento», o solo «Primer campamento». En la app, «Tu primer campamento» lleva su otra forma para quien solo mira (`data-libro`).
- **El valle.** El letrero tapa la curva del sendero justo donde se enciende. Que el camino iluminado se vea entero, que es lo que cuenta la historia.
- **El reino.** Los pies del mago quedan detrás del muro y parece que flota. Que se le vea parado en algún sitio.
- **El remendado.** Es el mejor de los tres. «Tú» va a su tamaño, sin encogerlo: se arregla con el encuadre.
- **Las tres.** La mano que saluda tiene que saludar de verdad, no quedarse arriba quieta.

## Ideas para la parrilla
Son un comienzo. Mejorarlas, cambiarlas o traer otras.

- **Los seis cuadros, cada uno en su lugar.** La constelación en el cielo de esa noche; la torre de piedras en la laguna; la manta de añil en el telar de la abuela; el río, siguiendo el agua desde la cascada; la partitura, con el músico en el quiosco y sonando solo si el sonido está encendido.
- **«Un rato con…»** La cámara acompaña un minuto a alguien en lo que de verdad está haciendo a esa hora: el cartero en su reparto, la panadera al abrir, Puppy cuando lleva la comida, uno de los cuatro hermanos jugando. A su paso y a su altura, y lo suelta donde llega.
- **El día tiene principio y final.** Al amanecer, la primera luz baja por la montaña y el pueblo despierta casa por casa. Antes de que la tele se duerma, se apagan las ventanas una a una y la última es la de la librería.
- **El tiempo es protagonista.** Si llueve, la cámara se mete bajo el alero con los demás; con neblina, sube hasta salir de ella; en una noche despejada, se queda mirando el cielo.
- **«Hace un año».** Si hubo una compra tal día como hoy, el valle vuelve un momento a aquel día.
- **Las fiestas, desde dentro.** En una fiesta la cámara no la mira de lejos: entra, da la vuelta y sale.
- **De una escena a otra se vuela**, sin cortes y sin pasar dos veces por el mismo sitio. La cámara nunca se queda quieta del todo, y así tampoco se marca la pantalla.

## Cuidados
- Topes: 320 dibujos por cuadro y los pesos de cada mapa, también durante un viaje de fecha. No se suben.
- Los modelos se revisan en imagen y en movimiento con la lista de [LEEME](../../../valle3d/LEEME.md). Ningún oso encima de otro, manos que hacen lo que hace el oso, un solo sombrero.
- El telar, el atril y las piedras están en `galeria.js`, que no entra en la app. Llevar solo lo que haga falta y aligerado, en un archivo aparte que se baje cuando toque.
- La deriva contra el quemado se aprovechaba de que el cuadro tapaba la pantalla: ahora necesita ser continua.
- De noche se respeta el descanso, y con «ninguno» en los efectos no hay viaje: se ve el lugar, quieto.
- Sin 3D se quedan los cuadros de hoy.
- Las cuentas y los datos no cambian. La app informa y nunca recomienda.

## Cómo se trabaja
- Rama `claude/tele-historia-en-vivo`. Parte de la rama del PR #294 porque ese PR cambia la cámara y la tele; en ella no se escribe.
- El PR se abre cuando el #294 ya esté en `main`, y lleva solo lo de aquí.
- Campamentos del 800 en adelante. El 791 está reservado.
