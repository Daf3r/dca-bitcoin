# 835 · La arena y las texturas de la tortuga

Lote 31. La textura es la común (`texturas.js`), a la misma fuerza que en los otros mapas. Lo que solo tiene este va en `tortuga/texturas-mundo.js`, y una capa con el nombre de una común la reemplaza aquí y en ningún otro sitio.

## Lo que se corrigió después de verla
- **La arena bajo la cabeza y junto al caracol** salía con manchas grises: llevaba la capa del coral. Ahora es arena seca, con sombra suave.
- **La piedra redonda del prado** parecía estrujada: la mitad del relieve.
- **Las conchas y el toldo** cogían una mugre gris de lejos: menos fuerza en lo claro, y la tela sin manchas grandes.

## Si se toca una capa
- En lo claro, la fuerza del color se nota el doble. Se mira de cerca **y** a tamaño de portada.
- Lo que es una sola pieza con dos materiales dice cuál es cada parte (`m.es('capa', fn)` o `hecho('capa', fn)`). Si no, se decide por el color y se equivoca: un nido de arena salió con grietas de roca.

## Que ningún paquete se quede sin arrancar
Una compilación puede salir sin error y no abrir en el navegador, por un ciclo entre módulos. Pasó una vez con este mapa. `tests/arrancan_los_mapas.mjs` abre los 35 paquetes en un navegador y falla si uno no carga; tarda cinco segundos y va en el CI. **Se corre después de cada compilación, antes de subirla.**

También falla si un paquete principal lleva la librería de 3D entera (`ObjectLoader`). Le pasó a la tortuga: un `import * as T` reexportado arrastraba 58 KB que nadie usaba. Sin eso, y con la playa aparte, el mapa baja 80 KB más que el valle; el tope es 120.
