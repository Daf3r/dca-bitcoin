# 542 · Llega el circo

Idea 41 de [la próxima versión](../proxima-version.md). Una semana al año hay carpa de rayas en el prado, entre el sendero y la laguna.

| Día | Qué pasa |
|---|---|
| 8 de enero | Levantan la carpa, de 14:00 a 17:45 |
| 9 al 13 | Ensayan, de 15:00 a 17:45 |
| 10 al 13 | Función, de 17:45 a 20:00 |
| 14 | La recogen, de 14:00 a 17:45 |

- **Los días** son los del circo dibujado (`cielo.js: HISTORIAS`, del 8 al 12), con dos más. La frase del primer día ya no dice «en la plaza», porque en 3D la carpa está en el prado.
- **La carpa** (`valle3d/fuente/circo.js`) se arma una vez, la primera vez que hace falta, y se estira según `alza` (de 0 a 1, `en-el-pueblo.js: circoDelDia`). Cambia cada minuto, unos cuatro
  centímetros: se nota al rato, no de golpe. El rótulo se cuelga cuando ya está arriba.
- **La función** dura 47 segundos y se repite: malabares, la pelota, el aro, los tres juntos y el saludo con papelillos. El público mira a quien le toca.
- **El ensayo** sale mal a ratos: al globero se le va una bola y la recoge, y el osezno se cae de la pelota y vuelve a subir.
- **El claro**: donde van la pista, la carpa y el público, el prado no tiene matas ni piedras en todo el año. Si no, saldrían a través del aserrín.
- **El camino** (`camina.js: hayCirco`): mientras hay circo, quien va al muelle rodea la pista por delante.
- **La luz**: el prado entero usa ya las lámparas del pueblo (`materiales.js: LUMBRE`); antes, solo hasta la fogata.
- **La cosecha** de enero ([541](541-el-huerto-de-la-abuela.md)) se corre sola al 15: esas tardes ya no están libres.

En el teléfono en vertical, la portada no llega hasta el prado: el circo se ve en la vista de la plaza y en el Modo ambiental, como la fogata.
