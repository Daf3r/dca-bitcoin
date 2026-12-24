# 506 · Abrir más rápido, y la calidad que se ajusta sola

Lote 6, ideas 32 «Primero la plaza», 31 «La calidad se ajusta sola» y 19 «El valle en 3D en la tele». Nada cambia de sitio ni de forma: el valle se ve igual.

## Primero la plaza (32)
- **Se baja desde el principio.** `efectos.js`, que corre antes de pintar, ya sabe si habrá 3D: ahí mismo pide los módulos del valle, con prioridad baja. Antes no se pedían hasta tener la portada entera.
- **Se arma más rápido.** `util.js: Modelo` junta las piezas en una sola pasada y recuerda las formas y los colores que se repiten. Los vértices salen idénticos: se comparó cada geometría, 204 en la PC y 197 en el teléfono.
- **Se prepara primero lo que se ve** (`montar.js: prepara`). La tarjeta gráfica compila antes los materiales a la vista (45 programas en vez de unos 80); el valle aparece y el resto se prepara de cinco en cinco. El bosque y los animales no se dejan para después: construirlos cuesta poco y se notaría el hueco.

| Hasta ver el valle vivo | Antes | Después |
|---|---|---|
| PC, 1920 × 1080 (mediana de 5) | 3.7 s | 3.1 s |
| Teléfono, 390 × 844 con el procesador cuatro veces más lento (2 pasadas) | 13.5 s | 10.4 s |

Medido aquí, sin tarjeta gráfica y con el dibujo apagado: vale la diferencia, no el número. El saldo aparece unos 30 ms más tarde, porque ahora comparte la red con el valle.

## La calidad se ajusta sola (31)
- `valle3d/fuente/ajuste.js` tiene cuatro niveles para la PC y cuatro para el teléfono: resolución, cada cuántos cuadros se refrescan el espejo y las sombras, y desde qué distancia una pieza va con lo justo.
- **Baja** si no llega a 42 cuadros por segundo (26 en el teléfono) y **vuelve a subir** tras 30 segundos holgados. Si al subir vuelve a costar, espera el triple antes de intentarlo otra vez, hasta 15 minutos. Si bajar no sirvió de nada, regresa: el freno no era el dibujo.
- El nivel se recuerda en el aparato (`libro.calidad`), para no empezar cada vez desde arriba. «Medir este aparato» lo dice.
- No mide los primeros 5 segundos, ni en la ventanita, ni con una cámara guiada, ni en las fotos.

## La tele (19)
Ya estaba: el modo TV lleva el valle vivo desde el [495](495-el-modo-tv-en-3d.md). Lo que gana aquí es la calidad automática, que en una tele es lo que decide si va fluido. **Falta probarlo en la tele de la sala**: eso solo puede hacerlo el dueño.

## Lo que muerde
- El cambio de nivel se aplica al empezar un cuadro (`otroNivel`): cambiar el tamaño del lienzo después de pintar deja un cuadro en blanco.
- Si `Modelo` guarda formas, hay que soltarlas al terminar (`olvida()`): si no, se quedan en la memoria.
- Prueba: `tests/calidad_sola.mjs`.
