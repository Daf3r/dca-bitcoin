# 645 · De una escena a otra, sin rozarse

**De la lista del [640](640-que-se-mueve-y-como.md):** los que se rozan al cambiar de escena (11), los brincos de la orilla (12), los saltitos de los oseznos (13) y quien baja desde muy alto (20). Además, lo que el [641](641-los-osos-con-peso.md) dejó a medias: la plaza patinaba 29 %.

## Medido
| | Antes del lote | Ahora |
|---|---|---|
| Avisos en los 120 cambios de escena que de verdad da el calendario en dos años | 241, en 40 cambios | **Ninguno** |
| El peor de ellos | Un cuerpo 97 cm dentro de otro | Una osezna que sube 28 cm de golpe al salir del agua, según cómo caigan los tiempos. Arreglado en el [649](649-el-cierre-con-el-pueblo-nuevo.md) |
| El pie que apoya resbala: plaza, posada, desfile | 52, 52 y 46 % | **15, 15 y 9 %** |
| Decidir por dónde va cada quien | De 10 a 325 ms de un tirón | Por ratitos de 5 ms |
| Los tres de la orilla, la cabeza | Saltos de 32 cm al llegar | 11 a 19 cm, solo al irse de noche. En el [649](649-el-cierre-con-el-pueblo-nuevo.md), 11 a 13 |
| El farolero al echarse en su llanta | La cabeza saltaba 1.6 m | Se va recostando |

## Qué hace ahora quien cambia de escena
- **Espera su turno.** Mira el camino de todos, también el de quien aún no sale o ya llegó. El de más adentro entra primero, y quien no cabe sale antes, después o por la otra calle.
- **Prueba varios órdenes** (primero los de cerca, primero los de lejos, de un lado a otro) y se queda con el que tiene menos cruces.
- **Quien cambia de tarea sin moverse espera** a que se aparte el que tiene pegado: si no, al voltear le metía la cara.
- **El saludo es un poco antes.** Levanta la patita cuando ve venir al otro y ya la bajó al cruzarse. Si lleva a alguien pegado, solo se miran: la patita le daba en la cabeza al de al lado.
- **Dos que estaban pegados no se van a la vez** (bajo el mismo paraguas): sale uno y, un segundo después, el otro.
- **En el puente nadie se hace a un lado**, y de la laguna se sale por donde hay menos fondo.
- **Quien está recostado se endereza para salir** y se va echando al llegar.
- **Los pasos a un lado tienen tope.** Si se suman varios, se encogen: mejor pasar rozando que salir disparado. En un aparato muy lento, que no alcance a probar todos los órdenes, es lo peor que se ve.
- **Dos segundos y medio de más antes de que salgan**: ahí se decide todo, un poquito en cada cuadro, mientras cada quien sigue en lo suyo. No se nota y la pantalla no se traba.

**Al correr hay vuelo.** Los oseznos corrían con las dos patas a ras del suelo y parecía que patinaban. Ahora hay un momento con las dos en el aire.

**En la orilla** los tres vienen un poco más despacio, con brincos más bajos. Si llegan a medio brinco, primero caen y después celebran. De noche, el que se sienta a la derecha ya no le roza la cabeza a «Tú» al irse.

## Nadie le tapa la cara a otro
La medida de los roces no veía esto: dos osos a dos metros no se tocan, pero desde la plaza uno queda detrás del otro. `node valle3d/caras.mjs` lo cuenta: pone cada escena, la mira un minuto desde la portada y la plaza (a 1920 y a 390) y desde cerca, y dice cuánta cara de cada quien queda detrás de otro. Avisa si pasa de un tercio más de cinco segundos seguidos.

| | Antes | Ahora |
|---|---|---|
| Escenas con alguna cara tapada, de 98 | 46 | **0** |
| Casos | 74 | **0** |
| Tapados el minuto entero | 22 | **0** |

- **Se movió a la gente, no a la escena**: uno a tres pasos a un lado, en unas cuarenta. El cartero de la mejenga ya no está delante de la panadera; el que barre se fue al claro entre los dos puestos; el de la boda, al lado de la fuente.
- **Los del desfile, al acabar,** se ponen uno al lado del otro y de cara a la plaza. Antes esperaban en fila india junto a la maceta.
- **Las sombrillas de la lluvia** van un poco ladeadas, para que el palo no cruce la cara.
- **Quien está en alto** (una escalera, un andamio) también cuenta: si le tapan lo que lo sostiene, parece subido en el hombro del de adelante. En los adornos de agosto pasaba con el cartero y el globero. La escalera es ahora una de tijera baja, con su tablita y los peldaños hacia la plaza; la de antes le atravesaba el cuerpo.
- **El cartero de todos los días** se detiene donde no tapa al globero, y su vuelta pasa un poco más afuera.
- **La escoba** parecía un pincel: las patitas tapaban casi todo el palo. Ahora la cabeza es más baja y una cuarta parte más ancha, el palo se ve y su punta ya no llega a la cara.
- **A propósito se tapan** las filas que pasan (el desfile, las palmas, los farolitos, la Calabiuza), la abuela que reparte de casa en casa, la que mece la hamaca y la panadera bajo el toldo de su puesto. Van apuntados en `APOSTA`, con su porqué. Quien baila da vueltas y no llega a los cinco segundos.
- **No va en el CI**: necesita pintar cada escena y son unos 15 segundos por cada una. Se pasa a mano al mover a alguien, con el nombre de su escena.

