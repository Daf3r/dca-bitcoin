# 732 · La cocina de Puppy

La sopa que les sube a los tres la cocina antes en la plaza, junto a la ceiba, en `[-31, 103.6]`.

![La cocina en el valle](../pulido-visual/el-peluche/cocina.webp)

| Mapa | Hora | En lugar de |
|---|---|---|
| Valle y reino | 17:45 a 18:45. En época de lluvia, desde que se secan los charcos, hacia las 18:30 | Las pupusas, que siguen después |
| Mundo remendado | 17:00 a 17:45 | La rasgadura, que ahora sale de 16:30 a 17:00. A las 17:45 salen los faroles y a las 18:00 manda el martillo |

Es el momento `cocina` de la plaza, y lo decide `hermanos-3d.js: conEllos`: solo hay cocina los días en que hay cena.

## Qué pasa
1. **La cocina ya está puesta** cuando él llega con el uniforme y la olla en brazos. Se sube a su cajón, la asienta y revuelve.
2. **La primera ronda es seguida**: el osezno, la osezna y la abuela dejan su sitio, le dan su tazón, él lo llena con dos cucharones y se lo devuelve en la patita. Vuelven a su sitio y comen.
3. **Después, uno por minuto**, así que en cualquier momento de la hora hay alguien comiendo y cada tanto alguien que va por más.
4. **Al acabar** recoge la olla y se la lleva en brazos hasta perderse de vista. La cocina se guarda cuando ya no se la mira.

- **Todo sale del reloj**: a la misma hora le toca al mismo, y quien abra la app a la mitad los encuentra a la mitad. Los turnos, en `peluche-cocina.js: turnos`.
- **Los que esa tarde ya andaban por ahí siguen con lo suyo**: el cartero, la maestra y el músico. Al de los globos se le corre un poco para que la abuela no lo tape, y en diciembre se queda en su sitio de diciembre, porque en el otro está el portal (`enDiciembre`). La maestra, un paso a la izquierda: desde el teléfono le tapaba la cara al cartero.
- **La panadera**, un paso a la izquierda de su puerta: detrás del gorro no se le veía la cara. Desde la cámara de la app, en teléfono y en monitor, el gorro le tapa menos del 15 %.
- **La osezna pide desde un lado**, para que se vea la entrega a la abuela.

## En diciembre
Del 1 de diciembre al 6 de enero solo el remendado tiene cocina: en el valle y en el reino, a esa hora la plaza está en otra cosa. El portal le tapaba la cara a la abuela y a la osezna, vistas desde la portada en el monitor. Por eso, con el portal puesto (`peluche-lugares.js: COCINA.diciembre`):

- la **osezna** come y pide del lado de su hermano;
- la **abuela** se arrima al carrito, en el hueco que queda antes del portal;
- el **cartero** se va al otro lado del portal, donde no lo tapan ni él ni los faroles.

![La cocina de diciembre desde la portada, en el monitor y en el teléfono](../pulido-visual/el-peluche/cocina-diciembre.webp)

| Reino | Mundo remendado |
|---|---|
| ![](../pulido-visual/el-peluche/cocina-reino.webp) | ![](../pulido-visual/el-peluche/cocina-remiendo.webp) |

## Lo que aprendió el motor de la plaza (`momentos.js`)
- **`suya`**: la cocina ya está puesta cuando llega su dueño y espera a que se baje de ella; lo que traiga en brazos se lo lleva.
- **`guarda`**: lo que se acaba también tiene cuadros mientras se guarda, y no se congela a medio gesto.
- **`juega`**: un invitado que solo está en los ratos que se le digan. Es como sale él detrás de los oseznos.

## Los faroles del remendado
Allá los prenden entre dos osos, y empiezan cuando la cocina acaba. Mientras tanto los faroles esperan apagados y el farolero no sale por su cuenta (`remiendo/guiones-mundo.js: esperan`): si no, se prendían a las 17:30 y otra vez a las 17:45. El trono, para dejarle sitio a la rasgadura, acaba a las 16:30.

## Cómo se mira
```bash
node valle3d/movimiento.mjs --fino cocina
MUNDO=remiendo node valle3d/movimiento.mjs --diciembre --fino cocina=diciembre   # con el portal puesto
node valle3d/caras.mjs --todo cocina          # y con --diciembre
```
