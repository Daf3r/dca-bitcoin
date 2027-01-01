# 938 · Qué ritmo puede dividir la pantalla

Propuesta de la parte C para comparar, todavía sin conexión a la aplicación. El sitio que tomaría la decisión es `valle3d/fuente/montar.js`, al entrar en `pinta(ahora)` y antes de modificar el tiempo del motor. La opción libre sería el comportamiento actual.

## Por qué importa la frecuencia

Si el navegador entrega un pulso cada 4,17 ms, presentar en el siguiente pulso a veces y dos pulsos después otras veces alterna intervalos de 4,17 y 8,33 ms. Dibujar una vez cada dos pulsos da 8,33 ms constantes cuando el equipo llega a tiempo. El trabajo que dura más sigue siendo un problema. Un limitador no consigue que una escena que tarda 12,5 ms se termine en 10.

Un objetivo fijo de 120 no divide todas las frecuencias. En 144 Hz los dibujos uniformes más cercanos son 144 y 72 por segundo. Solicitar 120 exige mezclar intervalos de uno y dos pulsos. Para no introducir esa irregularidad ni bajar de 100 por esa decisión, la propuesta deja libre esa pantalla. Lo mismo ocurre a 165 y 180 Hz.

## Ensayo con reloj artificial

```bash
node docs/campamentos/938/sondas/reloj.mjs
```

El [reloj](938/sondas/reloj.mjs) ejecuta el [selector](938/sondas/ritmo.mjs) durante 7 200 pulsos y excluye los 720 iniciales de la comparación de régimen estable. Las cifras describen la salida del modelo. No proceden de una medición de hardware.

| Pantalla virtual | Carga por dibujo, en pulsos | Libre, cuadros/s | Opción, cuadros/s | Intervalos con la opción |
|---|---|---:|---:|---|
| 240 Hz | Uno | 240 | 120 | 8,33 ms |
| 240 Hz | Secuencia 1, 1, 2, 1, 2, 1, 2, 1 | 174,56 | 120 | 8,33 ms |
| 240 Hz | Dos | 120 | 120 | 8,33 ms |
| 240 Hz | Tres | 80 | 80 | 12,5 ms |
| 144 Hz | Uno | 144 | 144 | 6,94 ms |
| 60 Hz | Uno | 60 | 60 | 16,67 ms |
| 360 Hz | Uno | 360 | 120 | 8,33 ms |

La secuencia se aplica a los dibujos. Cuando la regla deja pasar un pulso sin dibujar, en el modelo el navegador puede entregar el siguiente. No hay cola de GPU, interacción con el compositor, cambios térmicos ni variación de frecuencia por ahorro de energía. El modelo también presupone que quien adelanta un dibujo sigue midiendo el tiempo desde el último que se presentó.

## Protecciones

- Contar los intervalos de las solicitudes de animación. Con una cola fija de 96, pedir que haya al menos 30 intervalos simples, 92 compatibles con una frecuencia y dos ventanas consecutivas con la misma estimación. Una estimación dudosa deja libre el dibujo. La decisión se aplica solo cuando la opción se ha elegido expresamente y existe un divisor entero con margen para llegar a entre 100 y 120.
- Al salir de una pausa, al volver el reloj atrás, al cambiar de monitor o al perder la cadencia, dar paso al dibujo. Si se omite un pulso, pedir el siguiente sin actualizar `antes` ni adelantar la animación.
- Mantener aparte los teléfonos, la ventanita, las fotos, el movimiento reducido y el primer dibujo tras cambiar el tamaño del lienzo o reponer el contexto. Para las pruebas de la app hay que conservar el reloj de las escenas y las vistas de la tele. No se modificó su código.
- Prueba que falló y ya pasa en el modelo. Al cambiar de 300 a 150 Hz, el intervalo nuevo era exactamente el doble del antiguo. La primera regla seguía esperando al tercer pulso y se saltaba el primero en la pantalla nueva. Ahora se libera si se detecta un múltiplo intermedio o cuatro pulsos tardíos seguidos. Se prueban siete cambios de frecuencia, paso a libre, pausas, pequeños cambios de intervalo y carga sostenida. Se conserva el paso original del teléfono a 60, 90 y 120 Hz.

## Decisión que corresponde al dueño

Para la pantalla rápida, comparar libre con la opción de pulso uniforme en la misma vista tanto en la portada como en la televisión. Medir intervalos, percentil 95 y 99, tirones sobre 16 ms, pérdida de respuesta al arrastrar y si la simulación avanza el mismo tiempo. Invertir el orden y repetir. Un equipo que ya da 240 estables puede perder respuesta sin mejorar la regularidad. Mantener libre por defecto hasta que se haya visto la comparación. No se promete reducción de consumo sin medir energía.

