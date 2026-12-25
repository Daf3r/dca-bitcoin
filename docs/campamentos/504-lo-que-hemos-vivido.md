# 504 · Historia, de nueve tarjetas a tres

Tercer paso del lote 5 (antes, el [Resumen](502-el-resumen-de-un-vistazo.md) y [Gráficos](503-como-va-lo-que-compre.md)). Los cálculos y los datos no cambian.

## La pregunta: «¿Qué hemos vivido?»
1. **Tu libro, año por año** (`#dh-portada`). A la izquierda, el libro que se abre con el recuerdo elegido; a la derecha, «Tu libro de 2026» con sus cifras (Desde, Compras, Semanas), los recuerdos del año en una lista que se toca, el Anuario y el Almanaque. Debajo, la cordillera: cada año es un cerro tan alto como lo que se juntó, y ahora se toca para abrir ese año. Al pie, los pliegues: el bosque del año, el pasaporte de semanas, las llegadas (desde el [522](522-el-menu-repartido.md)) y cómo llegaste hasta aquí.
2. **La vitrina** (`#dh-vitrina`): medallas y sellos en un solo mueble, con el taller al lado. Con cinco medallas o más en una puerta, el taller se acuesta debajo.
3. **La sala de cuadros** (`#dh-galeria`): el cuadro de hoy, la película, «El mismo lugar» (con el valle en 3D) y la foto de fin de año, en marcos iguales. Después, «Todos los cuadros» y «Para llevar» (fondos, estampas y certificado).

En el teléfono es el mismo orden, en una columna.

## A dónde se fue cada cosa
| Antes | Ahora |
|---|---|
| Recuerdos, Álbum y «Cómo llegaste hasta aquí», en tres tarjetas | Un solo libro |
| La barra con marcas para recorrer los recuerdos | La lista del año y las flechas; deslizar sobre el libro sigue igual |
| «Medallas» y «Sellos» en la franja de cifras | «4 medallas y 4 sellos», en el título de la vitrina |
| La postal, los días de compra y los pinos | «El bosque de 2026» |
| La medalla en proceso, repetida en la vitrina y en el taller | Solo en el taller (en la vitrina, si la puerta estaría vacía) |
| Un marco por cada foto de fin de año | La última, y las demás se pasan dentro |
| «Línea», entre los cuadros | La línea del tiempo vive en el libro; tocar el cuadro elegido lo cierra |

## Cómo está hecho
- `recuerdos.js: presentar` lleva el libro y su índice y devuelve `irAnio`. El año y el recuerdo van siempre juntos: elegir uno mueve al otro. Un año sin compras dice «Sin recuerdos en 2025».
- La vista `linea` de `libro.historia.vista` significa «ningún cuadro abierto». La clave se conserva.
- La postal y los pinos no se dibujan hasta abrir el bosque.
- Lo que todavía no tiene foto de fin de año ocupa un renglón.

## Pruebas
`segunda_base.mjs` trae `cerrarCuadro(p)` y `abrirBosque(p)` (también en `test_ui`). Una prueba que mire `#dh-postal`, `#dh-fecha`, `#dh-pinos` o `#dh-cambiar-oso` abre antes el bosque.
