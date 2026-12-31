# 817 · Arreglos de enero: los Reyes, los peces y el circo

Cuatro defectos vistos en `main` y corregidos en los cuatro mapas.

## 1. Las coronas de los Reyes
Quedaban en el aire, encima de las orejas. Ahora van a su medida y asentadas en la cabeza (`enseres.js: reyes`), y se ven bien por los seis lados.

## 2. El perro no se les pone delante
El 5 y el 6 de enero los Reyes llegan justo a donde el perro se sienta, y le tapaba la cara al de en medio. Esos dos días se sienta detrás de ellos y los mira (`mascotas.js: CON_REYES`). Los otros once días no estorba, y sigue en su sitio.

`tests/reyes_en_la_tele.mjs` recorre los trece días, a cuatro horas y durante toda la vuelta del perro, desde la portada y desde la plaza.

## 3. Los peces de la cubeta
Las colas flotaban aparte y los dos cuerpos se cruzaban arriba. Ahora cada cola nace en la punta de su pez, con su inclinación, y los dos se abren hacia los lados (`laguna.js`).

## 4. El circo
- **El letrero crece con la carpa.** Aparecía de golpe cuando la carpa ya estaba arriba. Ahora sale a media subida y crece poco a poco, sin aplastarse con la tela (`circo.js`; el sitio lo dice `ROTULO`).
- **El osezno pisa la pelota.** Tenía los zapatos planos sobre una bola, con aire por fuera. Ahora cada pie se inclina con ella.

## Una prueba que dependía del minuto

`tele_3d` falló una vez en GitHub, y no por estos cambios: arrancó a las 19:54:57. A los :05 de cada diez minutos la tele tiene su función y se lleva la cámara, así que se la quitó a la prueba cuando ya estaba en la plaza y el nombre de la fiesta no salió. En la app es lo correcto. Ahora las cinco pruebas que mueven la cámara a mano empiezan en los :06 (`segunda_base.mjs: SIN_FUNCION`) y tienen nueve minutos libres.
