# 861 · La puerta grande del reino

El rincón del reino: la puerta del castillo y el primer tramo de la subida, con la casa de guardia. Sigue lo decidido en [860](860-el-rincon-de-la-laguna.md).

| Antes | Ahora |
|---|---|
| ![La puerta antes](861/puerta-antes.webp) | ![La puerta con hiedra, robles y la casa de guardia](861/puerta-ahora.webp) |
| ![La casa al ocaso, antes](861/casa-antes.webp) | ![La casa de guardia al ocaso](861/casa-ahora.webp) |

## Qué hay
- **La casa de guardia**, hecha de nuevo: muro encalado con los huecos de verdad, entramado de roble, zócalo de piedra, puerta de tablones con sus bisagras, ventanas de rombos de plomo y techo de tejas redondas. De noche la luz sale por las ventanas y cae al patio. (`reino/guardia.js`)
- **La muralla** lleva canto labrado, picaduras y musgo que nace en las juntas. (`reino/pena.js`)
- **Hiedra hoja por hoja** en las torres y el arco; robles, cipreses, lavanda, rosal y un pilón con agua. (`reino/flora-viva.js`, `reino/rincon.js`)
- **Las gradas** son de piedra gastada al centro y los faroles, de forja. (`reino/losas.js`, `reino/postes.js`)
- **El patio** es de guijarros, con su sombra de contacto. (`reino/suelo-puerta.js`)

## Para tocarlo
- La forma de la peña no cambió: `reino.bin` es, byte por byte, el de antes. Si `compilar.mjs --app` lo vuelve a cocer en otra máquina, salen los mismos triángulos con el último decimal distinto; en ese caso se recupera el del repositorio (`git checkout -- app/static/reino.bin`) y se deja la huella nueva en `cocidos.json`.
- Un archivo de `reino/` con el nombre de uno común **toma su lugar**. Por eso el patio va en `suelo-puerta.js`: `patio.js` es el de la escuela.
- Los códigos de material (`CAL`, `PALO`, `TABLA`…) van en `hueso`. Al llegar al sombreador traen un error mínimo: se comparan contra un valor entre dos códigos, nunca contra el exacto.
