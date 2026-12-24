# 590 · La luna del halving

Idea 80 de las cien, primera del lote 15. Una luna de oro que tarda 210,000 bloques, unos cuatro años, en llenarse. El día del halving sale llena sobre el lago y al otro día empieza otra vez.

- **Se ve que es otra luna**: es de oro, lleva la ₿ en relieve y va en una tarjeta de Gráficos, siempre de noche. La del cielo ([531](531-luna-llena.md)) es la de verdad y no cambia: el día del
  halving esta no sale en la portada, para que nunca haya dos. El texto también lo dice.
- **Dónde**: encima de las puertas, junto a «La red». Suelta, la foto va al lado del texto; con el reloj del precio, cada una ocupa la mitad.
- **Qué dice**: cuánto lleva («65 % llena»), la fecha aproximada del próximo halving, los bloques que faltan y a cuánto baja lo que emite cada bloque. Son las cuentas de «La red»:
  `faltan`, `HALVING_CADA`, `emisionRed` y `fechaAprox`. No hay ninguna nueva.
- **La cara** es una de 25 fotos, una cada 1/24 de la era (unos dos meses). La parte con luz es esa fracción del disco, medida en la foto. Solo hay cara llena el día del halving; con un 99 %, la 23.
- **Sin datos**, un renglón: sin nodo, que no está conectado a uno; sin conexión, eso. Con un dato viejo la luna se queda, porque unas horas no se le notan.
- **Movimiento**: la luna sube una vez al llegar a la tarjeta y su reflejo titila (dos fotos que cambian de opacidad), solo con «todos» y a la vista.

## Cómo está hecha
- `luna-halving.js` la pinta con cada respuesta del nodo (`libro:bloques`). `graficos-vivos.js` pide el módulo y su hoja, `graficos-vivos.css`, al llegar a Gráficos: al abrir la app no pesa nada.
- El fondo (`foto-luna-lago`, 49 KB) es la foto de noche de «Resultado» con más cielo arriba, en espejo. Se bajan además la cara que toca (6 a 14), el reflejo (24) y el muelle con el farolero (16).
- **La luna va siempre detrás de la tierra**: nunca toca un cerro ni una nube. La foto, la luna y su reflejo se miden con el alto de la escena, así que a cualquier ancho quedan igual; por eso la
  escena no puede ser más ancha que 1.63 veces su alto.
- **La escena lleva `height`, no `min-height`**: con `container: size`, las piezas se miden en `cqh` y con alto mínimo salen de cero.

```bash
cd valle3d && node retratos.mjs luna.json <carpeta> && python3 luna.py <carpeta>
```

El modelo está en `valle3d/fuente/luna.js`: la luna se calcula punto por punto en un cuadro de cara a la cámara y trae su propia luz; el muelle es de tablas, como los demás.

Prueba: `graficos_vivos.mjs`, con el nodo al día, el día del halving, caído y sin nodo.
