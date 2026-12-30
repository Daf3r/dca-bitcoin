# 850 · Lo que se oye en la tortuga

Lote 31, entrega 4. El mapa ya suena a costa, y cada texto dice lo que hay ahí. Además, tres retoques a lo que ya estaba. Lámina 31.

## Los sonidos
Todo hecho con el sintetizador de siempre, sin grabaciones (`app/static/sonidos-del-mar.js`). El archivo se pide solo en este mapa y solo al encender el altavoz; el sonido sigue empezando apagado. [465](465-el-valle-suena.md)

| Qué | Dónde y cuándo |
|---|---|
| Las olas | En todos lados; fuerte en la playa y en el tren |
| Las palmas | Con el viento, en la plaza y la escuela |
| Marea respira | Cada 7.5 segundos, a la vez que se le mueve el caparazón (`respira.js`); de noche, un poco más |
| Las gaviotas | De día y sin lluvia; más al amanecer, cuando vuelven las lanchas, y a media tarde |
| Los vidrios del tendedero | Mientras alguien tiende |
| Los camarones | En las salinas, en los meses de lluvia |
| El caracol | Cuando el caracolero sopla de verdad: suena con su gesto. Jueves y Viernes Santo calla |

- El monte baja: menos pájaros y grillos, y nada de hojas.
- `tests/sonidos_del_mar.mjs` lo escucha en 16 momentos: de −32 a −21 dB, sin pasar de −5. Los otros mapas no piden el archivo y suenan igual.
- Nadie lo ha oído todavía con bocinas: eso falta.

## Los textos
- Las pistas del gato dicen la banca del almendro, el pie del almendro, las salinas y la casa caracola. Los catorce escondites se miraron en foto: bien sentado en todos.
- «La ceiba» de las frases del pueblo es aquí el almendro, y en la limpieza ayudan la panadera y el lanchero.

## Los tres retoques
- **Las gradas encendidas.** Con la meta, las franjas del arrecife eran de un amarillo parejo. Ahora la luz se junta y se aclara a lo largo de cada grada, con manchas tostadas que se estiran hacia arriba: la misma idea de las placas, más suave (`mundo.js: SUELO.brillo`). Sin triángulos ni dibujos de más.
- **Domingo de Ramos, en los cuatro mapas.** Los tres que miran a la iglesia llevan la palma en la otra mano y se les ve la cara (`guiones.js: ramos`). Los demás no cambian.
- **La palmera detrás de la torre de caracol.** Va siete metros a la izquierda (`tortuga/arbolado.js`). Está hecha y mirada con las dos cámaras, pero espera una palabra en `vegetacion.js`: `agrupa(pinos, { libre, tapa, cerca })`. Ese archivo es del pulido, así que entra al mezclarlo.