## Las 91 escenas, en imagen
Cada fila es una escena en el valle de verdad: dos momentos de la llegada, andando desde un día cualquiera, y tres ya puesta. Las saca `node valle3d/hojas.mjs <carpeta>`.

**1.** abuelos, adorna, ahuachapan, almuerzo, amanece, amistad, anden, aniversario, antorcha, apagon.

![Hoja 1](../pulido-visual/645/plaza-01.webp)

**2.** arbol, atolada, baile, barquitos, bienvenida, boda, cafe, calabiuza, canicula, capsula.

![Hoja 2](../pulido-visual/645/plaza-02.webp)

**3.** carpa, cartas, cena, charcos, chubasco, cine, clases, compras, concurso, cosecha.

![Hoja 3](../pulido-visual/645/plaza-03.webp)

**4.** cruz, cuelga, cuentos, cumple, desfile, despedida, difuntos, doce, domingo, dulces.

![Hoja 4](../pulido-visual/645/plaza-04.webp)

**5.** elotes, ensayo, estrena, farolitos, finde, fogata, fotografo, fresca, funcion, genesis.

![Hoja 5](../pulido-visual/645/plaza-05.webp)

**6.** globos, gloria, guarda, guardan, heroe, inaugura, lectura, limpia, lluvia, luna.

![Hoja 6](../pulido-visual/645/plaza-06.webp)

**7.** maestro, mananitas, mangos, mejenga, mercado, mide, misa, moneda, musicos, noche.

![Hoja 7](../pulido-visual/645/plaza-07.webp)

**8.** obra, padre, paletero, palmas, patria, pinata, pinta, pizarra, pizza, playa.

![Hoja 8](../pulido-visual/645/plaza-08.webp)

**9.** posada, pupusas, ramos, recalentado, reparte, retrato, siembra, siesta, silencio, sombra.

![Hoja 9](../pulido-visual/645/plaza-09.webp)

**10.** sombreros, tamales, telescopio, trompo, velitas, visten, vistiendose, voceador.

![Hoja 10](../pulido-visual/645/plaza-10.webp)

## Lo que se dejó y por qué
- **El que sale a veces** es la osezna saliendo de la laguna: subía 28 cm en una décima porque la orilla ahí es empinada. Desde el [649](649-el-cierre-con-el-pueblo-nuevo.md) sube 11.
- **Los clavados no cuentan como salto.** La medida no mira la subida y la bajada dentro de la laguna (de 36 a 46 en x y de 94 a 101 en z): los oseznos se echan al agua a propósito. Fuera de ahí, sí.
- **La medida perdona** un roce de patita de menos de 25 cm y lo que pasa detrás de las casas, donde nadie lo ve. Se ha pasado dos veces, repartida en tres y en cuatro partes, porque el orden cambia los tiempos.
- **Los que se tocan ya puestos** se abrazan (la medianoche), bailan (la boda, el aniversario) o comparten paraguas. Son así a propósito.
- **El pisotón de los oseznos** (11 a 18 cm en la medida fina) es el pie que pisa y se para: ver el 641.
- **La primera vez que sale una escena** hay un cuadro de 20 a 180 ms, lo que cuesta armar sus cosas. Ya pasaba, y no se repite.

## Cómo se comprueba
- `node valle3d/movimiento.mjs --reales 1/4` mide los cambios de escena del calendario, una parte de cuatro. Con nombres detrás, solo los de esas escenas. **Esta es la medida que manda**: `--seguidos` encadena escenas que nunca van juntas.
- `node valle3d/movimiento.mjs --parte 1/4`, las 91 escenas repartidas.
- `node valle3d/caras.mjs [escena …]`, quién le tapa la cara a quién. Con `--fotos carpeta`, la imagen de cada caso.
- **`tests/como_se_mueven.mjs`** corre en el CI: falla si la plaza patina más de 20 %, si la cara deja de ir por delante o si alguien vuelve a encimarse en los cambios más difíciles.
- Para quien añada vecinos: nada cambió de nombre. `globalThis.DE_CORRIDO = true` decide todo en el primer cuadro; lo usan las herramientas para medir siempre lo mismo.
