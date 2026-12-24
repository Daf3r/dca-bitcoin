# 580 · La noche de los farolitos

Idea 28 de [la próxima versión](../proxima-version.md). El 7 de septiembre, de 17:45 a 22:00, el pueblo se alumbra con papel, como en Ahuachapán: es la víspera del nacimiento de la Virgen y allá cuelgan
faroles en fachadas, calles y plazas desde hace más de siglo y medio. La mañana y la tarde de ese día siguen siendo de la moneda (`moneda`), que ahora termina a las 17:45.

- **Los faroles** (`valle3d/fuente/farolitos.js`): unos 125, de tres formas (casita, farol de seis lados y estrella) y varios colores. Están al pie de los postes, en la entrada de la iglesia, por toda la
  orilla de la plaza, en puertas y ventanas, en las cuerdas, el kiosco, la ceiba y un arco de madera. En el centro hay una estrella hecha con diez casitas.
- **Lo que cuestan**: tres llamadas de dibujo, una por forma, y una más para los halos y la luz del suelo. La vela no es una luz de verdad: el sombreador pinta el papel más claro donde está la
  llama, según desde dónde se mira. Nadie toca fuego: la candela va dentro del papel.
- **Sin postes** (`fechas-3d.js: laLuz`): usa la noche sin luz del [533](533-la-noche-que-se-va-la-luz.md), sin ronda del farolero. De 17:30 a 22:00 no se prende ningún poste y se ve la Vía Láctea. Las
  ventanas del pueblo no se apagan. A las diez se recogen los faroles y vuelve la luz. Si alguien cumple años o se llega a una meta, esa noche hay postes: primero el pastel.
- **Qué hace cada quien**: la maestra, la osezna y la panadera rodean la fuente, cada una con su farol colgado de una vara. Al principio daban la vuelta a toda la
  plaza, pero pasaban por delante del osezno y del cartero. El osezno levanta una casita, la enseña y la deja en su sitio. El
  cartero endereza la estrella del arco. La abuela mira la estrella del suelo y el músico toca. El globero descansa: con su puesto, tapaba el paso.
- **Los faroles de la mano** cuelgan a plomo de la punta de la vara: `remata` los pone ahí en cada cuadro, después de los gestos. Son del mismo montón que los demás, así que no suman llamadas.
- **Esa tarde no llueve** (`cielo.js: lluviaDeCalendario`), como en las demás fiestas del año. Con lluvia quedaban charcos y vapor hasta las nueve: sin postes, los charcos parecían huecos y el vapor
  tapaba la luz del papel.

En la demostración, `?hora=noche&turno=ahuachapan&apagon=0.01`. En la app, `libro.dia` = `2027-09-07` y `libro.hora` = `19`.

Pruebas: `valle_3d.mjs` (la fecha, los postes, el cumpleaños y el peso) y `movimiento.mjs --fino ahuachapan`.
