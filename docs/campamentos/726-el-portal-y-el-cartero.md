# 726 · El portal medido como es, y el cartero

`tests/plaza_sin_taparse.mjs` tomaba el portal de diciembre por un cilindro. Medido pieza por pieza, **es un techo a dos aguas**: 4.5 m de ancho, 3.9 m de fondo y 3.25 m de alto en el centro, que baja hacia el frente y hacia atrás. La
prueba lo mide ahora así, en los tres mapas.

Con la medida nueva, dos escenas de siempre le tapaban la cara al cartero:

| Escena | Qué pasaba | Ahora |
|---|---|---|
| `siestaTres`, en diciembre | 59 % de la cara detrás del techo, 88 segundos | Espera a un lado del portal, a la vista (−27.3, 104.3) |
| `noche`, la última ronda | 92 %, 8 segundos. Y a los 54 segundos pasaba rozando a la abuela y a la maestra, en cualquier mes | Tiene su camino de noche, por delante de todos (`momentos.js: DE_NOCHE`), con su farol |

En el reino, además, seis de los ratos corren a alguien un paso cuando está el portal: `aparta`, en cada rato.

La prueba corre en los tres mapas: `MAPA=valle`, `MAPA=remiendo` o `MAPA=reino`. Con `MOMENTO='vuelta|fresca'` mira solo esos.
