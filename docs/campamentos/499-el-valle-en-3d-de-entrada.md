# 499 · El valle en 3D, encendido de entrada

Pedido del dueño: toda la app en 3D, con el dibujo SVG solo de respaldo.

## Quién lo ve
- **Con tarjeta gráfica**, el valle en 3D es lo primero que se ve. Sin ella (o si el navegador apagó la aceleración), con ahorro de datos o con efectos «esenciales» o
  «ninguno», queda el dibujo de siempre.
- «Tu cuenta», Apariencia, lo cambia en cada aparato: `libro.tresd` guarda `3d` o `2d`; si no hay nada, decide la tarjeta. `?valle=3d` y `?valle=2d` valen para una
  visita, y `?motor=` pide el dibujo.
- La tarjeta la mira `efectos.js: tarjeta()` antes de pintar y la recuerda. Antes de montar se vuelve a mirar (`tresd.js: sigueLaTarjeta`): la de ayer puede no estar hoy.
- También es así en el Modo ambiental, en `/ambiente/tv` y en las invitaciones.

## Mientras llega
- `efectos.js` pone `html[data-espera3d]` antes del primer pintado, y la montaña es **una foto del mismo valle, con la misma cámara y a la misma hora**
  (`foto-espera-*.webp`: alba, día, tarde y noche; una serie ancha y otra alta). El SVG y Pixi no llegan a verse.
- El valle aparece encima con un fundido y 1.2 s después se va la foto (`yaNoEspera`). Si falla, se va al momento y se ve el dibujo.
- La escena mide lo mismo con la foto que con el valle: las reglas de alto van con `html:is([data-tresd], [data-espera3d])`, y `paisaje-3d.js: pie()` cuenta la barra
  desde el principio. Si no, el valle sale 80 px más abajo que su foto.
- Las fotos se hacen con `valle3d/postales.mjs espera.json`; `pie` es lo que tapa la barra (100 px en el monitor, 172 en el teléfono).

## La entrada
`/login` es solo la foto del valle (`foto-entrada-*.webp`), el osito y el formulario. Se quitaron la montaña dibujada, el correo y sus módulos: la entrada baja mucho menos.
No enseña ningún dato.

## Los iconos
El icono de la app, los accesos directos, el de la pestaña y las doce pantallas de arranque del iPhone llevan el oso y el valle en 3D: `python valle3d/iconos.py`.

## Lo que muerde
- El CI y Lighthouse no tienen tarjeta: ven el dibujo. Una prueba del 3D usa `config: { tresd: '3d' }`; para el arranque automático se finge la tarjeta
  (`tests/arranque_3d.mjs: conTarjeta`).
- Lo que se importe desde `efectos.js` corre antes de pintar: nada que pese.
- Lo que puede pedir una invitación está en `server.py: RECURSO_PUBLICO`. Una foto nueva que salga ahí se añade a esa lista.

Pruebas: `node tests/arranque_3d.mjs` y `node tests/catorce_portada.mjs`.

## Medido: el arranque
Lighthouse móvil, tres corridas por lado en la misma máquina (24 dic 2026). La primera medida bajó cuatro puntos (de 78 a 74): sin tarjeta, se abría un contexto WebGL para mirar si la hay (`efectos.js: tarjeta`) y otro igual en `motor.js: encender`. Ahora el motor pregunta antes a `libroEfectos.sinTarjeta()`.

| | Lote 3 | Lote 4 |
|---|---|---|
| La app, mediana | 77 | 80 |
| La entrada | 88 | 93 |

En el CI, la app dio 89 con el lote 3, y 94 y 87 en dos corridas del lote 4: queda igual, dentro del vaivén de la medida. La entrada sí bajó, de 99 a 90–92, porque ahora espera la foto del valle (lo más grande se ve a los 3.6 s en el teléfono lento de la prueba).