## Prueba con los cinco motores después del #305

Con `019ad21a` se inyectó la decisión de [ritmo](938/sondas/ritmo.mjs) solo en la copia en memoria que usa la sonda [motor](938/sondas/motor.mjs). El motor arma la escena y lleva el reloj, el tren y la cámara. El controlador de las pruebas simula los comandos de dibujo. Se usa un lienzo de 1 280 × 720 en PC o 390 × 844 en teléfono, nivel fijo 0, y 120 pulsos previos para salir del arranque. En el Reino, el Remiendo, el Valle, la Tortuga y las Islas se obtuvo exactamente la misma secuencia.

| Simulación | Pulsos por serie | Dibujos libres | Mientras identifica la frecuencia | Opción solicitada | Tras retirarla | Llegada a la plaza |
|---|---:|---:|---:|---:|---:|---:|
| PC, 240 Hz | 240 en 1 s | 240 | 216 | 120 | 240 | Pulso 156, 650 ms |
| Teléfono, 120 Hz | 240 en 2 s | 60 | No se aplica | 60 | 60 | Pulso 80, 667 ms |

La cámara viaja con `ve('plaza', 0, .65)` y regresa a la portada al retirar la opción. Se requiere una distancia de más de un metro, la vista y llegada correctas y el avance íntegro del reloj. En las ventanas estables de PC cada intervalo ocupó dos pulsos y al retirar la opción volvió a ocupar uno. En teléfono ocupó cuatro en las tres series. Se comprobó que no hubiera pulsos con dos dibujos, cambios de nivel ni errores de página. El viaje y el número de intervalos se miden en la simulación. Para valorar la fluidez aún faltan la pantalla física y el compositor del navegador. La caída observada al desplazar la página en Brave sigue pendiente de explicación.

```bash
for mapa in valle reino remiendo tortuga islas; do
  for pantalla in pc telefono; do
    node docs/campamentos/938/sondas/motor.mjs "$mapa" "$pantalla" || exit 1
  done
done
```


## 895 · Comparar un solo cambio en la computadora

