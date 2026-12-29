# 868 · Los árboles, y uno grande para la plaza de cada mapa

El primer turno del plan ([865](865-el-plan-por-zonas.md)): los pinos eran conos lisos, los demás árboles y las matas, bolas, y en la plaza de los tres mapas estaba la misma ceiba. Ahora las ramas y las hojas son de verdad, y cada plaza tiene su árbol.

| Antes | Ahora |
|---|---|
| ![La plaza del valle con la ceiba de bolas](868/plaza-valle-antes.webp) | ![La ceiba del valle](868/plaza-valle-ahora.webp) |
| ![La plaza del reino con la misma ceiba](868/plaza-reino-antes.webp) | ![El roble viejo del reino](868/plaza-reino-ahora.webp) |
| ![La plaza del remendado con la misma ceiba](868/plaza-remiendo-antes.webp) | ![El árbol de cojines y ovillos](868/plaza-remiendo-ahora.webp) |
| ![Los pinos de antes](868/pinos-antes.webp) | ![Los pinos con sus ramas](868/pinos-ahora.webp) |

## Qué hay
- **El árbol de la plaza** (`arbol-plaza.js`, uno por mapa):
  - *El valle*: una ceiba de corteza gris con vetas, raíces altas como tablas, gallitos prendidos en las ramas y la copa en tres pisos, con aire entre uno y otro.
  - *El reino*: un roble muy viejo, torcido y con musgo; al pie, setas y una puertecita roja con su ventana encendida.
  - *El mundo remendado*: tres cabos de lana que se abrazan y arriba se destuercen en ramas; la copa es de cojines con su botón o su parche, y de ovillos. En febrero y en abril los ovillos florecen.
- **Los demás** (`arboleda.js`): pinos con seis pisos de ramas vencidas, árboles redondos con hojas que se montan como tejas, y matas con hojas. En el reino los pinos son más altos y los robles, torcidos; en el remendado son de punto y de ovillo.
- **La montaña del reino** usa los mismos pinos y robles, en los mismos sitios.

## Lo que no cambió
Dónde está cada árbol, y lo que se apoya en el de la plaza: el tecolote en su rama, los hilos de los farolitos, las guirnaldas, el paso del guía por debajo y quien trepa en el remendado.

## De paso
- Los pericos quedaban en el aire o hundidos en la copa. Su altura va ahora por mapa (`mundo.js: EN_LA_COPA` y `ALMENDRO.pericos`), medida con un rayo. La piscucha que se enreda cuelga de la copa de verdad.
- En el reino había un pino flotando detrás de la muralla, y tres matas se metían en una pared. Ya no están.
- Los patitos dan la vuelta a la barca más lejos: entre ellos y el casco quedan 60 cm en todo el recorrido, y ninguno se encima de otro.

- Una guirnalda de la muralla del reino se metía en la peña, por detrás de todo. Se quitó (`fiestas-reino.js: NO`).
- El pespunte del parche de mezclilla sobresalía donde pisan los hermanos. Quedó casi a ras.

## Para tocarlo
- **Las hojas no hacen la sombra**: la hace el bulto oscuro de adentro. Es la mitad del trabajo y por fuera no se nota. En las copas sueltas sí la hacen (`copa`, `sombra: true`), que ahí se veía rala.
- Una copa se arma con una lista de matas, `[x, y, z, radio]`. La hoja que caería dentro de otra mata no se hace.
- El que siembra gasta su azar en orden: `pinito` gasta uno y `arbol`, 55. Si se cambia, el bosque entero se mueve.
- Si cambia una copa de la plaza hay que volver a medir `EN_LA_COPA`.

## Medido
Un cuadro de la portada, contra la versión de partida: valle, +5 %; reino, +4 %; remendado, +6 %. En el teléfono, −4, +4 y +5 %. Triángulos en la portada: 2.91, 3.36 y 3.05 millones (el tope es 3.6). El archivo del reino pesa 167.5 KB más que el del valle, de 168, y el del remendado 119.2, de 120.

Pasan los 81 cálculos de `expediciones.mjs`, y aparte `valle_3d`, `sombra_ligera`, `un_dibujo`, `retirar_todo`, `vida_plaza`, `los_cinco_se_ven` y `los_cinco_juntos`. Visto de día, al ocaso y de noche, en Navidad, con lluvia, en la seca y en abril. Falta verlo en un iPhone y en una tele de verdad.
