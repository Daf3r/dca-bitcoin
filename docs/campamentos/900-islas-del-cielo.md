# 900 · Islas del Cielo en la lluvia

La revisión parte de `d33ecd2f`. Los modelos, la animación y las texturas viven en `valle3d/fuente/islas/`. El atlas común se usa a 0,75. Los osos conservan la piel lisa y el tejido en su ropa.

## Cómo repetir la revisión

Con las dependencias de `tests` y `valle3d` instaladas y Chromium disponible para Playwright, desde la raíz del repositorio se puede ejecutar lo siguiente.

```sh
cd valle3d
node --import ./fuente/islas/revision.mjs postales.mjs fuente/islas/seis-vistas.json /tmp/islas-lluvia
DIA=corriente,lluvia,Nochebuena node --import ./fuente/islas/revision.mjs peso-mundo.mjs islas
```

La precarga selecciona las Islas y reúne las entradas diferidas de la tripulación, los oficios, la orilla y las fiestas en el proceso de prueba. Las seis cámaras usan el mismo instante y lluvia de 0,70 a 1920 × 1080. El destino de las fotos se puede cambiar por cualquier carpeta fuera del árbol de trabajo. Se puede omitir `DIA` para medir el calendario completo.

## Qué mirar

| Lugar | Comprobación |
|---|---|
| Salida del arroyo | El agua sigue unida a la boca. El caudal abre las hebras, las rompe y agita la espuma y la bruma del pie. |
| Cuatro caños | Seguir cada desagüe desde el labio hasta las gotas. Tres caen en la laguna y el de proa cae en la ladera. Al escampar cesa el chorro. |
| Laguna y roca | Con cielo gris baja la saturación. Las ondas se abren en el agua y la espuma bordea la roca en capas. El cauce del río y el embarcadero quedan libres. |
| Metas | Los tres paños naranjas llevan los dos picos, también a medio izar. El banderín de la cofa cumple otra función. |
| Camino | Las tablas del muelle se distinguen entre sí y las cuerdas llegan a ambos lados. Queda paso al taller. La subida se hace sobre losas apoyadas en piedra hasta el descansillo. |
| Familia y capitán | El guía puede echarse atrás bajo la sombrilla. Las dos patas del capitán descansan sobre el mirador y el mascarón queda libre. |
| Tripulación | En miniatura se ven las orejas y las mejillas de los cinco de pelo oscuro. Revisar la cesta del vigía con la vela al viento. |
| Campo | Los frutales dejan huecos hacia el agua. Las seis farolas de las curvas son distintas de los marcadores de semanas. Las cinco gaviotas vuelan y vuelven a sus posaderos al anochecer. |

## Alcance de la rama

El selector público y los archivos compilados quedan pendientes de la integración. Al registrar el mundo en la aplicación hay que distinguir la entrada diferida `cueva` de la del valle en `REPITE`, como se hace con las entradas propias de los demás mundos. La precarga de revisión no escribe archivos de producción.
