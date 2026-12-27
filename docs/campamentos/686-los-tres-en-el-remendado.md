# 686 · Los tres hermanos, en el mundo remendado

Lote 22, PR C. El mismo día de [670](670-los-tres-hermanos.md), a las mismas horas. Aquí viven en **la hombrera del rey**, bajan por **cobijas dobladas** y salen de **un bolsillo**. Dos ratos son solo de este mapa.

| Hora | En el valle | En el remendado |
|---|---|---|
| 7:30 | Saludan a «Tú» | Igual, en su camino |
| 8:30 | Pescan | **El telar**: el guía y el de la camisita se pasan la lanzadera; el chiquitín brinca en el pedal y baja el peine |
| 10:00 | La escuela | **Las capitas tendidas**: el chiquitín juega a cu-cú detrás de la grande. El guía ya lo vio y no lo dice |
| 11:30 a 15:00 | Las cartas, la comida y la siesta | Igual |
| 15:00 | El gato, sobre el mural | **El gato, sobre el carrete del telar** |
| 17:00 | El atardecer en la playa | Igual, con la cámara de lado: una palmera tapaba al de la camisita |
| 18:45 en adelante | Su nieve | La hombrera |

![El telar](../pulido-visual/tres-hermanos/686-el-telar.webp)
![Las capitas](../pulido-visual/tres-hermanos/686-las-capitas.webp)
![El gato](../pulido-visual/tres-hermanos/686-el-gato.webp)
![El atardecer](../pulido-visual/tres-hermanos/686-el-atardecer.webp)
![El cuento](../pulido-visual/tres-hermanos/686-el-cuento.webp)

## El atajo
Arriba, un bolsillo con dos solapas en la hombrera. Abajo, un bolsillo de parche en la ladera, con su farolito prendido. De ahí al prado van derecho, y a la plaza cruzan la calle por **un paso de cebra**.

La puerta de abajo tiene dos gradas enteras y el suelo parejo delante. Al ir al prado pasan **por delante** de las ventanas redondas, nunca por detrás.

![Salen del bolsillo](../pulido-visual/tres-hermanos/686-salen-del-bolsillo.webp)

## Lo que no se nota y conviene no romper
- **Las medidas que comparten varios archivos van en `tres-plano.js`**, que no importa nada: la hombrera, las gradas, el lazo y el bolsillo de abajo. Si `aldea.js` o `retazos.js` importaran `tres-lugares.js` habría un ciclo y el valle no abriría.
- **Lo sembrado que estorba se quita en `posa.js: FUERA`**; el tercer número es el radio. Los pinitos de la hombrera se arman aparte y no se ponen (`retazos.js: aqui`): así el azar se gasta igual y lo demás sale como siempre.
- **El suelo de delante del bolsillo lo empareja `tres-plano.js: llano`**, desde `monte.js`. La loma subía 1.3 m de una hoja a la otra. Ahí tampoco se ponen las piedras de la tela rota (`retazos.js`).
- **La ventana de la playa se corrió dos metros** (`portales.js`, del [661](661-el-mundo-remendado-en-pie.md)), para que se les vea salir. Flota, como las otras dos.
- **Las cuatro capitas chicas van junto a su poste**: más al centro, la amarilla le caía en la cabeza al chiquitín.
- **El telar va en llano**, en (9, 98.2). Donde iba primero, el suelo hacía cuesta y quedaba torcido. El palo seco de al lado es de los animales.
- **Una puntada es una caja sin redondear**: no se nota y pesa mucho menos.
- **«El telar de los puentes»** ([667](667-las-paradas-remendadas.md)) es otro: está en la orilla.

## Cuando «Tú» sube
Pasaba en este mapa, con su camino más largo, y el arreglo es de los tres (`tres.js`):
- Si ellos van **detrás** de «Tú», guardan la distancia también mientras sube. Antes, en un tramo largo, lo alcanzaban.
- Si arriba solo cabrían detrás de él y por delante se les acaba el camino, suben a su casa y saludan desde ahí.
- **Ya no aparecen de golpe a su lado.** Hay tramos donde no caben junto a él y lo saludan desde su nieve. Si entre 7:30 y 8:30 una compra lo sacaba de uno de ellos, al parar salían ahí en un solo cuadro: 70 m en el valle, 98 en el reino, 81 aquí. Ahora se quedan arriba hasta el siguiente rato (`tres.js: daIgual`). Lo comprueba `los_tres_hermanos`.
- **Con la tele puesta, el borde tampoco los parte cuando están en su nieve** y la compra es de abajo (`tele.js: toma`). Pasaba en el valle y aquí.

## Con los tres guardianes
Los [guardianes](669b-los-guardianes.md) y los hermanos se ven a la vez de 6:00 a 22:00. Ninguno pasa por delante ni por dentro de otro: lo más cerca, 13.4 m.

![Los hermanos y los guardianes, en cuatro momentos](../pulido-visual/tres-hermanos/686-con-los-guardianes.webp)

