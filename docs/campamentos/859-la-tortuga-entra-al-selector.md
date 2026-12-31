# 859 · La tortuga entra al selector

Lote 31, cierre. El dueño la aprobó el 31 de diciembre de 2026. Ya se escoge en «Tu cuenta» → Apariencia, y la tele nueva la recorre como a los otros tres. El valle de siempre sigue siendo el primero: a nadie se le cambia el mapa.

## Encenderla
- `app/static/mapa.js`: sin `obra: true`, y `desde` en el día en que entra a `main`. Ahí empiezan sus propias paradas.
- `app/static/cambios.js`: su novedad, arriba. Son cuatro frases y caben enteras también con el teléfono acostado (844 × 390); seis no cabían.
- Las pruebas que contaban tres mapas cuentan cuatro.

## La tele, en la tortuga
Se unió con la tele en vivo (800 a 816). Lo que hacía falta aquí:

| Qué | Dónde |
|---|---|
| Sus lugares: la torre del reloj, las dos casas que despiertan, por dónde se duerme el pueblo y dónde sale la luna | `tortuga/tomas-lugares.js` |
| La canción se cuenta **cuando la plaza cocina**, como en el reino: a las demás horas sus vecinos andan con las manos ocupadas. La cámara entra por la plaza; por entre la gente, la panadera tapaba la cara de quien toca | `tele-parrilla.js`, `CANCION` |
| Las ventanas redondas también se abren: cortina, luz y la sombra de quien vive ahí. Eran las únicas que no | `ventanas-vivas.js`, `casas.js: ojo` |
| **Cada ventana redonda se enciende entera.** Algunas salían mitad amarillas y mitad verdes | `tortuga/luz-propia.js: pareja` |
| Sus cuatro noches de fiesta tienen nombre corto en el cielo | `director-tele.js: CORTO` |
| El letrero del prado, en su otro claro, cabe entero en una ventana de 800 × 450: la arena sube 15 cm al pie de su último poste | `tortuga/suelo-suyo.js: alCosta` |

![Las tomas de la tele en la tortuga](../pulido-visual/mapa-tortuga/mas-pro/41-las-tomas-de-la-tele.jpg)

## Lo que se encontró
**Las tortugas que anidan dejaban algo en memoria cada vez que volvían.** Cada visita hacía su malla de nuevo, y la versión de lejos de la anterior se quedaba en la tarjeta. En un día no se nota; con la tele abierta una semana, sí. Ahora se guarda la misma tortuga y vuelve a salir (`anidan.js: enCarne`). Lo encontró `tele_no_crece` con `MUNDO=tortuga`.

**Al bajar del 69 % al 64 %, «Tú» parecía brincar.** Junto al mirador de la perla se hace metro y medio a un lado para que se le vea, y lo hacía en tres metros de camino. Ahora empieza cinco metros antes, siempre sobre el descanso (`suelo-suyo.js: seAparta`). Lo encontró `subida_3d`, que ya mira los cuatro mapas.

**El vuelo a la cumbre pasaba por dentro de los abanicos morados**, y de pie el asiento quedaba detrás de ellos. No se veían porque la cámara no pinta lo que tiene pegado. Ahora se acerca antes de dar la vuelta y pasa por delante; de pie se sienta tres metros más cerca, con la vista más abierta, y caben los cinco (`otra-orilla.js: vuelo, asiento`). Lo encontró `la_subida` con la regla del [866](866-la-cumbre-sin-capucha.md), que llegó con `main`.

## Qué se midió
Con `MUNDO=tortuga`: `tomas_tele`, `tele_en_vivo`, `director_camara`, `cuotas_tele`, `cielo_tele`, `tele_no_crece`, `tele_3d`, `hermanos_tele`, `reyes_en_la_tele` y `un_solo_motor`, todas bien. También `la_subida`, `subida_3d`, `los_paseos`, `los_cinco_juntos`, `los_diez_reino`, `los_tres_hermanos`, `plaza_sin_taparse`, `la_foto_fija` y las que recorren los cuatro mapas. Y un día entero de tele en imagen, de 5:00 a 22:30, un cuadro cada media hora (`valle3d/un-dia.mjs`): nadie encimado y ninguna cara tapada. Lo más que se midió en su tele son 284 dibujos, de 320 (`tomas_tele`). Ningún tope subió.

## Lo que sigue pendiente
- **Los avisos de las que anidan y de las noches especiales** están escritos (`anidan-tele.js`, `noches-tele.js`) y sin conectar a la tele. Sería algo nuevo en pantalla: va cuando el dueño lo vea.
- **El paseo bajo el agua**, aprobado para después ([855](855-el-paseo-bajo-el-agua.md)), y **su propio tren**, que falta proponer.
- Dos detalles que se miden y no se ven: al entregar su tazón, un pie del osezno baja 4 cm de golpe donde la piedra de la plaza cambia de alto; y en el almuerzo, la patita del más chico le roza el hocico (2 cm, menos de dos décimas de segundo).
