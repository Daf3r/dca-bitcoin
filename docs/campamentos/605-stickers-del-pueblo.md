# 605 · Stickers del pueblo

Lote 16, idea 48. Veinticuatro stickers: los vecinos, cada uno con su frase, para el chat de la familia. Están en **Historia → Para llevar → Stickers**, junto a los fondos, las estampas y el certificado.

## Qué se ve
- El sticker elegido en grande y, al lado (en el teléfono, debajo), los veinticuatro. Se abre por el que pega con la hora: buenos días, un cafecito, buenas noches; el 24 y el 25 de diciembre, feliz Navidad.
- **Mandar** (donde el aparato puede), **Copiar** y **Guardar**. El primero disponible es el botón principal.
- Las frases son de las que se usan a diario: «¿Ya comieron?», «¡Ya voy!», «Te mandé algo», «Ahorita lo arreglo», «¡Hay pan calentito!». «¡Te quiero!» y «¡Yo también!» van en pareja.
- **Nada del libro**: ni cifras, ni montaña con su saldo, ni nombre. Los ven también quienes solo miran.

## Cómo está hecho
- `valle3d/stickers.json`: la postura y la frase de cada uno. `node retratos.mjs stickers.json <carpeta>` saca los osos y `python3 stickers.py <carpeta>` arma los stickers: 512 × 512, fondo transparente, la frase con la letra de la app y un canto blanco, para que se lea en un chat claro o en uno oscuro. El mayor pesa 52 KB.
- `mano:…` en una toma pone en la patita lo que ese vecino lleva en sus fiestas (`enseres-ano.js`): el ramo del galán y la tarjeta de la osezna.
- `stickers.js` se pide al abrir. Para elegir usa una sola imagen con todos (`stickers.webp`, 217 KB); el grande se pide al elegirlo.
- Salen en **PNG**: lo aceptan todos los chats y es lo único que un navegador deja copiar. El archivo se prepara al elegirlo, no al tocar el botón, porque Safari solo deja mandar o copiar en el mismo instante del toque.

## Visto en imagen
Los veinticuatro, sobre claro y sobre oscuro. Se corrigió el ramo que tapaba la boca del galán, la gubia que rozaba la cara del tallador, la taza que se perdía en la mano de la maestra y la tarjeta que tapaba la barbilla de la osezna. La ventana, a 320 (con letra grande), 390, 768, 844 × 390, 1440, 1920 y 2560.

## Falta probar en un teléfono de verdad
Que WhatsApp los tome bien. Se supone que al guardarlo se convierte en sticker con «Crear», y así lo dice la ventana; aquí no hay WhatsApp. Está en [pruebas-aparatos.md](../pruebas-aparatos.md).

## Prueba
`tests/los_stickers.mjs`: la lista y los archivos coinciden, lo que miden y pesan, copiar, guardar y mandar, y que en el teléfono no se monte nada.
