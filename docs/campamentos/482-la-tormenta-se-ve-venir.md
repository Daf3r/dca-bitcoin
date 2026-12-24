# 482 · La tormenta se ve venir

Idea 73 de [la próxima versión](../proxima-version.md). Antes, la lluvia del valle en 3D empezaba de golpe a las 14:00. Ahora se ve llegar desde las 13:15.

- **Cuándo**: solo los días en que `cielo.js` pone `data-tiempo="frente"` (13:00 a 14:00 de una tarde de lluvia). Es la lluvia del calendario o la que elige la persona, nunca el
  tiempo real. `fechas-3d.js: frente` da por dónde va, de 0 a 1.
- **El frente** (`tormenta.js: frente`): dos láminas con su banco de nubes, la cortina de agua y la bruma donde toca el lago. Nace detrás de los cerros y llega hasta detrás de la
  montaña. Avanza según el inverso de la distancia; así se le ve crecer parejo. Cada 19 segundos la nube se alumbra por dentro: un resplandor suave, sin rayo.
- **La luz y el viento** suben con él (`clima.js: viene`). El gris cambia por escalones de 0.05, porque cada cambio rehace la luz de toda la escena.
- **Ya lloviendo** queda una sola lámina, como un velo sobre el lago. Al escampar se va.
- **La plaza** (`chubasco`, de 13:30 a 14:00, si no hay fiesta ni visita): la abuela y la maestra doblan una sábana, el viento se la abre y se ríen; al cartero se le voló una carta;
  la panadera llama desde la puerta; la osezna avisa desde el kiosco; el osezno está feliz con su molinillo. El músico y el globero ya se fueron.
- **La sábana** es una malla que se tiende cada cuadro entre las cuatro patitas: lo que sobra de tela cuelga, y la ráfaga la infla. No recibe sombras (saldría gris) y su luz viene
  siempre de frente.
- «Viajar por el año» también la encuentra.

Pruebas: `tests/tormenta.mjs` y las reglas de la hora en `tests/valle_3d.mjs`. Para mirarla de cerca, `node valle3d/postales.mjs` con `"dia": {"turno": "chubasco", "tiempo": {"frente": 0.5}}`.

Sin probar: la fluidez en un teléfono de verdad durante el frente.
