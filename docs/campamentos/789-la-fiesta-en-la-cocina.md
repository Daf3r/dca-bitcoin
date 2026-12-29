# 789 · La fiesta en la cocina

Si se alcanza una meta mientras Puppy está sirviendo la sopa, se oye la
campana, caen los papelillos y la cuchara sigue su camino. En las metas de
12 y 24 segundos también salen los cohetes. La abuela conserva el tazón en
la mano. El chocolate sigue en las demás fiestas.

## Quién llega a la plaza

En el Valle festejan los que están cenando. En el mundo remendado se suman el
hechicero y el del martillo. En el Reino salen la reina, el heraldo y el juglar.
La ronda y la halconera los acompañan cuando hay espacio. Con el portal puesto
se entra en fila desde la iglesia. Si han llegado los dos viajeros del tren,
la comitiva se reduce a tres. La meta intermedia dura seis segundos y en el
Reino se quedan los de la cocina.

El globero recibe al sombrerero a 4,10 m de su puesto. Antes se llevaban
apenas un metro entre centros y se cruzaban los torsos. Con el portal de
diciembre el osezno come 85 cm más adelante para dejar pasar a su hermana.

## Cómo sigue el servicio

El director de escenas pasa a la fiesta el guion de la cocina que de verdad
está en marcha. Al volver a cenar comprueba la fecha y los datos de ese turno.
Los personajes que conservan el mismo papel continúan su movimiento. También
siguen el carrito, el cucharón, la olla y la vajilla. Si todavía falta el
archivo de la corte se puede celebrar con los que ya están en la plaza.

## Cómo probarlo

Ejecutar `node tests/fiesta_en_la_cocina.mjs`. Compara dos ejecuciones de la
misma cena, una con fiesta y otra sin ella. Antes de la corrección Puppy se iba
a los 10,4 s del ensayo. La prueba compara a los cuatro personajes y los objetos
del servicio cada 200 ms, con un margen de 1 cm. Cuenta las cosas que la abuela
lleva en la mano y comprueba las llegadas, la campana y los cohetes. Hay 1.045
cuadros en el Reino, 502 en el Valle y 502 en Remiendo.

Completa [la fiesta de una meta en el Reino](723-la-fiesta-de-una-meta.md).
El horario de la cocina y los días de lluvia siguen en
`node tests/el_puppy_chef.mjs`.
