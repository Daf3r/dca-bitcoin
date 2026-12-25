# 648 · De la entrada al valle

No venía en la lista del [640](640-que-se-mueve-y-como.md): salió al mirar cuadro por cuadro los dos pasos que quedaban, de la entrada a la app y de la foto de espera al valle en 3D.

| Qué se veía | Antes | Ahora |
|---|---|---|
| Al acabar el paseo del portón | otra montaña de golpe | la misma foto con la que abre la app |
| El primer cuadro de la app | a veces, un fondo celeste vacío (la foto aún no estaba) | la foto, ya bajada |
| Los letreros del valle («10M», «Tú», la parada) al llegar el 3D | de golpe, sobre la foto | se funden con el valle, en 0.9 s |

Entrar tarda lo mismo: el portón sigue en 1.25 s y una tecla o un toque lo saltan.

![En el teléfono, del portón a la app: antes y ahora](../pulido-visual/648/del-porton-a-la-app.webp)

Las cifras de la imagen son del libro de prueba.

## Cómo va
- **El portón** (`porton.js`): en los últimos 0.4 s, la foto de espera de la app se funde sobre el paseo, en el mismo sitio que tendrá allí (`.pt-llega`). Sale de las mismas reglas que `#montana`, así que la hora y la estación siempre coinciden. La hoja del formulario sigue bajando por delante.
- **La foto se pide con la sesión ya abierta**, mientras giran las hojas: antes no se sirve, y así debe seguir. Si no llega a tiempo, se entra como siempre.
- **Solo si el aparato va a ver el valle en 3D** (`efectos.js: enTresD`, la misma pregunta que se hace la app). Con el dibujo, la app abre con su silueta y el paso queda como estaba.
- **Los letreros** llevan la animación `v3-asoma`. También se funden al volver de un viaje.

## Lo que muerde
- **El fundido entre páginas del navegador (`@view-transition`) se probó y se quitó.** Es más corto de escribir, pero a 1920, sin tarjeta gráfica, dejó la pantalla en blanco más de un segundo en 1 de cada 12 entradas. Con el código de antes, ninguna de 12; con el de ahora, tampoco, ni en el monitor ni en el teléfono.
- **Si la pantalla de la app cambia de alto** (la barra con el teléfono acostado), `.pt-llega` cambia con ella. `tests/porton.mjs` compara las dos cajas y las dos fotos a 1920, 390 y 844×390.

## La medida en 3D, a 1920
Se comparó todo el lote con `main`. Las llamadas de dibujo son las mismas (282, 276 y 260 en tres momentos) y mover la plaza cuesta 0.09 ms por cuadro en vez de 0.06. Falta repetirla con los vecinos del lote 18.
