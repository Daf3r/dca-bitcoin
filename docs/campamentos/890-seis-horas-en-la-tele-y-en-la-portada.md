# 890 · Seis horas en la tele y en la portada

Cuatro ventanas independientes de Chromium, cada una con su propio servidor y un libro ficticio. Tres en modo TV y la otra en la portada, con la opción de ocultar los menús por inactividad apagada. La misma página se mantuvo abierta todo el ensayo. Las 1444 lecturas corresponden a `2ad26a34`. Se probaron las interrupciones por separado para distinguirlas del uso normal.

## Qué pasó

| Sesión | JS (MiB) | Anónima (MiB) | FPS medios | Geometrías | Texturas |
| --- | ---: | ---: | ---: | ---: | ---: |
| TV · Valle | 46,3 → 52,1 | 1453,9 → 1564,8 | 0,042 | 247 → 436 | 40 → 53 |
| TV · Reino | 52,0 → 61,2 | 1567,9 → 1929,1 | 0,032 | 243 → 466 | 42 → 74 |
| TV · Remiendo | 59,4 → 56,1 | 1462,1 → 1731,8 | 0,033 | 257 → 475 | 34 → 51 |
| Portada · PC | 63,5 → 52,6 | 1551,3 → 1834,2 | 0,035 | 232 → 386 | 34 → 48 |

[Las 52 lecturas de media hora](890/mediciones.csv) incluyen la hora UTC, el tiempo transcurrido, los cuadros, la memoria y los recursos de cada mapa. Las flechas van del inicio al final de las seis horas. El mayor desfase de una toma semihoraria fue de 1,4 s. Cada fila del CSV indica los FPS de la media hora y los del último minuto. La primera toma mide los FPS durante el calentamiento, desde que aparecieron los primeros cuadros.

En las cuatro ventanas se mantuvo el mismo motor. No hubo errores de página, recargas ni pérdidas espontáneas del contexto. El contador avanzó en cada media hora, aunque en 12 de los 1440 intervalos de un minuto no se vio un cuadro nuevo. La memoria anónima y la de JS subieron y bajaron en las cuatro sesiones.

Las geometrías siguieron aumentando a menor ritmo. En la primera hora se sumaron entre 78 y 99 por ventana y en la última, entre 10 y 51. En esa última hora el cambio de texturas fue de 1 a 12. Seis horas no bastan para afirmar que ya se estabilizaron.

Para saber qué cuenta el motor, se siguió cada geometría al dibujarla y se descontaron los avisos de liberación en dos visitas aparte con la tarjeta de prueba. En la portada, tras 3202 cuadros, hubo 509 altas y 166 bajas. De las 343 pendientes, 93 eran versiones de lejos que compartían las posiciones con la original. En la TV del Reino, tras 4802 cuadros, hubo 743 altas y 209 bajas. De las 534 observadas al final, 136 compartían posiciones. Three.js contó 535 en ese instante. Es el mecanismo de [detalle.js](../../valle3d/fuente/detalle.js). El contador puede subir sin que se dupliquen todos los datos. La retención comprobada al apagar y encender se detalla más abajo.

## Cuando la tarjeta no vuelve a la primera

Al perder el contexto, la app quita el lienzo e intenta montar otro. Si el navegador aún no admite WebGL, muestra el dibujo o la foto. Había dos maneras de quedarse ahí.

- Al elegir el 3D a mano, dos intentos fallidos cerraban el paso también a las peticiones posteriores desde Apariencia. El botón seguía diciendo «preparando…».
- Con la selección automática, una comprobación negativa de la tarjeta se quedaba en la memoria de la pestaña. La app no volvía a preguntarle al navegador.

`paisaje-3d.js` vuelve a intentarlo al elegir el 3D, recuperar el contexto, volver a ver la pestaña, regresar desde la caché de navegación o recuperar la red. Solo reintenta si hubo un fallo y el paisaje está permitido. No abre un segundo lienzo ni crea un temporizador. Si se eligió el dibujo, `tresd.js` respeta esa elección. Si el 3D ya está listo se borra la cuenta de fallos.

En `tests/arranque_3d.mjs` se niega WebGL y se vuelve a permitir en la misma página. Se comprueban las dos preferencias, que el cambio de turno no insiste, que la elección del dibujo prevalece y que al volver queda un solo lienzo con una sola capa de rótulos.

