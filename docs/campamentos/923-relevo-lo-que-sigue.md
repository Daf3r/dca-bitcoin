# 923 · Relevo: lo que sigue para que el valle vaya más ligero

Para quien tome los puntos 2 y 3 (abrir detrás de la foto y armar por pasos) y 5 y 6 (lo que llega tarde y el ritmo parejo). El 1, el 4 y el 7 ya están: [920](920-el-valle-no-repite-cuentas.md), [921](921-el-agua-mientras-la-camara-viaja.md) y [922](922-medir-tambien-la-tele.md).

Los nombres de abajo están en `valle3d/fuente/`. No van con número de línea porque se mueven: se buscan por nombre.

## 2 · Abrir detrás de la foto

**Lo que se sabe**
- `montar.js: compila` prepara los programas para el lienzo. El reflejo del lago se dibuja en otro sitio y pide otra versión de cada uno, y esas no se preparan: se piden a mitad del primer cuadro. Son 23 en el valle, 19 en el reino, 20 en el remendado y 14 en la tortuga.
- Aun preparado, a cada programa se le pregunta por lo suyo la primera vez que se dibuja, y esa pregunta detiene la página hasta que la tarjeta se pone al día.
- Mientras compila, `pide` sigue pintando cuadros que nadie ve, detrás de la foto.

**Lo que se probó** (`docs/campamentos/923-borrador/arranque-y-tren.patch`, que está solo en la rama `claude/optimizacion`, sobre el A): no pintar hasta `seEnsena`; quitar `checkShaderErrors` fuera de las fotos; preparar también con el destino del reflejo (`lago.getRenderTarget()`); preguntar a los programas en cuanto están listos (`estrena`); y pintar cuatro cuadros detrás de la foto y esperar a la tarjeta (`alDia`).
- En la portada del reino, las tareas de más de 90 milésimas después de enseñarse bajaron de 8–10 a 2–3. En la tele de la tortuga, de 7–10 a 3–6.
- **Lo que salió peor**: la primera tarea al quitar la foto, de 0.7 a 1.8–2 segundos. Aquí no hay tarjeta gráfica y puede ser por eso, pero no está probado.

**Condición de la coordinadora**: no entra si la primera pausa sale más larga en una computadora de verdad, y tiene que poder apagarse con una línea (por ejemplo, `?prepara=no`).

## 3 · Armar por pasos

`tests/cuentas_del_valle.mjs` dice cuántos miles de puntos se arman de una vez (la séptima cuenta de `TOPES`): entre 300 y 800. Lo grande que se vio: el tren de cerca, la visita que se viste, el mirador, la cría de la tortuga y la playa.

- **El tren está hecho en el borrador** (`tren.js: porPasos`): un generador que arma un vagón por pedazos, uno por cuadro. Si alguien lo necesita ya, se termina de una vez.
- `quien_arma.mjs`, en esa misma carpeta de la rama, dice, por el nombre de la función, quién arma más de 60 mil puntos en un paso. Va con el paquete compilado sin apretar (`minify: false` en `compilar.mjs`). **No se llegó a correr.**

## 5 · Lo que llega tarde

`tests/tele_no_crece.mjs` cuenta los programas y los materiales de la segunda vuelta de un día de tele (`TARDE`, sus topes): se midieron de 9 a 13 programas pedidos a mitad de un dibujo y de 57 a 97 materiales tirados, según el mapa. Debería ser casi cero.

- **`tapado.js: dibuja`** hace un `ShaderMaterial` y lo tira en cada pasada, y cada vez se vuelve a compilar. Guardarlo es lo primero. Antes de tocar `tapado.js` o las tomas de la tele, avisar a la coordinadora.
- Lo escondido se prepara para el lienzo, no para el reflejo ni para la sombra. Tampoco suben sus formas ni sus texturas: esperan al primer dibujo. La lluvia, la nieve, las visitas y los cohetes pasan por ahí. **Es lectura del código; falta contarlo** con esa misma prueba en el primer cuadro de lluvia, y con la entrada poco a poco de verdad.
- `C.quienes` y `C.tirados`, en `tests/cuentas.mjs`, dicen de quién es cada programa y cada material.

## 6 · El ritmo parejo

- En una pantalla de más de 120 Hz no hay tope: si el valle da 170, unos cuadros duran un refresco y otros dos. El sitio es `montar.js: pide`.
- Condición de la coordinadora: solo en pantallas de más de 120, automático según lo que aguante el equipo, con su opción para dejarlo libre. **El teléfono sigue a 30.** El dueño escoge antes, viendo la comparación.

## Trampas

- **No saltarse lo escondido.** Hay osos que se dibujan juntos con los huesos de cuerpos ocultos (`juntas`): se quedaban hasta 12 centímetros atrás. Lo que valía ese atajo por sí solo no se midió; el total bajó de 10–19 % a 1–14 %.
- **Quien escribe una matriz a mano tiene que avisar** (`matrixWorldNeedsUpdate`), o `quietas.js` no se entera. La guía, en [rendimiento.md](../rendimiento.md).
- `adelanta()` prepara la orilla en ratos de 7 milésimas, y de 4 en el teléfono. Las islas usan ese mismo trato: si cambia, hay que avisar.
- Comparar dos corridas aparte de una misma escena no sirve: dos iguales ya salen distintas. Se compara en la misma página, con el reloj parado.
- Sin tarjeta gráfica, los milisegundos no valen para juzgar el arranque ni los programas. Las cuentas, sí.
- Una toma de viaje puede salir en verde sin que la cámara se haya movido. Hay que mirar la tira.

## Cómo se corren las cuentas

```bash
MUNDO=reino DICE=1 node tests/cuentas_del_valle.mjs   # valle, reino, remiendo o tortuga; dice cada cuenta y de quién es
ENTERO=1 MUNDO=valle node tests/cuentas_del_valle.mjs # todos los momentos, la película y el Modo ambiental
MUNDO=tortuga node tests/tele_no_crece.mjs            # dos días de tele seguidos
```

Los topes no suben. Si un cambio los baja, se bajan. Un mapa nuevo entra con su línea en `TOPES`, en `TARDE` y en `expediciones.mjs`.

## Si después hay que aligerar la tarjeta

Sin medir aquí; en el orden en que se probaría: la medida del reflejo según lo que ocupa el lago en la pantalla; rehacer las sombras solo de lo que se movió; y dibujar de adelante hacia atrás lo que se tapa. Nada que cambie la textura ni el aspecto ya aprobados.
