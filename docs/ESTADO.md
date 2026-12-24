# Estado del proyecto (24 dic 2026)

Una página para seguir sin leer todo lo demás. Las reglas están en [CLAUDE.md](../CLAUDE.md) y el detalle, en [el índice](indice.md).

## Qué quedó listo
- **Los cuatro lotes de la versión nueva, en `main`**: campamentos 464 a 501, PR 244, 245, 246 y 247.
- **Toda la app en 3D**: la portada, el modo TV, la película, el Modo ambiental, la entrada, los iconos y cada tarjeta, ventana y lámina. La lista, con lo que se revisó y cómo: [todo-en-3d.md](todo-en-3d.md).
- **Más ligero**: en el monitor de 240 Hz el valle pasó de 134 a 200 cuadros por segundo con el lote 1, y el lote 3 dibuja un tercio de los triángulos. El iPhone 15 Pro Max va a 59.

## Qué se decidió, y por qué
- **El 3D viene encendido donde hay tarjeta gráfica**; el dibujo SVG queda solo de respaldo. Lo pidió el dueño: «FULL 3D, y no SVG como antes». [499]
- **Nada nuevo se dibuja en SVG**: un lugar es una foto del valle; un osito, un retrato; un objeto, una pieza modelada. Así todo tiene la misma luz y el mismo material. [496, 500]
- **No se tocan los cálculos ni los datos** al cambiar cómo se ve algo.
- **Los PR van por lotes**, y cada uno se mezcla con su CI en verde: cuida los minutos gratis de GitHub.
- **El dueño usa la app en su portátil, a 1920 × 1080**: lo nuevo se mira primero ahí. En el teléfono casi solo anota.

## Qué falta
- Medir los cuadros por segundo del lote 3 en el PC del dueño («Tu cuenta» → «Medir este aparato», con el cargador puesto).
- Oír el sonido del valle: nadie lo ha escuchado todavía.
- Pedir antes la foto de la entrada: desde que es una foto, su Lighthouse bajó de 99 a 90–92. [499]
- Lo que solo puede hacer el dueño: [pendientes.md](pendientes.md). De las cien ideas, lo que queda está en [proxima-version.md](proxima-version.md).

## Lo que sigue: las cuatro pestañas
**Meta**: repensar Resumen, Gráficos, Historia y Movimientos: qué es lo principal de cada una, en qué orden va y cuál es la mejor manera de contarlo, sin repetir. Palabras del dueño: «no solo rehacerlo, sino pensar una mejor manera de representar todo, más ordenado jerárquicamente», con permiso para eliminar lo que se rehaga mejor.
- **Punto de partida**: la propuesta [El orden nuevo de las pestañas](https://claude.ai/artifact/CX4k35mTyBws6HwFLosstq): de 29 tarjetas a 16 (Resumen de 9 a 4, Gráficos de 8 a 6, Historia de 9 a 3, Movimientos se queda en 3). **El dueño aún no la ha aprobado**: es lo primero que hay que preguntarle.
- **Van dentro** las ideas 84 (las casitas de tus wallets) y 77 (cómo se forma tu promedio).
- **Cómo**: una pestaña por paso, con 1 o 2 agentes como mucho, y capturas antes de seguir con la siguiente. Los cálculos y los datos no se tocan.
- **Terminado** cuando cada pestaña se entiende de un vistazo a 1920 × 1080 y en el teléfono, no se perdió ningún dato, y pasa la «Definición de terminado» de CLAUDE.md.

## Páginas aprobadas
[El valle en 3D](https://claude.ai/artifact/W4is3bmY2wXen8ew9jMbry) · [Las ideas](https://claude.ai/artifact/6fZdaqmxhe7ZVmjr9GK6GL) · [Los menús](https://claude.ai/artifact/Kfs9WgLw76WRm2CAU4oCoo) · [Los osos del valle](https://claude.ai/artifact/EfeqiWtq6ZV32hTKcF65GF) · [Avance](https://claude.ai/artifact/LehnZETRr6KnDre6dc55WJ). Son privadas: solo las abre la cuenta del dueño.
