# 902 · Lo que se arregló en las islas

La revisión que quedaba pendiente del [900](900-islas-del-cielo.md): lugar por lugar, con las herramientas de [LEEME](../../valle3d/LEEME.md) y las pruebas que ya recorrían los otros mapas. A la tripulación no se le tocó ni el aspecto ni los gestos.

| Qué se veía | Qué se hizo |
|---|---|
| Al gato de la cabaña le quedaba el torno encima | Va delante, en el borde de las tablas, y baja al pasto: `islas/mundo.js: GATO` |
| Un árbol crecía alrededor del palo de las velas | Se corrió: `SEPARA_RAICES` |
| Las flores del borde quedaban en el aire donde el suelo baja | Siguen el suelo: `islas/milpa-plano.js: alBorde` |
| El dibujo de adoquines se colaba debajo de la madera de la plaza | La plaza es de tablas y nada más: `islas/suelo-plaza.js` |
| En la parada de los barriles, el osezno metía la patita detrás del farol y el canal parecía un charco cerrado | Se corrió el osezno, y el canal llega hasta el lago: `islas/barriles-y-nubes.js` |
| Tres pinos tapaban a la maestra en la obra y en la inauguración, y al osezno en la siembra | No crecen ahí: `islas/milpa-plano.js` |
| El pasto tapaba una esquina de la tierra del huerto | El huerto, un metro más cerca del camino: `islas/mundo.js: HUERTO` |
| Tres faroles de la subida quedaban detrás de un pasamanos o de un poste | Van del otro lado del camino: `islas/postes.js: DEL_OTRO` |
| Una cabina del teleférico pasaba a 24 cm de la loma | El cable cuelga menos: `islas/teleferico.js: carro` |
| Entre las tablas y la popa de los techos con forma de casco se veía el valle por una rendija | La popa sigue la misma curva: `islas/casas.js: popa` |
| Una piedra del cerro le quedaba al pescador de sombrero, en la portada y en la tele | No se siembra: `fuente/vegetacion.js: DE_PASO` |
| Junto al arroyo se veía un triángulo café con los bordes rectos | La roca de las lomas bajas asoma rota y poco: `islas/tierra.js` |
| Al toldo rojo de la plaza le salía una punta amarilla por arriba: era el timón del techo de al lado | El timón queda por debajo de la borda: `islas/casas.js: casco` |
| En la garza y en la cascada de la orilla, la grama se veía a cuadros, con un triángulo rosado y otro amarillo | Los tonos se corren poco a poco y las flores son flores: `islas/orilla-lago.js: terron` |
| En el teléfono, el letrero de «Tú» se quedaba sin sitio cerca de la cumbre: contaba como caras los 21 puestos del barco, casi todos vacíos | Cuenta solo a quien está de verdad: `islas/ladera.js: caras` |
| En una fiesta, las velas y los toldos cambiaban de color de golpe un par de segundos después de abrir, al llegar sus piezas | Se tiñen en segundo y medio: `islas/engalana.js: tine` |
| Frente a la escuela y al salir de la bodega, los que caminaban bajaban de golpe: la loma caía medio metro en un paso | La loma baja más despacio: `islas/monte.js: monteEn` |
| En diciembre, un farol le tapaba la cara a la panadera | Un paso al lado: `islas/regateo.js` |
| En el almuerzo, el de la camisita le tapaba la cara al cartero y le rozaba al pasar | Almuerza del otro lado de la banca del quiosco: `islas/pan-de-turno.js: pueblo` |
| Los letreros de las etapas que tocan sobre el barco quedaban bajo tierra, y al recorrerlos la cámara se iba con ellos | Veintidós sitios sobre las tablas, buscados con rayos: `islas/mundo.js: LETREROS`. Los revisa `tests/la_subida.mjs` |
| El marinero que baja al prado a dar su lección se quedaba parado delante de la pista: le tapaba la cara a quien pasaba corriendo (5 a 11 segundos por vuelta, y 26 con el barrilete), y al entrar y al irse atravesaba el árbol seco | Espera a la derecha, fuera de la pista, y se acerca cuando el juego termina: `islas/lecciones.js: vaElInvitado`. Lo revisa `islas/comprobar-visita.mjs`, en los trece juegos |
| La barquilla daba un tirón al dejar cada andén: el cable pasaba de parejo a cuesta en una esquina | La esquina es una curva de tres metros: `islas/teleferico.js: asoma`. El tirón bajó de 18 a 3 m/s² |

## Qué se miró
- **Las 105 escenas de la plaza**, de día, a media llegada y ya puestas (`hojas.mjs`): nadie encima de nadie.
- **Cómo se mueven**, cuadro por cuadro (`movimiento.mjs --fino`), en las islas y en el valle: los vecinos dan lo mismo en los dos, y los tres momentos del puerto salen sin un aviso.
- **Dieciocho lugares del mapa, de día, de noche y con lluvia** (`MUNDO=islas node rincones.mjs`): con la lluvia crece la cascada, escurre el casco y la tripulación se mete bajo techo.
- **La subida entera** (`MUNDO=islas node tests/la_subida.mjs`): los 70 faroles y la cara de «Tú» se ven desde el monitor y desde el teléfono; ni el globo ni las cabinas rozan nada.
- **Por dentro** (`tests/islas_del_cielo.mjs`): las manos y los útiles de la tripulación, sus tres visitas, la orilla que llega de una vez y la cámara de cada rincón.
