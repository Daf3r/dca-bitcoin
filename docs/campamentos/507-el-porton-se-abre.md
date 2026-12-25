# 507 · El portón se abre

Lote 6, idea 98. La entrada es el portón del valle, con el farolero esperando al lado. Al aceptar la contraseña, las hojas giran y se entra caminando. No enseña ningún dato antes de entrar, y el osito de la tarjeta sigue tapándose los ojos.

## Cómo se ve
- El portón está modelado (`valle3d/fuente/porton.js`): pilares encalados, tejas, veraneras, dos hojas de madera y un letrero con la montaña. Solo es para fotos: no entra en `valle-3d.js`.
- `postales.mjs porton.json` saca el marco y las hojas por separado, y `porton.py` los junta con las fotos `foto-entrada-*` de siempre. La foto cerrada es la suma de las tres láminas, así que al abrir no salta nada. Hay tres horas y dos formatos.
- La foto nueva pesa menos que la anterior: 107 KB en vez de 139 en la PC, y 49 en vez de 68 en el teléfono.

## Cómo se abre (`porton.js`)
- Las láminas se bajan al tocar un campo, o a los 2.5 segundos. Tarda 1.25 segundos en total; una tecla o un toque lo saltan.
- **Nunca hace esperar**: con «Ninguno», o si las láminas no llegaron, se entra directo. Mientras se abre, la app ya se va bajando (`adelanta`), porque en ese momento ya hay sesión.
- En el teléfono la hoja del formulario baja al mismo paso con que el valle llena la pantalla.
- Desde el [648](648-de-la-entrada-al-valle.md), con el valle en 3D el paseo acaba en la foto con la que abre la app.

## Una hoja de estilos para la entrada
La entrada bajaba los estilos de toda la app, y por eso su Lighthouse había caído de 99 a 90. Ahora carga `/entrada.css`: el servidor la saca de `styles.css` (`recorte.estilos_entrada`) y quita solo las reglas que nombran una clase o un id que la página no tiene. No hay nada que mantener a mano. La foto también se pide antes (`cielo.js`).

| Entrada, móvil | Antes | Después |
|---|---|---|
| Lighthouse (mediana de 3, misma máquina) | 89 | 98 |
| Estilos | 239 KB | 37 KB |
| La foto, a la vista | 3.5 s | 2.3 s |

## Lo que muerde
- **Una clase que ponga el JS de la entrada** debe aparecer como `class="…"` en `login.html`, `login.js` o `porton.js`; si no, sus reglas no llegan a `/entrada.css`. `tests/hoja_entrada.mjs` compara cada pieza con la hoja entera en nueve pantallas.
- **Una llave de más en `styles.css`** anula la regla siguiente sin avisar. Había una junto a las cápsulas: se quitó con la regla que anulaba, para que nada cambie de aspecto. `test_api` lo vigila.
- Si cambian las láminas, `porton.py` imprime dónde caen las hojas: van en `--pt-x`, `--pt-y`, `--pt-w` y `--pt-h` de `styles.css`.
- `html[data-abre]` esconde lo que sobra: sin eso, en el teléfono la página se ensancha mientras el portón crece.
- Pruebas: `tests/porton.mjs` y `tests/hoja_entrada.mjs`.
