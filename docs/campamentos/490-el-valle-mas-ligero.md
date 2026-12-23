# Campamento 490 · El valle más ligero en un monitor rápido

El dueño ve el valle en 3D en un portátil con pantalla de 1920 × 1080 a 240 Hz y una RTX 4060. Daba 169 cuadros por segundo. Pidió aligerarlo **sin
quitar nada**.

## Qué pesaba

Se midió con una página que dibuja el valle con cada vez más carga (`node compilar.mjs --grafica <carpeta>`, ver [LEEME](../../valle3d/LEEME.md)):

- Los puntos de la pantalla casi no cuestan: en 4K tarda lo mismo que en 1080.
- El procesador va sobrado: 1.4 ms por cuadro.
- **Mandan los triángulos.** El valle entero son 1.8 millones; el cuadro en que además tocan las sombras y el reflejo llegaba a 3.4. A 240 Hz todo tiene
  que caber en 4.2 ms.

Y casi todos esos triángulos no se ven. Desde la portada un osito mide sesenta puntos de alto y tiene veinte mil.

## Qué se hizo

| | Antes | Ahora |
|---|---|---|
| Lo que se ve, desde la portada | 1.83 M | 1.14 M |
| Las sombras, cuando tocan | +1.13 M | +0.16 M |
| El reflejo de la laguna, cuando toca | +0.49 M | +0.34 M |
| Vértices que calcula la gráfica en lo que se ve | 2.19 M | 1.10 M |
| Todo junto, desde la plaza | 3.25 M | 2.17 M |

1. **Lo que no cabe en un punto no se dibuja** (`app/static/detalle-3d.js` y `valle3d/fuente/detalle.js`). De cada pieza se prepara otra lista de
   triángulos sobre sus mismos vértices. La forma no se aparta más de 0.6 puntos de la pantalla; en los ositos, 0.2, porque el cachete y los botones van
   a menos de un punto de la piel y con más holgura la piel los tapa. También cuenta **cómo le da la luz**: en un muro liso, la luz del canto no se
   corre por la pared (la fachada de la iglesia fue la que lo enseñó). Al acercarse la cámara vuelve la pieza entera.
2. **Las sombras de lo quieto se guardan** (`sombras.js`). La montaña, el bosque y las casas se dibujan desde el sol una vez, se copia el resultado y
   encima solo se dibuja a quien se mueve. Nadie dice qué está quieto: se mira. Lo que lleva seis veces igual entra; si se mueve, sale y se le pide
   el triple para volver. El resultado es idéntico punto por punto.
3. **Cada vértice, una vez.** El pasto y las bombillas de Navidad repetían los suyos.
4. **Las sombras y el reflejo van por reloj**, unas 45 veces por segundo, y no en uno de cada dos cuadros. A 60 Hz no cambia nada.
5. **El bosque va en tres franjas** también en el PC: de cerca no se dibuja la que cae fuera.

El cálculo tarda unos segundos y va en un hilo aparte (`dia-3d.js: hiloDelDetalle`), así que la escena no pierde un cuadro mientras tanto. Si el
navegador no deja abrir el hilo, se hace a ratos en la propia página. Vale igual para el teléfono.

De paso: al montar el valle por segunda vez en la misma página (por ejemplo, en el Modo ambiental), las bombillas de los aleros y las coronas salían
repetidas. Ya no.

## Lo que hay que saber

- Una pieza que se dobla en el sombreador (una bandera) o que se enseña a trozos (las doce uvas) lleva `userData.entera = true`: con menos cortes, su
  dibujo se saldría del paño.
- Las fotos y las postales (`foto: true`) dibujan siempre todo. `entero: true` lo apaga para comparar; `valle.ahorra(false)`, en marcha.
- `valle.ahorro` dice cuántas piezas hay, cuántas faltan por calcular, cuánto se ahorra y cuántas veces se rehicieron las sombras.
- La prueba es `tests/valle_ligero.mjs`: las formas sin navegador, y el valle de cerca comparado punto por punto con el de siempre.
- **Los cuadros por segundo en el equipo del dueño no se pueden medir aquí**: esta máquina no tiene gráfica. Se miden con la página de prueba.
