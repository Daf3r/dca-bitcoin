# 803 · Cuesta abajo

Arriba, junto a la cumbre, algo se suelta y rueda por el camino entero. La cámara lo sigue hasta abajo, por todas las curvas, y al llegar se convierte en otra cosa. Dura cuarenta segundos y no dice nada: se entiende solo.

| Mapa | Qué baja | En qué acaba |
|---|---|---|
| El valle | Una bola de nieve, que crece | Un osito de nieve con bufanda |
| El reino | Un queso de la despensa | Baila como una moneda, se acuesta y sale la ratoncita |
| El remendado | Un ovillo, que suelta su hilo por el camino y se hace chico | El hilo vuelve y se teje solo un osito |

- **Donde está «Tú», salta por encima.** Los demás osos del camino siguen en lo suyo.
- **No tapa a nadie.** `sinNadieEnMedio` mira quién anda por ahí a esa hora y escoge entre tres sitios donde pararse.
- **La cámara se mide antes.** `valle3d/bajada.mjs` prueba el camino entero contra las casas, las torres y los árboles, y deja en `bajada-plano.js` una ruta sin tirones. También busca que, donde se queda, ningún farol le tape los pies. Las señales de piedra de las etapas cambian con el libro, así que esas se esquivan en el momento (`sinNadieEnMedio`). Se corre otra vez si cambia un mapa.
- **Los tres se miraron por seis lados.** Así se vio que la nariz del osito tejido flotaba, que la bufanda se hundía en la panza y que la ratoncita quedaba sentada en el aire.

Dónde está: `fuente/tele-ideas.js: cuestaAbajo` y `fuente/rueda-viva.js`, con los de `reino/` y `remiendo/`.