Con «Tú» casi arriba, las orejas del chiquitín quedaban justo delante de los pies del que lleva el sol, como si estuviera parado en él. En esos diez metros de camino ahora se paran más atrás, donde se ve cielo entre los dos (`tres-camino.js: fijos`). Los puestos están copiados en `tres-plano.js: GUARDIAS`, porque los guardianes llegan en un archivo aparte; `los_guardianes` avisa si dejan de coincidir.

## De qué archivo es cada cosa
| Archivo (`valle3d/fuente/remiendo/`) | Qué |
|---|---|
| `tres-lugares.js` | Los sitios, los caminos, las cámaras y lo que hace cada uno. Lo demás sale del de siempre |
| `tres-casa.js`, `tres-cosas.js` | La hombrera, las cobijas, los bolsillos, el paso de cebra y el telar |
| `tres-plano.js` | Las medidas compartidas |
| `aldea.js` | El lazo, más alto, y la capita grande |

## Cuánto pesa
Portada, 1920 × 1080, con el pueblo de hoy y todas las sombras a la vez, como `peso-mundo.mjs`. Contado sin tarjeta gráfica.

| Día y hora | Sin ellos | Con ellos |
|---|---|---|
| 26 dic, 20:00 | 283 llamadas, 3.40 M | 287 llamadas, 3.46 M |
| 22 dic, 20:00 | 276 llamadas, 3.32 M | 280 llamadas, 3.38 M |
| 22 dic, 8:33 | 273 llamadas, 3.43 M | 278 llamadas, 3.49 M |
| 26 dic, 17:40 | 266 llamadas, 3.23 M | 270 llamadas, 3.29 M |

Corriendo como en la app, el peor cuadro medido fue de 307 llamadas y 3.41 M. Con el pueblo lleno, este mapa ya pasaba de 3.6 M antes de este PR.

**Desde la orilla**, Nochebuena a las 20:00 en el lugar que más pesa (la escalinata), con el teléfono acostado (844 × 390). Es el peor cuadro, con el día completo que arma la app:

| | Sin ellos | Con ellos |
|---|---|---|
| Antes | 324 llamadas | 338 llamadas |
| Ahora | 308 llamadas | 311 llamadas |
| Ahora, con los tres guardianes | 312 llamadas | 315 llamadas |

No se apagó nada y la imagen sale idéntica, punto por punto. Las piezas que comparten material se dibujan de una vez en la portada ([631](631-las-casas-y-la-calle-nueva.md)), pero al llegar a la orilla se separaban y así se quedaban. Ahora se vuelven a juntar cuando la cámara llega (`montar.js: deLejos`). Vale para los tres mapas. Lo cuidan `sombras_vuelven` y `un_dibujo`.

**Hecho en el D2 del lote 21**; cómo quedó, en [693](693-una-compra-de-camino.md). Así estaba antes. Ya pasaba en `main` sin ellos:

| Qué | Dónde y cuándo | Sin ellos | Con ellos |
|---|---|---|---|
| Triángulos en la orilla | La escalinata, Nochebuena a las 20:00, 1920 × 1080 | 3.66 M | 3.69 M |
| Peor cuadro del vuelo a la orilla | Portada → escalinata en 2 s, Nochebuena a las 20:00, 844 × 390 | 366 llamadas | 371 llamadas |

Cómo se midió, sin tarjeta gráfica:
- **La orilla**: como `peso-mundo.mjs` (`foto: true`, «Tú» en 0.6, lugar por lugar), pero con el día que arma la app (`dia-3d.js: otroDia`) y con los hermanos. `peso-mundo.mjs` solo usa un día más simple y no los cuenta: ahí, esa orilla da 3.37 M a 1920.
- **El vuelo**: en vivo (`foto: false`), a 30 cuadros por segundo, contando `v.info.calls` en cada uno. Es la primera ida; la de `main` se midió sin ellos.

## Qué se revisó
- Cada rato al principio, en medio y al final, de cerca, por varios lados y desde la portada, a 1920 × 1080 y en teléfono, de día y de noche.
- En tiras: [el telar](../pulido-visual/tres-hermanos/686-tira-el-telar.webp), [las capitas](../pulido-visual/tres-hermanos/686-tira-las-capitas.webp), [salen del bolsillo](../pulido-visual/tres-hermanos/686-tira-salen-del-bolsillo.webp) y [cruzan la calle](../pulido-visual/tres-hermanos/686-tira-cruzan-la-calle.webp).
- `los_tres_hermanos` en los tres mapas, `plaza_sin_taparse`, `los_diez`, `nada_flota`, `la_subida` y `la_malla`.
- Los diez vecinos de este mapa: en los ratos de afuera, ninguno pasa a menos de 17 m.

**Falta**:
- Verlo con tarjeta gráfica y en el iPhone.
- Las fotos fijas de este mapa enseñan todavía la cumbre sin la hombrera. Solo las ve quien no tiene 3D.
