# 831 · Los diez vecinos de la montaña tortuga

Lote 31, segunda entrega. Diez habitantes propios de la playa, dibujados uno por uno: quien cuida a la tortuga, la de los nidos, el que siembra coral, la buza, el del caracol, el lanchero, la que teje redes, la de los cocos, el del vidrio de mar y el de la tabla. Toman el turno de los de siempre: no se suman osos. Quién sale y a qué hora, en [los guiones](../valle-3d-guiones.md), «Los diez de la montaña tortuga».

![El día en la plaza](../pulido-visual/mapa-tortuga/entrega-2/el-dia-1.jpg)

Las láminas están en [entrega-2](../pulido-visual/mapa-tortuga/entrega-2/): los diez por seis lados, sus dos gestos, el día y las noches de diciembre.

| Archivo (`valle3d/fuente/tortuga/`) | Qué tiene |
|---|---|
| `gente-arrecife.js`, `gente-arrecife-2.js`, `costura-mar.js` | Los diez: trajes, porte y colores |
| `gestos-arrecife.js`, `suyas-arrecife.js` | Los dos gestos de cada uno, con lo que tienen en la mano |
| `cosas-arrecife.js`, `marea.js`, `piezas-mar.js` | Lo que llevan o sacan a la plaza |
| `guiones-arrecife.js` | Los veinte ratos |
| `horas-arrecife.js` | A qué hora toca cada uno |
| `pasos-arrecife.js` | Cómo caminan sin rozarse: su otra puerta y quién espera a quién |
| `lluvia-arrecife.js`, `ropa-mundo.js` | La capa y la hoja cuando llueve, y los nueve de siempre vestidos de playa |
| `los-diez.js` | La puerta: junta lo de arriba en `valle-3d-los-diez-tortuga.js`, que baja después de pintar |

## Lo que conviene no romper
- **La fiesta, la meta, el ánimo del precio y la cocina de Puppy van primero.** Jueves y Viernes Santo, y el 1 y 2 de noviembre, queda lo de siempre.
- **Nunca más de nueve osos**, o los que ya hubiera.
- **Un solo sombrero.** Lo que lleva cada quien en la cabeza cuenta: la careta de la buza, las gafas del de la tabla, la concha del caracol. Los anteojitos del osezno tienen su propio hueso (`ropa-mundo.js: enLaFrente`) y se guardan solos cuando le ponen el gorro de Navidad u otro sombrero.
- **Los diez llevan dos huesos de más**, para lo que cuelga y para lo que se les mueve en la mano; la que teje redes, tres. `los_diez_reino.mjs` lo comprueba.
- **La siesta es de los hermanos.** Casi siempre están ellos a esa hora y salía muy poco la hamaca: por eso sigue hasta las tres. En la prueba pasó de salir 6 veces a 183.
- **Con quien se asoma del pueblo nuevo** la plaza se comparte en `vivero`, `equilibrio`, `cepillada`, `lanchas` y `frascos`. En `nidos`, `marea` y `hamaca` su sitio lo ocupa el corral o la red (`vecindad.js: CORRIENTE`).
- **Los nombres** están en `vida.js: NOMBRE` y el cartel de cada rato en `dia-3d.js: MOMENTOS`.

- **Nadie arranca su oficio de golpe**: al llegar entra en él poco a poco (`los-diez.js: puesto`). El de la tabla camina a su paso y no patina.
- **La coquera levanta el machete por fuera de la cara**: el brazo sube hacia el lado del carrito.

## Lo que se midió
- `MUNDO=tortuga node tests/los_diez_reino.mjs`, la misma prueba del reino con los datos de aquí: nadie se roza en los veinte ratos (lo más justo, 20 cm), nadie salta si el archivo llega tarde, y cada rato tiene su cartel.
- `MUNDO=tortuga node valle3d/movimiento.mjs --reales 1/4` (y 2, 3 y 4): los pasos de un rato al siguiente, sin que nadie se encime.
- `MUNDO=tortuga node valle3d/caras.mjs`, también con `--diciembre` y con `--visita costurera`: nadie le tapa la cara a otro.
- La tortuga baja 83 KB más que el valle, comprimida; el tope son 120 (`tests/la_malla.mjs`). Los diez van aparte y son otros 41.
- **Como corre en la app, con el pueblo lleno**, lo más pesado es el mercado de lanchas: 181 llamadas y 1.99 M de triángulos; su peor cuadro, 219 y 2.53 M. Los topes son 320 y 3.6 M (`VIVO=1 PANTALLA=0 RATOS=lanchas,cepillada,frascos node valle3d/peso-mundo.mjs tortuga`; tarda media hora).
- Con todo el detalle, lo de los primeros segundos, llega a 241 y 3.66 M en la tele. El reino, medido igual, a 297 y 4.78 M.
- El valle, el reino y el remendado salen iguales que en `main`: 27 fotos, cero píxeles distintos.

## Lo que falta
- De los diez, nada. (Las fechas del pueblo y la fiesta de una meta ya las hacen ellos, y suenan [850](850-lo-que-se-oye-en-la-tortuga.md): [848](848-los-diez-en-las-fechas.md) y [849](849-la-meta-en-la-tortuga.md).)
- En la tortuga no sale el programa de la plaza (calles y teatro, 778 y 779): sus horas ya las ocupan sus ratos (`programa-plaza.js: programaDe`).
