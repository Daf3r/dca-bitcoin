# 690 · La sombra ligera

Lote 20, aparte del encendido. La idea y su primera medida son de los bocetos de la montaña siguiente (`LA-MONTANA.md`, §6). No se ve: por eso no lleva entrada en «Qué hay de nuevo».

Para hacer la sombra, la gráfica dibuja todo otra vez, visto desde el sol. **Lo muy pequeño ya no se dibuja esa segunda vez**: un botón, un geranio, la uña de un oso. A ese tamaño su sombra no se distingue. Lo pequeño se sigue viendo igual.

![Antes y después, donde más cambia en cada mapa](../pulido-visual/690/antes-y-despues.webp)

## Cuánto ahorra
Las llamadas de dibujo son las mismas.

**Al abrir**, que es cuando más cuesta: todas las sombras se hacen de una vez y lo lejano todavía va entero.

| Millones de triángulos | Valle | Reino | Remendado |
|---|---|---|---|
| 1920 × 1080, un día corriente | 3.36 → **3.16** | 3.44 → **3.28** | 2.99 → **2.84** |
| 1920 × 1080, Nochebuena | 3.62 → **3.38** | 3.75 → **3.54** | 3.18 → **2.98** |
| 1920 × 1080, agosto y el pueblo lleno | 4.53 → **4.15** | 4.54 → **4.24** | 4.16 → **3.82** |
| 390 × 844, un día corriente | 2.81 → **2.62** | 2.84 → **2.70** | 2.33 → **2.19** |
| 390 × 844, Nochebuena | 3.06 → **2.83** | 3.14 → **2.96** | 2.59 → **2.41** |
| 390 × 844, agosto y el pueblo lleno | 3.87 → **3.52** | 3.83 → **3.58** | 3.40 → **3.08** |
| 844 × 390, un día corriente | 3.22 → **3.03** | 3.19 → **3.05** | 2.80 → **2.65** |
| 844 × 390, Nochebuena | 3.46 → **3.23** | 3.49 → **3.30** | 2.97 → **2.78** |
| 844 × 390, agosto y el pueblo lleno | 4.25 → **3.90** | 4.16 → **3.90** | 3.83 → **3.52** |

**Ya abierta**, con todo lo lejano simplificado (el promedio de seis segundos):

| Millones de triángulos | Valle | Reino | Remendado |
|---|---|---|---|
| 1920 × 1080, un día corriente | 1.59 → **1.52** | 1.73 → **1.68** | 1.48 → **1.45** |
| 1920 × 1080, Nochebuena | 1.75 → **1.69** | 1.89 → **1.83** | 1.59 → **1.53** |
| 390 × 844, un día corriente | 0.97 → **0.95** | 1.10 → **1.07** | 0.88 → **0.86** |
| 390 × 844, Nochebuena | 1.04 → **1.01** | 1.17 → **1.14** | 0.94 → **0.92** |
| 844 × 390, un día corriente | 1.13 → **1.11** | 1.24 → **1.23** | 0.99 → **0.97** |
| 844 × 390, Nochebuena | 1.19 → **1.17** | 1.31 → **1.28** | 1.07 → **1.04** |

Al abrir son entre 140 y 240 mil triángulos menos, y hasta 430 mil con el pueblo lleno. Ya abierta, entre 10 y 70 mil: menos de los 100 mil que medían los bocetos, porque la app ya guarda la sombra de lo que está quieto ([490](490-el-valle-mas-ligero.md)). Lo que se gana está en el arranque. También desde la orilla (entre 30 y 190 mil) y en la maqueta (entre 140 y 440 mil), que rehacen todas sus sombras. Armar el valle tarda lo mismo.

## Cómo está hecho
- **Qué es pequeño** (`util.js: Modelo.geometria`): la pieza que mide menos de 40 cm de punta a punta, o menos de 17 unidades en un oso, que mide 100. En la malla va al final, y al hacer la sombra se deja de dibujar ahí (`userData.grandes`).
- **El relieve de las tejas y las lajas** tampoco hace sombra (`sinSombra`): la hace la losa que llevan debajo.
- **Donde una malla cambia de forma, la marca viaja con ella**: en lo lejano (`detalle.js`), en los vecinos que van de una pieza (`vecindad-junta.js`) y en los enseres juntos (`una-pieza.js`). Sin el primero, el ahorro se perdía a los pocos segundos de abrir. Sin el último, el valle aligerado y el entero no daban la misma imagen: lo encontró `valle_ligero`, por tres puntos.

## Qué se dejó con toda su sombra
- **Los letreros de la subida**: se enseñan de uno en uno según el orden de sus piezas. Si lo pequeño pasara al final, saldrían los que todavía no tocan.
- **Las flores en maceta** (la Cruz, los Difuntos, Semana Santa) **y el espliego del reino**: están hechos solo de piezas menudas y se quedaban sin sombra. En su molde, `chica` vale menos.
- **Los animales**, que son pequeños enteros.
- **La montaña y su gente en el reino y en el mundo remendado**: su malla viene ya hecha y de una sola pieza.

Una pieza nueva hecha de cosas menudas baja `m.chica` en su molde. La prueba lo pide: `tests/sombra_ligera.mjs` recorre diez días del año en los tres mapas y falla si a una malla le falta más de la cuarta parte de su sombra.

## Lo de detrás del cerro
La segunda idea de los bocetos era no dibujar de frente lo que el cerro tapa. **Aquí no ahorra nada y se dejó fuera**: en los tres mapas, el bosque de atrás, la puerta de agua y la atalaya se arman la primera vez que se abre la maqueta y solo se ven en ella ([621](621-la-espalda-del-valle.md)). Lo que sí se dibuja al fondo (la estación, los valles vecinos y las sierras) asoma por los lados. En un mapa nuevo que ponga cosas grandes detrás de su montaña sí vale la pena.

## Cómo se comprobó
- **Fotos restadas**: las mismas 23 tomas de cada mapa, antes y después: la portada a lo ancho y en vertical, de día, de noche y al alba; la plaza y las casas de cerca, de día y de noche, y diez escenas (el mercado, las pupusas, el chocolate, la Cruz, los farolitos, la calabiuza, las uvas…). Lo que más cambió es el espliego del reino, visto a dos metros: 18 de cada diez mil puntos. En las demás, 8 o menos. Se miró cada zona que cambiaba, ampliada: las caras y las manos, iguales; lo único que se va es alguna sombrita, como la de una fruta en la pared del mercado.
- **Pruebas**: `sombra_ligera` (nueva), `valle_ligero`, `sombras_vuelven`, `un_dibujo`, `la_malla`, `la_subida`, `nada_flota`, `letrero`, `paradas_del_valle`, `la_pesca`, `boton_animal`, `orilla_viva`, `el_pueblo_crece`, `el_reino`, los cálculos y las rápidas.
- **Falta**: el iPhone y la tele de verdad. Aquí no hay tarjeta gráfica: se cuentan triángulos, no cuadros por segundo.