[El generador](938/sondas/comparar-pc.mjs) reúne los cinco paisajes de la misma revisión y el cronómetro de [la investigación 895](https://github.com/Daf3r/dca-bitcoin/tree/b7e632c5f70d83c7e6f74be7698a044c155c87c1/docs/campamentos/895/sondas). Se ejecuta localmente. El HTML terminado incluye las librerías, el ayudante y las licencias. Se puede abrir sin red y sin la consola. No pide el libro, no lee saldos y no registra el equipo. `SONDAS_895` indica la raíz de la investigación y `VILLA_938` la copia exacta de la app que se quiere comparar. Los módulos de construcción requieren las dependencias de `valle3d` instaladas.

```sh
p=docs/campamentos/938/sondas
SONDAS_895=../investigacion VILLA_938=../referencia-305 MARCA_895=019ad21a \
  node "$p/comparar-pc.mjs" > /tmp/Mapas-895-dia.html
```

El selector separa cinco pruebas. Se ejecuta solo el contraste elegido. E es una entrada que no interviene en los pares. A mantiene la versión actual. B aplica únicamente la opción señalada mientras dura esa prueba. El primer mapa alterna `EABBA` con `EBAAB` en el siguiente. Se puede invertir la serie entera. Cada letra monta y cierra su propio motor.

| Recorrido | Segundos visibles por letra | Qué cambia únicamente en B | Qué hay que vigilar |
|---|---:|---|---|
| Primera lluvia gradual | 14 | Preparar la variante de reflejo del frente y las gotas de los tejados durante el día | Intervalo en la entrada del agua y peor dibujo del recorrido completo |
| Primera lluvia brusca | 14 | Idéntico anticipo, con el agua de golpe | Separar un salto artificial de la transición normal |
| Lluvia gradual completa | 34 | Idéntico anticipo, con tiempo para terminar | El nivel y el frente han de llegar a uno. Solo AB o BA, repetir en orden inverso antes de decidir |
| Visita, nieve y fiesta | 17 | Reservar la fiesta antes de que llegue | Comprobar la visita, la nieve, la fiesta, los cohetes y la retirada. Incluir el pico de la reserva y el gasto del resto de la prueba |
| Portada y cámara de TV | 16 | Solicitar el divisor solo en escritorio y retirarlo al final | P95, P99, exceso y recuentos durante portada, plaza y cámara de tele. Confirmar que la cámara llegue y que al acabar se recupere el ritmo libre |

El calendario comprimido del cuarto recorrido sirve para aislar trabajo y no representa un día real. La cámara de tele usa la entrada del motor sin cargar la interfaz ni los guiones de la televisión. La opción de cadencia cambia el número de dibujos y exige una decisión independiente. Mantiene la hora de la animación. En el teléfono se comprueba que no se active.

**Uso.** Conservar ventana, zoom, visibilidad, alimentación y las demás condiciones. Al terminar usar **Guardar texto**. El informe copiable sirve para leer un recorrido. Los pares requieren el TXT completo. El [lector](938/sondas/compara-dia.mjs) comprueba la revisión, las respuestas del ayudante, el tamaño, el perfil, el orden de la serie, los límites de cada tramo y las sumas. Vincula el pico total al mismo cuadro de uno de los tramos. Descarta la diferencia de GPU si un miembro del par perdió el reloj o hay consultas sin resultado. A menos B da una cifra positiva si disminuye el coste. Las cifras de JS y GPU se pueden solapar.

```sh
node "$p/compara-dia.mjs" /ruta/al/resultado.txt
node "$p/verifica-dia.mjs" /ruta/al/resultado.txt
```

[El autocontrol](938/sondas/verifica-dia.mjs) comprueba también la lectura con finales de línea de Windows, 24 rechazos por cambios o pérdidas de información y un par con consultas gráficas pendientes. Los resultados de la máquina del dueño se mantienen fuera del repositorio. Un enlace menos al llover o un intervalo más corto en una sola pasada no bastan para integrar. Hace falta que el efecto se repita en ambos órdenes y que no se haya trasladado el coste a la apertura o a otro tramo.


### Control del archivo que se entrega

SHA-256 del HTML generado sobre `019ad21a` con la 895 de `b7e632c5`, `28b2cabddbf0dc2f4407effe22a20056c3ffccd9795c43e0a2648ef96ea5a9f5`. Se abrió directamente desde disco con la red desactivada. El control cuenta los ciclos del motor, el envío de consultas y su cierre. El dibujo y el reloj de la tarjeta se sustituyeron en el navegador de laboratorio para recorrer el protocolo. Los datos siguientes sirven para comprobar la sonda. Los tiempos y la ganancia física en la computadora están pendientes.

| Recorrido | Alcance | Aperturas completas | Pares legibles |
|---|---|---:|---:|
| Primera lluvia gradual | Cinco mapas | 25 | 10 |
| Primera lluvia brusca | Remiendo, perfil de teléfono | 5 | 2 |
| Lluvia gradual completa | Islas | 2 | 1 |
| Visita, nieve y fiesta | Cinco mapas y una serie independiente del Reino | 30 | 12 |
| Portada y cámara de TV | Tortuga y Valle, dos relojes de prueba | 10 | 4 |
| Total | Siete archivos de salida | 72 | 29 |

La primera ejecución rápida de dos recorridos completos usó por error el reloj acelerado mientras el navegador aún estaba arrancando al ayudante. El control se detuvo y evitó guardar resultados incompletos. Se repitió con el reloj de prueba parado solo a partir de la aparición del primer lienzo, después del control real del ayudante. Los tiempos de espera de la página no se modificaron. Los siete archivos finales pasaron por `verifica-dia.mjs`. Hubo 24 rechazos previstos en cada uno y se verificó el caso de una consulta de GPU pendiente. Se hizo otra prueba bloqueando el ayudante. No comenzó la serie de cuadros.


### Verificación del ritmo con el módulo de detalle activo

Se repitió `motor.mjs` con la comprobación de [origen y respuestas](932/sondas/origen.mjs). Los diez montajes registraron 527 respuestas en escritorio y 568 con el perfil de teléfono. Todos los procesos auxiliares se cerraron y se mantuvo el nivel 0.

| Perfil | Pulso de la prueba | Libre | Detección | Con la opción | Tras retirarla |
|---|---:|---:|---:|---:|---:|
| Escritorio, cinco mapas | 240 Hz | 240 | 216 | 120 | 240 |
| Teléfono, cinco mapas | 120 Hz | 60 | No se solicita | 60 | 60 |

Las columnas cuentan dibujos por **240 pulsos**. En escritorio equivalen a un segundo de reloj de prueba. En teléfono son dos segundos y se mantienen 30 dibujos por segundo incluso cuando el ensayo solicita dividir el ritmo. No se ha activado esa opción para la app. El recorrido comprueba que la cámara llega y vuelve. No establece si conviene limitar una pantalla física ni si la caída al desplazar la página en Brave se ha corregido.