Tras el segundo rechazo también se borraba la posición del letrero del dibujo de respaldo. En un teléfono de 390 × 844 y en un monitor de 1440 × 900, la próxima parada quedaba en la fila cero, encima de la cuenta, hasta cambiar de tamaño. Ahora solo se suelta el letrero si llegó a montarse el valle. La comprobación de 144 vistas cubrió seis tamaños, día y noche, los dos temas, las tres opciones de efectos y letra normal o muy grande con contraste alto. En todas, el letrero quedó por debajo de la cuenta, completo y dentro de la pantalla.

Al apagar el 3D durante la descarga o durante el montaje, las pestañas podían quedarse conectadas al valle que acababa de desaparecer. Al ir a Resumen en un teléfono de 390 × 844 se reservaban 143 px para esa escena. Se vuelve a comprobar la preferencia después de cada espera. En las dos pruebas la franja pasó a medir cero.

## Qué queda al apagar el 3D

La vista guardaba en `rot` el último valle que había medido y la capa de rótulos ya retirada del documento. Ahora se sueltan al apagar, junto con los globos, el aviso pendiente y la escucha de los faroles.

Para repetir esta parte por separado, ejecutar `node tests/estancia.mjs desmontar`. Son cinco rondas de encender y apagar el 3D sin recargar la misma pestaña. Se esperan los primeros cuadros, se apaga desde la preferencia real y se pide a Chromium que recoja los objetos sin uso. En los desmontajes se usa la tarjeta de prueba de la batería para aislar las referencias de JavaScript. Guarda referencias débiles y un objeto de control que debe desaparecer. Antes de la corrección, cinco vueltas en el Valle dejaban cinco capas de rótulos en memoria y la última interfaz de la escena. Con el cambio se liberan en cada vuelta.

En Reino y Remiendo, al volver al 3D aún se conservaban el oso, la luz y los rótulos de la foto de respaldo. El dibujo de la foto ahora suelta también su propia capa y el objeto que la colocaba. Se comprueba con `node tests/estancia.mjs desmontar reino` y `node tests/estancia.mjs desmontar remiendo`. Mientras se ve la foto debe haber una capa. Al regresar, solo debe quedar la del valle en 3D. El diagnóstico falla si conserva la interfaz, los rótulos o la foto. Los contadores de motores y lienzos informan de la retención que queda en la parte compartida.

**Pendiente en el motor del valle.** En los tres mapas, quedó un motor con su lienzo separado por cada visita. Tras la quinta vuelta se habían acumulado cinco. En el Valle, entre la primera y la quinta, la memoria de los búferes pasó de 77,5 a 299,2 MiB y el montón JS de 47,2 a 84,0 MiB. En el Reino, los búferes llegaron a 397,2 MiB y en Remiendo a 313,8 MiB. [Las 15 lecturas](890/desmontajes.csv) separan las referencias liberadas de las que siguen vivas. El incremento se da al volver a montar en el mismo documento. Es distinto de dejar una sola escena abierta. Los bytes de almacenamiento externo de JavaScript incluyen los de los búferes de dibujo y no miden memoria de vídeo.

En la captura de memoria, `RATOS.comen.hace.guia` apunta a un cierre que guarda objetos del grupo, su escena y el motor a través de `onBeforeRender`. Cada vez que se arma la compañía, `valle3d/fuente/compania.js` (74–80) envuelve las funciones anteriores. `peluche-noche.js` (34–42) hace lo mismo con los ratos de descanso, cuento y subida. Además, `JUNTOS.va` en `los-juegos.js` (152–177) conserva la última escena y `EN_LA_CENA.oso` en `compania.js` (36) conserva un oso unido a ella. El desmontaje de `montar.js` (2268–2282) suelta los recursos de WebGL y deja esos enlaces del módulo. Conviene que cada instancia use su propia copia de los gestos y que al salir retire solo los enlaces que todavía le pertenecen. Este cambio queda para el trabajo del motor 3D.

## Pruebas de interrupción

Se usaron libros ficticios independientes y se probaron los cambios de recuperación en una copia aparte. Las cuatro mediciones largas siguieron su curso sin interrupciones.

