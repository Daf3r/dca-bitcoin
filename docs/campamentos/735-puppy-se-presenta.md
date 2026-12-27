# 735 · Puppy se presenta

Su nombre es **Puppy**, y así se le dice en toda la app.

![La tele en los tres mapas, el teléfono, las novedades, «Mi osito» y sus tres retratos](../pulido-visual/el-peluche/en-la-app.webp)

- **Al tocarlo** sale su nombre, como con los vecinos, en la plaza y en la cumbre. El letrero va por encima del gorro para no taparle la cara (`styles.css`).
- **«Mi osito»**: después de «Quién eres», su retrato y dos frases que cuentan quién es. No se puede escoger: ya tiene dueño. Solo sale donde el valle está en 3D; donde no hay, él no está.
- **La guía** y **las novedades** llevan su retrato. Una novedad puede escoger quién la cuenta con `oso` (`cambios.js`).
- **Un retrato por mapa**, con su uniforme de ahí: `oso-puppy.webp`, en `static/`, `static/reino/` y `static/remiendo/`. Se hacen con `node valle3d/retratos.mjs` y `valle3d/fotos.py`, con su toma en `ositos.json`.

## La tele y el Modo ambiental
- **La cena va primero**: mientras dura, la cumbre es el lugar al que más vuelve la cámara del paseo, salvo que haya fiesta en la plaza, y se queda 75 segundos (`director-camara.js`). El cartel dice «La cena en la cumbre».
- **La cocina** sale en la visita a la plaza, con «Cocina Puppy».
- En «Recorrer el valle» y desde la cumbre también se cuenta que están cenando (`arriba-3d.js: CENA`).
- Ni el saldo ni el letrero cambiaron de sitio. A 1920 el cartel queda debajo de los cuatro; a 1366, en el valle, llega justo al codo del de la camisita sin taparlo.
