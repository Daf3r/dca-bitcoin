# 864 · Los tres rincones, corregidos

Segunda vuelta a [la laguna](860-el-rincon-de-la-laguna.md), [la puerta grande](861-la-puerta-grande.md) y [el recodo cosido](862-el-recodo-cosido.md): menos peso y lo que se veía mal de cerca. Las medidas nuevas están en [863](863-lo-que-se-midio-de-los-rincones.md), y las zonas que siguen, en [865](865-el-plan-por-zonas.md).

**Decidido:** cada zona que se pule **sustituye**, no suma. El mapa completo cabe en 3.6 millones de triángulos en la portada, y el cuadro no pasa de un 10 % más con todo el pulido hecho.

## De dónde salió el peso
- **Lo que se quita, se quita de verdad.** Los árboles y las matas que un rincón reemplaza se escondían con tamaño cero, pero la tarjeta los seguía contando. `retira.js` los saca de la lista y corre los demás.
- **Lo que va pegado a una pared no hace sombra aparte.** Un pespunte, el marco de una ventana o una hoja de hiedra se dibujaban otra vez para la sombra sin que se notara. `m.pegado(() => …)` en `util.js`. `tests/sombra_ligera.mjs` cuida que no se abuse.
- **El espejo del agua** ya no repite en ningún mapa lo que no llega a verse en él: la vía, el tren, la plaza, los faroles. Antes eso se ahorraba solo en el teléfono.
- **Las nubes** llevan la mitad de caras; se ven igual.
- **Los bosques que quedan fuera del cuadro ya no se dibujan** (`fuera-de-vista.js`). Three pregunta con una esfera si una malla se ve, y la de cien metros de pinos se asomaba a la portada sin que hubiera un solo árbol dentro. Ahora se mira también su caja. Son unos 120 000 triángulos menos por mapa, con 0 píxeles distintos.
- **El labrado fino de la piedra** (`reino/pena.js`) y los guijarros del patio (`reino/suelo-puerta.js`) se calculan solo donde se ven: desde la portada, el mismo dibujo en menos tiempo.

## El valle
- **El sauce** tiene copa redonda, ramas a la vista y cada tira de su largo. Está más arriba en la ladera: el sombrero del pescador queda limpio.
- **La corriente entra a la poza** debajo de la espuma. Antes terminaba en un corte recto, en el aire.
- **La espuma de cada piedra** sale río abajo, en dos hebras y una cola. Era un anillo partido por una línea.
- **El río y la laguna** son la misma agua: de la mitad de la ladera para abajo se le ve el fondo.
- **El pasto** se dibuja a lo largo de la cuesta (`guijas.js: briznas`), también en el reino.
- **Los patitos** pasan a 29 cm de la lancha; la mamá se metía 13 cm en el casco.

## El reino
- **El asta** nace de una basa de piedra. La leña está atrás, en un cobertizo, y la casa tiene ahí una ventana.
- **Las ventanas de las torres** y las de la casa redonda van hundidas en su marco de piedra y siguen la curva. La hiedra las rodea.
- **El fuego** de los braseros se deshace en lenguas que suben, claro por dentro y rojo en la orilla. Es la misma malla con otro sombreador.
- **El canto del camino**, de la primera grada al arco, es de piedra rodada (`sin`, en `ladera.js`, dice de qué metro a qué metro la pone el rincón).
- **El ciprés** que tapaba un farol de la escalera está en la ladera, al otro lado de la casa.

## El remendado
- **La raya de la calle** son puntadas largas, delgadas y en una sola línea.
- **El suelo de la ciudad** son muros de contención de retazos, a nivel, y solo arriba, en lo plano, sus calles de mezclilla. El dibujo de antes se hacía mirando desde arriba y en la cuesta salía estirado.
- **La tela junto a la calle** es la rampa por donde los hermanos bajan de la acera. Ahora se entiende: un parche de mezclilla a medio coser, con su aguja y dos alfileres. No cambió por dónde se pisa.
- **La ribera** es un paño de yute con dobladillo: la orilla del río ya no se esfuma en el prado.
- **Las costuras del prado** se aclaran y adelgazan de lejos.
- **La puerta roja** también es un bolsillo por detrás: pespunte, un parche con su botón y una presilla.

## Para tocarlo
- `prado-cosido.js` pinta el prado y la ribera; `tela.js`, los muros de la ciudad (la rama de `T == 9`).
- El sauce se mueve en `rincon.js: SAUCE`. El barco de papel de los hermanos pasa a cuatro metros.
- Una puntada amarilla empieza por el color `0xffd862` y son 23: lo cuentan en `tests/ramas_y_hermanos.mjs`.
