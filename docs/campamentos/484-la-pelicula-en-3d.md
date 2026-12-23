# 484 · La película del ascenso, en 3D

Idea 9 de [la próxima versión](../proxima-version.md). Con el valle en 3D puesto, «Ver la película» y «Ver ese día» se ven con el valle de verdad: la cámara empieza en la
plaza el día de la primera compra, sube al lado de «Tú» mientras el camino se enciende y, al final, se abre hasta ver la montaña entera, hoy y a la hora de ahora.

Sin el 3D (o con efectos «esenciales» o «ninguno», la tele y el ahorro de datos) sigue la película del [23](23-tu-camino-otra-vez.md), igual que siempre.

## Qué se conserva
Es el mismo diálogo y lo sigue llevando `pelicula.js`: el saldo y lo que pasó cada día, el deslizador, la pausa, «Ver ese día» detenida en su fecha, las dos voces y el foco
al cerrar. Lo único que cambia es quién dibuja (`pelicula-3d.js`, que se pide al abrir) y con qué reloj.

## Cuánto dura
**34 segundos**: 4 en la plaza, 23 de camino y 7 en que la cámara se abre. El dibujo dura 15; aquí hay que darle tiempo a la cámara y a la luz. Las cuentas están en
`pelicula-3d-cuentas.js: pista` y se prueban sin navegador.

- **Los días** pasan parejos, con un arranque y un freno suaves. El deslizador pregunta al revés: a cada día, su momento. El primer día es la plaza y hoy es la montaña entera.
- **La luz** no es la de cada día (serían cientos de amaneceres): el sol cruza el cielo una o dos veces, desde un amanecer hasta la hora de ahora. La noche pasa casi el doble
  de rápido, porque de noche se ve menos. Nunca corre más de tres horas y media por segundo.

## La cámara (`valle3d/fuente/pelicula.js`)
- **Va por delante de la ladera**, donde ningún pino la tapa, y sigue el centro del camino en 16 metros a la redonda: por eso no da bandazos en las curvas.
- **Cambia de lado en la cabaña y en la torre** (`GIRO`): llega por la derecha y sale por la izquierda. Así «Tú» las tapa solo un momento.
- **El primer día él espera a 3.4 m de la salida**: en la salida misma, el farol de la plaza le quedaba delante.
- De pie, el encuadre es otro: más abierto, para que se vea el camino que lleva y el que falta.
- Todo llega poco a poco (`montar.js: rueda`): el módulo dice dónde toca estar, y el valle se acerca. Al mover el deslizador se acerca más deprisa, pero tampoco salta. Si una
  compra lo manda lejos, camina a 11 metros por segundo como mucho.
- Acaba justo en la portada de la app: al cerrar, no hay ningún salto.

## Lo que se nota al subir
- **Los campamentos.** La bandera de la cabaña y la de la torre esperan al pie de su asta. Al llegar «Tú» suben, se encienden las ventanas y saltan unas chispas. La de la cumbre
  está izada desde el principio: es la meta. Fuera de la película, todas arriba, como siempre (`U.uIza`).
- **Las etapas**: chispas pequeñas en su señal del camino. Sin letreros encima: lo que pasó se lee arriba, junto al saldo.
- **La próxima parada** (la carpa) no estaba todavía: aparece cuando la cámara se abre.
- **El año**: las flores de febrero, la milpa, la nieve de la cumbre y la Navidad, cada cosa en su mes (`dia-3d.js: otroDia`, que no toca la fecha de la app). La lluvia de cada
  día no: cambiaría varias veces por segundo.
- **La plaza** del principio es la de aquel día; la del final, la de hoy.

## Si algo falla
Si el 3D se apaga a mitad, `mudar` avisa (`alApagar`) y la película sigue con el dibujo, en el mismo día. Si el módulo no llega, también.

Prueba: `tests/pelicula_3d.mjs` (el reloj; «Tú» dentro de la foto y la cámara sin tirones de principio a fin, a lo ancho y de pie; y el diálogo entero en la app). El reloj del
navegador va a mano: los 34 segundos se miran cuadro por cuadro sin esperarlos. Falta verla en una pantalla con GPU: aquí se pinta por software.