| Prueba | Cómo se hizo | Qué se comprobó |
| --- | --- | --- |
| Sin internet, portada | Desconectar Chromium y esperar el fallo de una lectura del precio. Reconectar. | Se vio «Sin conexión», el saldo se conservó y llegó un precio nuevo. Con el procesador ocupado hubo un intervalo de 96 s sin otra cotización. Se vio «Sin actualizar» hasta la siguiente lectura correcta. |
| Pausar el navegador, TV del Valle | Detener los cuatro procesos de Chromium que enumeró el navegador durante 92 s y reanudarlos. | Volvieron los cuadros y la cotización, con la misma página y el mismo motor. |
| Suspender la pestaña, TV del Reino | Pasar a otra pestaña, congelar durante 72 s y regresar. | Chromium notificó que se ocultó, se congeló, se reanudó y volvió a estar visible. El contador de la página se paró. Hubo una consulta de la cuenta al volver y se reanudaron el precio y los cuadros. |
| Perder WebGL, TV del Valle | Llamar dos veces a `WEBGL_lose_context.loseContext()`, esperando a que se dibuje otra vez entre las dos. | Dos pérdidas confirmadas por el navegador. El motor pasó de la primera a la segunda y a la tercera instancia. Tras cada regreso quedaron un lienzo, una capa de rótulos y el saldo, sin recargar. |
| Rechazar dos montajes tras perder WebGL, portada de Remiendo | Tras volver la red, perder el contexto con la extensión de Chromium. Negar WebGL al lienzo de reemplazo en los dos primeros intentos y llamar a `restoreContext()` en el lienzo original. | Durante la espera se vio la foto y el letrero quedó debajo de la cuenta. Tras la restauración volvieron los cuadros y se conservó el saldo, con un lienzo, una capa y sin recargar. Se liberaron la capa, la luz y el oso de la foto. |
| Medianoche, TV de Remiendo | Llevar el reloj de otra ventana a las 23:53 y dejar que cruce las 00:00 a velocidad normal. Adelantarlo luego a las 05:00. | El dibujo se paró en reposo. Hubo un solo `libro:dia`, una lectura adicional del histórico y el ánimo pasó del 29 al 30 de diciembre. Al amanecer volvieron los cuadros, sin recarga. |
| Cambiar de mapa, portada | Elegir dos veces Reino, Remiendo y Valle en Apariencia. | Se guardaron las seis elecciones. En cada llegada se vio el mapa elegido con el saldo, un lienzo y una capa de rótulos. La página recargó como estaba previsto en cada cambio. |

El entorno no ofrece suspensión física de la PC, una GPU dedicada ni un televisor. Las dos pausas cubren el navegador y el ciclo de vida de la página. Queda por comprobar la reactivación del controlador de una GPU física tras dormir el sistema.

## Cómo repetir la medida

Instala el entorno de pruebas descrito en [Operación](../operacion.md). Desde la raíz, en cuatro terminales, usa un destino por terminal. El guion arranca el servidor local de prueba, inicia una cuenta de muestra y lo cierra al acabar.

```sh
node tests/estancia.mjs valle > /tmp/tv-valle.jsonl
node tests/estancia.mjs reino > /tmp/tv-reino.jsonl
node tests/estancia.mjs remiendo > /tmp/tv-remiendo.jsonl
node tests/estancia.mjs portada > /tmp/portada.jsonl
```

En Linux sin GPU se usó `POR_CPU=1` delante de cada orden. Chromium 161, 1920 × 1080, ANGLE y Mesa llvmpipe, cuatro CPU disponibles para todas las ventanas. El navegador dibujó con WebGL 2 por software. Los FPS describen esta máquina saturada y no permiten estimar la fluidez de un televisor con GPU.

El observador de Three.js conserva una referencia débil al motor y consulta `renderer.info.memory`. Cuenta un cuadro si el motor avanzó desde la última animación de pantalla, aunque haya dibujado varias pasadas. La memoria JS es el espacio usado en el montón de la página. La memoria anónima suma `RssAnon` de los procesos que identifica Chromium en Linux, sin las bibliotecas ni la memoria compartida. No mide la VRAM y puede incluir la memoria de JS, así que no se suman ambas columnas. No se fuerza el recolector de basura. Las muestras se programan con un reloj monótono cada minuto y se usa el intervalo real entre lecturas para calcular la velocidad.
