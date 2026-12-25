# 630 · El plano del pueblo que crece

Lote 18, la primera parte de la idea 56. Lo que llega está aprobado en [los bocetos](../pulido-visual/montana-siguiente/LEEME.md); aquí va dónde cabe y por qué.

- [La portada a 1920, el teléfono, la calle nueva y la maqueta, con el pueblo lleno](../pulido-visual/pueblo-crece/630-plano.webp)
- [El mapa: las casas de hoy, las nuevas y, en rojo, todo lo que pisan las 92 escenas de la plaza](../pulido-visual/pueblo-crece/630-mapa.webp)

## Lo que se midió
- **Ninguna escena de la plaza pasa de x = −61.** Se corrieron los 92 momentos, 75 segundos cada uno: el que más se acerca va por el carril de detrás de la iglesia. Todo lo que queda al
  poniente está libre, así que los vecinos nuevos viven ahí y no hay forma de que caigan encima de los de hoy.
- **Desde la portada no se ve ese lado**, ni a 1920 ni en el teléfono: la iglesia es la orilla del cuadro. De ahí se ven los tejados de las filas de atrás, la antena y la torre. Por eso la
  calle nueva necesita su propia vista.
- **Pesa poco**: el pueblo lleno, con las casas en una sola malla, dibuja 278 llamadas en la portada y 236 en el teléfono (hoy, 272 y 230). El tope es 320.

## Qué se corrigió de los bocetos
| Casa | Antes | Ahora | Por qué |
|---|---|---|---|
| Floristería, relojería y clínica | En fila recta, en z 90 | Siguen la curva de la calle, giradas hacia ella | El lote 17 redondea la plaza y la sigue en una calle; la clínica se salía de la maqueta |
| Una casa de la fila de arriba | −60.5, 45.5 | Quitada | Estaba encima de la casita de los boletos del andén (543) |
| La última de la derecha | −28, 46 | Quitada | Quedaba a caballo en la ladera, con 2.9 m de desnivel |
| La antena de la radio | 11.4 m | 8.6 m | El globo (562) pasa a 13 m por ahí mismo |
| Los tejados | Todos de barro | Barro y café, alternados | Juntos se leían como una pared roja desde la portada |

## Dónde va cada cosa
- **La calle nueva**, de la torre de la iglesia hacia el lago: heladería (−71.5, 97.5), floristería (−82.4, 91), relojería (−89.4, 94) y clínica (−96.4, 95.6). El cuartel (−88.4, 75), detrás.
- **La fila de en medio** (z 55 a 58): costurera (−64.5), carpintería (−55.6), la familia (−32) y la radio (−21), con cuatro casas entre ellas. Frente a la grada de la estación queda un paso
  de 2.6 m para quien llega en tren.
- **La fila de arriba** (z 46), cinco casas entre el cafetal y el puente. El cafetal pierde solo las matas que pisa cada casa, y solo cuando esa casa ya llegó.
- **El árbol de los años** (−66, 107), entre la heladería y la torre: a los diez años le da sombra a la calle.
- **Las obras de cada seis paradas**, que el pueblo no tenía: el palomar (−33, 77.5; asoma sobre la panadería, así que la primera se ve desde la portada), el horno comunal (−78, 96.5), el
  pozo (−88.5, 111.5), los juegos de los oseznos (−82, 119), la pérgola de veraneras (−97, 110.5) y los caballitos (−81.5, 105.5).

## Cómo se decide qué hay cada día
Una sola función (`app/static/pueblo-crece.js`) recibe las compras y una fecha, y dice cómo está el pueblo ese día. No se guarda nada.
- **Cuándo llega cada uno**: el día en que el saldo cruzó su etapa por primera vez, pero nunca antes del estreno ni a menos de siete días del anterior. Así lo ya cruzado llega de uno en uno.
- **Lo que sigue se ve levantar**: el siguiente lote tiene sus estacas y un letrero con el dibujo del oficio, y la obra sube por partes conforme se avanza hacia esa etapa. Se sabe quién viene
  sin una sola cifra.
- **Un día viejo enseña el pueblo de ese día**: la película, «Antes y hoy», el diario y la foto pasan su fecha a la misma función.
- **Las visitas, la entrada y la cubierta de privacidad** no la llaman: ahí el pueblo es el de antes de crecer, con sus árboles y su cafetal.
