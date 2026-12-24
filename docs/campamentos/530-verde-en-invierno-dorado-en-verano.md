# 530 · Verde en invierno, dorado en verano

Idea 10 de las cien. El suelo del valle en 3D cambia con la época: el zacate se seca desde noviembre, en Navidad va por la mitad, está dorado de marzo a abril y reverdece en mayo.

- **Cuánto va cada día**: `cielo.js: sequia(f)`, de 0 (verde) a 1 (dorado), por una tabla de fechas. De un día a otro cambia menos de 0.04, así que no se nota. En la canícula sube a 0.12.
  No es `verdor`, que cambia en dos semanas y decide la niebla de la tarde y el dibujo de respaldo: ese no se toca.
- **El color sale de un solo sitio**, `valle3d/fuente/epoca.js`: `secado(color, aguanta, cuanto)` y, para un prado cualquiera, `deEpoca(prado, vMundo)`. El valor viaja en `U.uSeca` (materiales.js).
  Un material nuevo con zacate lo importa y no inventa otro dorado.
- **Se seca por manchas**, con el mismo ruido que ya pintaba el prado: lo ralo primero y lo hondo al final. No cuesta llamadas de dibujo; son las mismas 262 en la portada.
- **Qué se seca y cuánto**: el pasto, entero; las matas, 0.62; los árboles redondos, 0.34; los potreros de la otra orilla, 0.72. Los pinos, el cafetal, los juncos, los magueyes y los jardines del
  pueblo siguen verdes, y también la franja junto al río y a la laguna. Un sembrado nuevo elige lo suyo con `hojasMate({ seco })`.
- **La orilla** ([517](517-la-franja-en-el-valle.md)) se seca igual. Cada lugar es una sola malla de hojas, así que ahí manda el color de cada hoja (`hojasMate({ seco: -0.55 })`): el pasto claro y las
  matas se doran, y los pinos no. El suelo de la orilla tiene su material, `tierra`: se seca lo verde, y el sendero, la arena y las rocas no.
- **La foto de espera** (499) tiene su serie dorada, `foto-espera-seca-*`, tomada a 0.8. Sale con `html[data-seca]`, que `cielo.js` pone cuando la sequía pasa de 0.4 (de mediados de diciembre a
  mediados de mayo). Se baja una sola foto, como antes.
- Las demás fotos de la app se quedan verdes: son retratos, no el valle de hoy. En un estudio de fotos, `seca` va en el `dia` de la toma; si no se dice, 0.

Con la luz rosa del ocaso el dorado se iba a ladrillo: `secado` lo aclara solo a esa hora.

Pruebas: `cielo_y_estaciones.mjs`. En la demostración, `?seca=0.5`.
