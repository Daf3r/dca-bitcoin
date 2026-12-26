# 665 · Los diez llegan después de pintar

Lote 21, PR C. Diez osos disfrazados, sus cosas, sus guiones y sus luces pesan 45 KB comprimidos. Si fueran en la portada, el mapa pasaría de los 120 KB que se le permiten. Van en su
propio archivo, que se pide con el valle ya pintado y asentado; mientras llega, en la plaza manda el guion de siempre, y al llegar entran caminando, como en cualquier cambio de turno.

## Cómo funciona
- **`aparte.js`** tiene dos funciones: `hay(nombre)`, lo que ya llegó, y `trae(nombre)`, que lo baja una vez con la misma versión que el valle.
- **Va sin librería.** El valle le presta Three y lo que ya tiene: `presta.js` está vacío en el código y se escribe solo al compilar. Así no hay dos copias de nada.
- **Qué va aparte** se apunta en `mundos.mjs: APARTE`. `paraLaApp` compila en tres vueltas: qué lleva el valle; el archivo, con lo que el valle no tiene; y el valle otra vez, con lo que presta.
- **Cuándo se baja**: `guiones-mundo.js: losEspera`. De 22:00 a 4:00 no hace falta y no se baja.
- **Si no llega**, se queda lo de siempre y se intenta otra vez cuando cambie la hora. Lo mide `CAIDA=1 node tests/los_diez.mjs`.
- **En las herramientas y las pruebas** ya viene todo dentro.

**Cuidado**: lo que el archivo aparte importe de un módulo compartido se queda en la portada. Pedir el objeto `UTILERIA` entero metía 12 KB. Importa funciones sueltas.

## Lo que aprendió el motor de la plaza (`momentos.js`)
Sirve en los tres mapas, pero solo el remendado lo usa. El valle y el reino salen idénticos, punto por punto, en 24 fotos.

| En un guion | Para qué |
|---|---|
| `aire: { dura, pisa, va }` | Quien llega por el aire. Con `pisa`, nadie camina por donde aterriza, y baja cuando los demás ya pasaron |
| `relevo: { quien, dura, alza }` | Dos osos que se relevan en el mismo sitio y la misma postura: el rey que anda y el que se sienta |
| `ve(u, viaje)` | Quién se ve en cada segundo: el que trepa se pierde entre las hojas |
| `prende()` | Cuánto alumbra cada farol, cuando los prende alguien de la plaza |

## Los ajustes de peso
Sin estos tres, siete fechas pasaban de 3.6 millones de triángulos:
- Los diez, lo que llevan y quien se viste para una fiesta no se reflejan en el agua.
- El hierro del camino no hace sombra mientras se mira la portada; de cerca la recupera.
- El prado del frente, tampoco.
