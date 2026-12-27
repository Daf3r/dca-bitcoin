# 730 · Puppy, en su propio archivo

Lote 27. El cachorrito celeste de peluche de la familia vive en el valle y es su chef: juega en la plaza, cocina y les sube la cena a los tres hermanos. Es siempre el mismo; de un mapa a otro cambian su uniforme, su cocina y su comida. El diseño lo aprobó el dueño el 26 dic 2026 y está en [la ficha](../pulido-visual/el-peluche/FICHA.md).

![Los tres uniformes y las tres cocinas](../pulido-visual/el-peluche/hoja.webp)

| Lo suyo | Se cuenta en |
|---|---|
| La cena de los tres hermanos | [731](731-la-cena-de-los-tres.md) |
| La cocina en la plaza | [732](732-la-cocina-de-puppy.md) |
| Su rato con los oseznos | [733](733-puppy-juega.md) |
| Cuándo sale y cuándo no | [734](734-cuando-sale-puppy.md) |
| Su retrato, su nombre, la tele y el Modo ambiental | [735](735-puppy-se-presenta.md) |
| Las pruebas y lo que pesa | [736](736-lo-que-se-midio-de-puppy.md) |

## Un archivo que se pide cuando va a salir
Todo lo suyo va en `app/static/valle-3d-peluche.js`, y en los otros mapas, `valle-3d-peluche-reino.js` y `-remiendo.js`: unos 19 KB cada uno (28 desde el lote 28, que trae también al hermano más chico, [760](760-la-ropa-de-verdad-y-el-mas-chico.md)). La portada no lo espera. Sigue el camino que abrieron [los diez del remendado](665-los-diez-llegan-despues.md), con una diferencia: **la entrada es la misma para todos los mapas** (`fuente/peluche.js`) y el compilador saca un archivo por mapa (`mundos.mjs: APARTE`).

- **Cuándo se baja** (`montar.js: leToca`): si a esa hora juega, cocina o sube la cena. Si al abrir la app ya le toca, se pide mientras se arma el valle y suele llegar antes de que se enseñe.
- **Si tarda**, no aparece de golpe: viene caminando, o sube por la trampilla. Si no llega nunca, en la plaza hay pupusas, los tres están en su manta y nadie se queja.
- **Su ropa y su cuerpo se añaden con un registro** (`osos.js: llegan`): hasta entonces, `oso('peluche')` no existe.
- **Hay dos cuerpos suyos**, el de la plaza y el de la cena, y nunca se ven a la vez.

| Archivo (`valle3d/fuente/`) | Qué tiene |
|---|---|
| `peluche.js` | La entrada |
| `peluche-ropa.js` | El cachorrito y cómo le caen los uniformes |
| `peluche-cena.js`, `peluche-cocina.js`, `peluche-juega.js` | Sus tres ratos |
| `peluche-manos.js` | Cómo se da, se recibe y se sostiene un tazón, y cómo se come de él |
| `peluche-lugares.js` | Dónde va cada cosa. El remendado trae el suyo |
| `chef.js` | El uniforme, la cocina, la charola y los tazones. **Cada mapa trae el suyo**; lo que comparten, en `chef-comun.js` |

## Las manos
Un tazón nunca salta: va siempre en una patita o en dos, y al pasar de una a otra hay un momento en que lo sostienen las dos, dedos con dedos. Las posturas no se escriben a ojo: `peluche-manos.js: agarra` calcula cómo queda la muñeca para que la patita toque un punto dado, y de ahí salen la charola, el tazón, la cuchara, el cucharón y la olla.

| Valle | Reino | Mundo remendado |
|---|---|---|
| ![](../pulido-visual/el-peluche/manos-valle.webp) | ![](../pulido-visual/el-peluche/manos-reino.webp) | ![](../pulido-visual/el-peluche/manos-remiendo.webp) |

En cada lámina: la charola en las dos patitas, un tazón que pasa al chiquitín, los cuatro con la cuchara en la boca, la olla en brazos, el cucharón dentro de la olla y el tazón que llega a la abuela.

## Para un mapa nuevo
Basta con `fuente/<mapa>/chef.js`, con las mismas piezas y los mismos nombres. Los sitios se cuentan desde la manta, la trampilla y el carrito de ese mapa, así que casi nunca hace falta otro `peluche-lugares.js`. Los que ya tienen su chef pensado están en la ficha.
