# 604 · Postales que respiran

Lote 16, idea 25. Con el ratón encima, la foto se mueve un poco. En el teléfono, al tocarla. Con «Esenciales» o «Ninguno» sigue siendo una foto.

## Dónde
- **El libro que se abre, en Historia** (485). Las once páginas: los osos saludan y parpadean, las tres banderas ondean, la cascada corre y el tren cruza el viaducto, sale por un lado y vuelve a entrar por el otro.
- **La foto del día** (603). El valle de ese día sigue desde donde se quedó: la fuente, el humo, la gente. Al quitar el ratón vuelve a ser la misma foto, igual píxel por píxel.
- La postal del bosque (497) ya respiraba (el vapor, la llama y el oso que escribe): no se tocó.

## Cómo está hecho: el libro
- Cada lámina viva es una **tira de cuadros sacados del 3D**, con la misma cámara y la misma luz que su lámina quieta, y el primer cuadro es esa lámina. Por eso no salta al empezar. Se mueve con `transform` y `steps()`.
- `valle3d/vivas.json` dice qué láminas y cómo; `node vivas.mjs <carpeta>` saca los cuadros (unos 420) y `python3 vivas.py <carpeta>` arma las tiras e imprime sus reglas, que van en `styles.css` debajo de «vivas.py».
  - `saluda`: el que ya saludaba da dos vueltas de mano, 16 cuadros que empalman.
  - `brazo`: el que tenía los brazos abajo lo levanta, saluda y lo baja, 28 cuadros.
  - `caja`: un trozo del fondo. La cascada funde el final con el principio. Una bandera (`ondea`) da una vuelta justa en 22 cuadros: sus dos ondas llevan ritmos distintos y solo se igualan al hacer las fotos (`postales.mjs: vuelta`); fundida se veía doble.
- En el fondo se abre un hueco (`clip-path`) donde va la tira, para que no asome la bandera quieta. La tira se recorta un píxel por lado: al escalar se colaba el cuadro vecino.
- El tren va en su propia lámina (`lamina-tren-3`), entre el lago y el puente.
- **Las tiras se piden al pasar el ratón**, y solo las de la página abierta: de 110 a 640 KB. Mientras llegan, la página sigue quieta. Al salir, cada uno termina su saludo y se quita todo.

## Cómo está hecho: la foto del día
`montar.js: fotoDelDia` acepta `sigue`: no vuelve a poner el día, solo mueve el reloj y pinta una vez. Hasta treinta cuadros por segundo, y nada en cuanto se quita el ratón, se pasa de hoja o se cierra.

## Visto en imagen
Nueve cuadros de cada una de las quince láminas con osos (la mano sube y baja sin tocar la cara, el bastón, la caña, el paraguas, el farolito, el rehilete y el sobre siguen en su mano, nadie se mueve de su sitio), y las once páginas en varios momentos. La foto del día, 3.6 segundos seguidos.

## Prueba
`tests/postales_vivas.mjs`: las once páginas con el ratón, con el dedo y con «Esenciales», que se quede quieta al salir y la foto del día.
