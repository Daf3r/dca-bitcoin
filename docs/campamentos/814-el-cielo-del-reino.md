# 814 · El cielo del reino, de cerca

La tarima que flota junto al castillo tiene once historias, y la tele las enseñaba con un solo plano quieto. El dueño pidió enfocarlas. Ahora cada una tiene su toma, y sale una distinta cada hora.

1. **Subida.** Desde abajo se ve la tarima flotando, con el telón cerrado. La cámara sube y llega cuando se abre.
2. **La historia.** Va a los dos que actúan, a lo que se mueve justo cuando se mueve (la campana, los faroles, las gotas, el molino, el puente de agua) y a la cara de quien reacciona.
3. **El duelo.** Siempre del mismo lado, sin cortes a mitad de un golpe, y hasta la inclinación final. Sale dos o tres veces al día.
4. **Salida.** Se abre antes de que el telón se cierre, hasta que se ve el reino debajo.

Las caras van a la derecha de la tarjeta del saldo o más abajo que ella.

**Las visitas al prado**, cuando los cinco bajan con los hermanos y Puppy, también se siguen de cerca: quien llega, la prueba y la despedida.

## Dónde está

- `valle3d/fuente/reino/tomas-cielo.js`: `HISTORIAS` y `VISITAS` (segundo, punto, metros a lo alto y lado), `ORDEN` (cuál toca a cada hora) y `EN_EL_CIELO` (lo que el director de la tele puede ir a ver cuando le toque).
- `mirador.js: cita` cierra el telón y lo vuelve a abrir con la función pedida; `deCerca` la mantiene completa mientras la tele la mira.
- `los-juegos.js: retos` dice a qué hora son las visitas de hoy.
