# 937 · Cerrar el 3D después de visitar la orilla

Tras visitar la orilla en la tele y apagar el 3D, el lienzo desaparecía de la página, pero algunos objetos de Three seguían vivos. La segunda apertura dejaba otro conjunto en memoria. Se repitió la prueba sin recargar el documento. La referencia fue `541b44cc`.

## Qué se libera y cuándo

| Lugar | Qué retenía el mapa | Cuándo se libera |
|---|---|---|
| Los cinco mapas | Los carteles compartían la madera. Al retirar los grupos de la orilla, el recorrido final ya no encontraba su material ni las dos geometrías. | `carteles.js` y `orilla.js` retiran los recursos comunes al destruir la orilla, incluso si quedó un lugar a medio armar. Siguen disponibles al cambiar un letrero. |
| Tortuga | `vida-playa.js` guardaba el grupo y su función de suelo. `en-la-arena.js` guardaba la tela compartida de la hamaca y la vela por fuera de la lista de materiales. | El grupo suelta su suelo si aún le pertenece. La tela usa la lista que ya se libera al cerrar la orilla. |
| Tortuga | `atras-tarde.js` conservaba las olas y la función que sabe si la playa está lista. Una descarga tardía podía armar la playa que se acababa de cerrar. | Al apagar se restablecen los dos enlaces de ese montaje. La descarga solo arma las olas si sigue siendo el mismo grupo. |
| Islas | `islas/puerto.js` conservaba la malla del puerto y por sus padres se llegaba al resto de la escena. | Se integra `b3241fde` sin cambios. El cierre solo suelta `LONAS.puerto` si sigue apuntando al puerto que se está apagando. |
| Remiendo | Las dos cuerdas de un rótulo de tela compartían una geometría y un material. Ninguno estaba en la lista que se retiraba con el rótulo. | `letras-cielo.js` añade una de las dos cuerdas a la lista. Se libera cada recurso una sola vez al retirar el cartel, aunque la tele siga encendida. |

## Dos apagados en el mismo documento

Chromium 161.0.8219.4 y datos ficticios. En cada pasada se abrió la portada, se entró en la tele, se viajó a la orilla, se salió de la tele y se apagó el 3D. Se midió a los 1,8 segundos y otros 5 segundos más tarde, sin reabrir. Se volvió a abrir el mapa y se repitió el recorrido. Cada lectura incluye dos recolecciones forzadas. Se comprobó que el lienzo desapareciera, que el nuevo mapa se viera y que no hubiera errores ni peticiones fuera del servidor local.

La tabla muestra la memoria externa que informa V8 (`backingStorageSize`), en MiB. Cada flecha va de la referencia al cierre. La última columna es otra ejecución de la referencia tras probar el cierre. Las dos columnas de apagado corresponden a la espera completa. La lectura al volver incluye el mapa nuevo encendido.

| Mapa | Apagado 1 | Apagado 2 | Tras reabrir dos veces | Diferencia al volver | Al retirar el cambio y volver dos veces |
|---|---:|---:|---:|---:|---:|
| Valle | 148,41 → 39,68 | 256,52 → 39,33 | 321,73 → 104,30 | 217,43 | 321,41 |
| Reino | 191,41 → 50,21 | 338,23 → 52,24 | 434,30 → 148,49 | 285,81 | 431,06 |
| Remiendo | 161,29 → 45,58 | 273,31 → 45,10 | 345,21 → 116,14 | 229,07 | 341,94 |
| Tortuga | 154,25 → 40,77 | 268,37 → 41,22 | 340,09 → 111,05 | 229,04 | 338,15 |
| Islas | 195,40 → 55,92 | 334,04 → 54,86 | 440,30 → 162,10 | 278,20 | 441,95 |

Se siguieron referencias débiles al motor, la escena, el renderizador, el lienzo y el contexto. En la referencia sobrevivían una escena, un renderizador, un lienzo y un contexto por vuelta. El objeto exterior del motor sí se liberaba. Con el cierre quedaron **cero objetos anteriores de las cinco clases** en los dos apagados, en las esperas y al volver. Al retirar el cambio reapareció el patrón de uno y luego dos en los cinco mapas.

La medición usa el doble de WebGL de las pruebas del libro y el JavaScript de la app compilada. Los valores fluctúan con los trabajos de fondo. El criterio de cierre es la desaparición de los objetos anteriores. De estas cifras no se deduce la memoria de una tarjeta gráfica, el crecimiento por hora de una tele encendida ni el ritmo al deslizar.

## Los dos hilos

La comprobación independiente usa WebGL 2 por software. Se creó, dibujó y destruyó el rótulo ocho veces en escritorio y ocho en teléfono. Al final de cada serie, en la referencia quedaban ocho geometrías, 32 búferes, ocho matrices de atributos de vértice y un programa adicional. Con el cambio todos volvieron a su valor de partida después de cada cartel. La retirada reprodujo los contadores originales. Coincidieron los 6 281 280 píxeles de los 16 pares, las llamadas y los triángulos. El control al ocultar los hilos cambió 802 píxeles en escritorio y 808 en teléfono.

## Cómo repetirlo

- `node tests/expediciones.mjs cierre_del_valle` comprueba la descarga tardía, dos montajes que se solapan, la tela, la madera y las cuerdas. Sin el primer arreglo se arma una playa apagada. Sin el de las cuerdas no se recibe ninguno de los dos avisos de liberación.
- `cd valle3d && node fuente/islas/comprobar.mjs` cubre dos puertos y el cierre tardío del anterior.
- Se actualizaron once paquetes de la app en una sola ejecución final de `node compilar.mjs --app` en `valle3d`. Los que contienen el rótulo de tela también se generan con ese comando. `node tests/la_malla.mjs` conserva los límites. Islas con sus piezas suma 118,8 KB sobre el Valle, con tope de 120 KB.

Para la medición, usar copias separadas con sus dependencias. `BASE` apunta al árbol de `541b44cc`, `CIERRE` a este cambio, `LAB` al [laboratorio de memoria](https://github.com/Daf3r/dca-bitcoin/tree/cc190d9f0f5e4efbdfa8f0229f058513b9f90da4/docs/campamentos/896/sondas) y `HILOS` a las [sondas del rótulo](https://github.com/Daf3r/dca-bitcoin/tree/84ee7938dd1e80f854fa8a9a6192498c67bcda24/docs/campamentos/937/sondas). Las dos últimas variables apuntan a las carpetas de las sondas dentro de sus respectivos árboles. Ejecutar desde una carpeta de resultados vacía.

```sh
set -eu
for mapa in valle reino remiendo tortuga islas; do
  for paso in antes cierre vuelta; do
    arbol="$BASE"
    if [ "$paso" = cierre ]; then arbol="$CIERRE"; fi
    VILLA_896="$arbol" TELE_896=1 VISTA_896=orilla DIBUJO=logico VUELTAS=2 \
      node "$LAB/relevos.mjs" visita "$mapa" > "$mapa-$paso.jsonl"
  done
  node "$LAB/compara-visita.mjs" "$mapa-antes.jsonl" "$mapa-cierre.jsonl" "$mapa-vuelta.jsonl"
done
for perfil in pc telefono; do
  for paso in antes cierre vuelta; do
    arbol="$BASE"
    if [ "$paso" = cierre ]; then arbol="$CIERRE"; fi
    VILLA_937="$arbol" node "$HILOS/hilos.mjs" remiendo "$perfil" > "$perfil-$paso.json"
  done
  node "$HILOS/compara-hilos.mjs" "$perfil-antes.json" "$perfil-cierre.json" "$perfil-vuelta.json"
done
```
