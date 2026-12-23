# Próxima versión

El 23 dic 2026 el dueño preguntó qué le faltaba a la app. Leyó esta lista, dijo «eso será la nueva versión» y mandó lo que ya había a `main`.
**Secciones nuevas no hacen falta**: lo que falta es acabado. En este orden:

1. **Que los ositos vayan de un lugar a otro.** Hoy, al cambiar de escena, cada uno se recoge y reaparece ya en su puesto (unos 1.7 s). Que
   lleguen caminando, se crucen, se saluden y hagan cosas juntos: compartir un paraguas, pasarse un plato, el perro detrás del cartero. Se
   cambia en `valle3d/fuente/momentos.js` y `vida.js`; las ideas de cada escena están en [valle-3d-guiones.md](valle-3d-guiones.md), en «Se
   puede mejorar». Cuidado: todo sale del reloj, sin estado que guardar, y nadie tapa a nadie.
2. **Un solo estilo en Gráficos.** «Sats por dólar», «Año por año», «Más bajo / Más alto» y el tren de «Pulso de la red» siguen en dibujo
   plano junto a tarjetas con foto en 3D (`app/static/foto.js`).
3. **Sonido propio de cada escena.** El Modo ambiental ya tiene agua, brisa y notas (`sonidos-valle.js`), siempre apagado hasta tocarlo.
   Que cambie con lo que pasa: la guitarra, la campana, la lluvia, los grillos. Sin muestras de fuera.
4. **El valle en 3D en la tele**, si la tele lo aguanta. Hay que medirlo en la de verdad antes de empezar.
5. **Uso real**: el 3D dentro de la app en la PC y el teléfono del dueño, con los menús encima. De eso depende si algún día viene encendido.
   El recorrido está en [pruebas-aparatos.md](pruebas-aparatos.md).

Cada escena que cambie cambia también su ficha en los guiones, en el mismo commit.
