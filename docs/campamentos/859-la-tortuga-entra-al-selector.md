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
| El letrero del prado, en su otro claro, cabe entero en una ventana de 800 × 450: ahí la arena sube a 1.02 m, como en los otros mapas, con una duna baja al pie de su último poste | `tortuga/suelo-suyo.js: alCosta`, `alPoste` |

![Las tomas de la tele en la tortuga](../pulido-visual/mapa-tortuga/mas-pro/41-las-tomas-de-la-tele.jpg)

## Lo que se encontró
**Las tortugas que anidan dejaban algo en memoria cada vez que volvían.** Cada visita hacía su malla de nuevo, y la versión de lejos de la anterior se quedaba en la tarjeta. En un día no se nota; con la tele abierta una semana, sí. Ahora se guarda la misma tortuga y vuelve a salir (`anidan.js: enCarne`). Lo encontró `tele_no_crece` con `MUNDO=tortuga`.

**El letrero se salía por un pelo, y solo a ratos.** La cámara de la portada se mece hasta 90 cm a los lados y 25 de alto, en ciclos de casi un minuto, y el pie del letrero sube y baja con ella. `cielo_tele` lo miraba en un solo instante: unas veces cabía y otras no. Ahora lo mide en lo peor del vaivén y en los tres claros donde se puede plantar (`montar.js: orillas`). En el otro claro de la tortuga la arena subió unos 25 cm ([antes y ahora](../pulido-visual/mapa-tortuga/mas-pro/43-el-pie-del-letrero.jpg)). A 800 × 450, y con el tope en 98.5 % del alto, al claro más justo le sobra 0.57 % en la tortuga, 0.53 % en el valle y el reino, y 2.59 % en el remendado.

**Al bajar del 69 % al 64 %, «Tú» parecía brincar.** Junto al mirador de la perla se hace metro y medio a un lado para que se le vea, y lo hacía en tres metros de camino. Ahora empieza cinco metros antes, siempre sobre el descanso (`suelo-suyo.js: seAparta`). Lo encontró `subida_3d`, que ya mira los cuatro mapas.

**El vuelo a la cumbre pasaba por dentro de los abanicos morados**, y de pie el asiento quedaba detrás de ellos. No se veían porque la cámara no pinta lo que tiene pegado. Ahora se acerca antes de dar la vuelta y pasa por delante; de pie se sienta tres metros más cerca, con la vista más abierta, y caben los cinco (`otra-orilla.js: vuelo, asiento`). Lo encontró `la_subida` con la regla del [866](866-la-cumbre-sin-capucha.md), que llegó con `main`.

## Lo que cambia en los otros tres mapas
Son los roces del [857](857-nadie-metido-en-nada.md), los mismos en el valle, el reino y el remendado ([antes y ahora](../pulido-visual/mapa-tortuga/mas-pro/42-lo-que-cambia-en-los-otros-mapas.jpg)). Se comparó `main` con la rama en todos los momentos, con diciembre y sin él: cada vecino, cada hueso y cada objeto. **Nada más se mueve**, y los tres hermanos, Puppy y el más chico hacen lo mismo en 78 días mirados cada cinco segundos.

| Cuándo | Quién | Cuánto |
|---|---|---|
| Diciembre, de día | El de los globos | Dos metros y medio atrás |
| Los domingos, en la pizarra | La panadera | 80 cm adelante |
| Agosto, los adornos | La escalera, el cartero y la panadera; el músico | Medio metro a la izquierda; tres metros adelante |
| 14 y 15 de septiembre, y 1 de octubre | El músico | Dos pasos adelante |
| 3 de mayo, y las noches que se va la luz (también al volver) | El músico | Sale del borde de la fuente y toca detrás |

Al repasarlos de cerca salieron estas cosas, ya corregidas:
- **La maestra le tapaba la cara a la panadera** en la pizarra, y **la panadera, la escalera al cartero** en agosto. Las dos venían del primer arreglo: lo vio `caras.mjs`, que en esas escenas sale limpio en los cuatro mapas.
- **El osezno le pasaba por dentro al músico en agosto**, en su vuelta a la fuente: dos pasos adelante quedaba justo en su camino. A tres metros, ni la cuerda ni el osezno lo tocan. Lo encontró `movimiento.mjs --fino`, que da lo mismo que `main` en las 121 escenas de los otros tres mapas.
- En la tortuga, el 3 de mayo, la maestra le tapaba media cara a la de los cocos en el teléfono, y la mano del de los globos le entraba en la cabeza (`tortuga/fiestas-arrecife.js: cruz`).
- En la tortuga, por tener vecinos más bajitos, siete escenas dejaban una cara tapada desde alguna cámara: la pelota de los domingos (todo el partido), la clase, los mangos, los músicos, el árbol, la piñata y el día de los abuelos. Se corrió a uno un paso en cada una; en la de los abuelos, además, el pescador ya no le roza la cabeza al lanchero (`fiestas-arrecife.js`, `guiones-arrecife.js: marea`).
- En el remendado, el 15 de septiembre, el del escudo pasaba con su banderita a 33 cm de la del osezno, y el mínimo son 50. Ahora lo rodea a más de un metro (`remiendo/los-diez.js: turnos`, `ancho`).
- El farolero les cede el paso a los hermanos solo en la tortuga, así que eso vive en `tortuga/compania.js`: el archivo de Puppy de los otros tres vuelve a pesar lo mismo que en `main`.

También cambia en los cuatro mapas el cuaderno de avistamientos, que ahora solo se mira ([853](853-las-tortugas-del-cuaderno.md)).

## Qué se midió
Con `MUNDO=tortuga`: `tomas_tele`, `tele_en_vivo`, `director_camara`, `cuotas_tele`, `cielo_tele`, `tele_no_crece`, `tele_3d`, `hermanos_tele`, `reyes_en_la_tele` y `un_solo_motor`, todas bien. También `la_subida`, `subida_3d`, `los_paseos`, `los_cinco_juntos`, `los_diez_reino`, `los_tres_hermanos`, `plaza_sin_taparse`, `la_foto_fija` y las que recorren los cuatro mapas. Y un día entero de tele en imagen, de 5:00 a 22:30, un cuadro cada media hora (`valle3d/un-dia.mjs`): nadie encimado y ninguna cara tapada. Lo más que se midió en su tele son 284 dibujos, de 320 (`tomas_tele`). Ningún tope subió.

## Lo que sigue pendiente
- **Los avisos de las que anidan y de las noches especiales** están escritos (`anidan-tele.js`, `noches-tele.js`) y sin conectar a la tele. Sería algo nuevo en pantalla: va cuando el dueño lo vea.
- **El paseo bajo el agua**, aprobado para después ([855](855-el-paseo-bajo-el-agua.md)), y **su propio tren**, que falta proponer.
- Dos detalles que se miden y no se ven: al entregar su tazón, un pie del osezno baja 4 cm de golpe donde la piedra de la plaza cambia de alto; y en el almuerzo, la patita del más chico le roza el hocico (2 cm, menos de dos décimas de segundo).
- En la playa, vista de lejos, la panadera deja detrás al de los globos unos 14 segundos cuando se acerca a su sombra. Su código es el de los cuatro mapas, así que no se tocó.
