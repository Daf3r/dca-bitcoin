# 892 · Retiros y saldo a la vista

Revisión de los campamentos [792](792-el-letrero-y-el-saldo-a-la-vista.md) y [793](793-la-comision-se-resta-sola.md) con libros ficticios.

## El importe que llega a la wallet

Una selección de 10.000 sats y una comisión de 100 proponen 9.900. Si se vuelve a escribir 9.900 a mano y la comisión sube a 101, la hoja conservaba el permiso para cambiar esa cifra. Rebajaba lo escrito a 9.899 y dejaba guardar. Ahora conserva los 9.900 y, si solo hay 10.000 disponibles, avisa del sat que falta y propone 9.899.

| Caso | Cómo se comprueba |
|---|---|
| Comisión antes o después de marcar | La propuesta descuenta la comisión una vez. Si queda un sat, aparece «llega 1». Si la comisión consume la suma o la supera, el campo queda vacío y la ayuda distingue los dos casos. |
| Importe escrito, borrado o pegado en una línea | La comisión respeta ese campo, aunque su contenido coincida con la propuesta. Volver a marcar compras vuelve a calcular. Quitar todas las marcas conserva lo escrito. |
| Frase y selección | Si se sustituye la cifra de una frase válida, se limpia también su resumen. Una frase que aún tiene errores sigue impidiendo guardar. |
| Dos pestañas | Al reabrir el borrador se recuperan el importe y la comisión. Las casillas empiezan sin marcar. Si la otra pestaña ya vació Quantfury, se rechaza el segundo intento, se actualizan los saldos y queda un solo gasto. |
| Comas | «12,50» sigue siendo válido en dólares. En sats y comisión, «1,000» son mil. Se rechazan «1,5» y «0,125». Antes se aceptaba este último como 125 sats. |

En `hoja.js`, `qf.automatico` indica si la selección sigue a cargo del importe. Comparar las dos cifras perdía la intención al volver a escribir el mismo valor. El botón «Seleccionar todo» también actualiza ahora el borrador, como ya hacían las casillas individuales. Si el importe procedía de una frase, el borrador dejaba antes la cifra de esa frase.

**Alcance de «Seleccionar todo».** Se marcan las filas visibles. Empieza por las diez compras más recientes con saldo estimado y «Ver más» amplía hasta treinta, siguiendo el [70](70-metodo-de-compra.md). La descripción de las treinta «más antiguas» del 793 estaba invertida. Con más compras, el resto se detalla al desplegar la lista completa. Se puede escribir a mano el total recibido. Con el escenario `mil` se verificaron las diez, las treinta y un retiro manual que dejó cero en Quantfury.

## Dos retiros el mismo día

El servidor juntaba las compras y los gastos del día antes de mirar el primer traslado. La comisión del segundo retiro podía restarse antes de la devolución que la pagaba.

| Movimiento de prueba | Quantfury | Mi wallet | Reserva | Saldo |
|---|---:|---:|---:|---:|
| Compra | 10.000 | 0 | 0 | 10.000 |
| Retiro completo | 0 | 10.000 | 0 | 10.000 |
| Vuelven 2.500 | 2.500 | 7.500 | 0 | 10.000 |
| Llegan 2.400 a Reserva y se pagan 100 | 0 | 7.500 | 2.400 | 9.900 |

`fallas_traslados` comprueba las compras del día, cada traslado en su orden y las ventas y gastos al cierre. Cada retiro debe contar con los sats transferidos en ese momento. Además, en un día con retiros, el saldo de Quantfury debe cubrir todos los gastos al cierre. Así se rechaza retirar 2.401 y pagar 100 en el ejemplo. También se rechaza una devolución ordenada después del retiro que la necesita, aun dentro de la misma fecha.

Se conserva la regla de las ventas pendientes de conciliar del [769](769-integridad-del-libro.md). Entre wallets, la comisión sale de la de origen con el envío. En un retiro, el traslado y el gasto se guardan juntos y se pueden corregir por separado. Se verificó con tres wallets. Para corregir un retiro anterior se anuló el traslado, se editó el gasto y se anotó el traslado corregido en su fecha, sin cobrar otra comisión. También se exportaron los dos CSV del ejemplo y se recuperaron los mismos movimientos y saldos en un libro vacío.

Se cotejaron 139.968 combinaciones de tres movimientos con un cálculo independiente de los importes disponibles en cada paso y al cierre. Se aceptaron 8.940 y se rechazaron 131.028. Entre las aceptadas había 442 que el cálculo anterior rechazaba por adelantar gastos del día.

## El paisaje y las cifras

En el [295](https://github.com/Daf3r/dca-bitcoin/pull/295) pasaron las comprobaciones de jardineras, letrero y tarima en los dos niveles de detalle. Se ejercitaron también cambios de claro, cierres e interrupciones en los tres mapas. Para buscar cruces con el texto se proyectaron los límites de las mallas en 144 combinaciones de pantalla, vista, mapa y longitud del saldo. Una coincidencia de rectángulos solo señala dónde mirar. Los casos siguientes se confirmaron en imágenes WebGL con datos de prueba.

| Lugar | Cómo verlo | Qué queda por ajustar en el motor |
|---|---|---|
| Reino, portada | Escenario `portafolio`, 11 h, 1100 × 700 o 568 × 320 | El precio de arriba a la derecha se dibuja sobre la tarima. El ajuste de `ubica` en `reino/mirador.js` depende de la proporción de la escena. En estos dos tamaños no despeja el rectángulo del precio. |
| Remiendo, portada | `portafolio` o `milbtc`, 11 h, 1280 × 720 o 1366 × 768 | El hielo y la lava aún quedan detrás del valor en dólares. La posición de `remiendo/perfil-del-lago.js` es fija y el ancho del saldo cambia. |
| Remiendo, TV | `portafolio`, 19 h, esperar «La cena en la cumbre» en 568 × 320 o 844 × 390 | La ficha de la izquierda cubre parte de la familia. Durante la cena, `montar.js` pide el encuadre `cena`. El paseo de Remiendo define `cumbre` y falta un ajuste para `cena`. |

Estos encuadres quedan para la revisión de la escena. Se conservaron los archivos del motor y del modo TV.

## Cómo repetir las pruebas del repositorio

Con las dependencias de la aplicación y de las pruebas instaladas, desde la raíz del proyecto.

```sh
node tests/test_lib.mjs
node tests/retirar_todo.mjs
node tests/hoja_segura.mjs
python3 tests/test_api.py
node tests/paisajes_de_la_villa.mjs
node tests/mirador_del_reino.mjs
```

La prueba de API ejecuta también `retiros_del_dia` de `tests/integridad.py`. Para comprobar el fallo anterior, se pueden ejecutar las mismas pruebas nuevas en una copia temporal anterior al arreglo. El caso de los dos retiros daba HTTP 400 y la segunda comisión se revertía. Ahora devuelve 201 y la misma operación con un sat de más sigue devolviendo 400.
