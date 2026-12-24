# 483 · Todo de un vistazo

La idea 81. El dueño mira la app en un monitor de 1920 × 1080, y los cuatro gráficos iban uno debajo de otro: para comparar el precio con lo que vale el saldo
había que deslizar.

## Qué hace
- En Gráficos, con una pantalla de 1200 × 640 o más, el botón **«Todo de un vistazo»** abre una ventana con el precio, lo puesto y lo que vale, el costo
  promedio y los sats. **Cabe entera, sin deslizar.**
- **Arriba, el valle como una franja**: el de verdad si está en 3D (se muda el mismo lienzo con la vista `franja` de `montar.js`), o una foto según la hora
  (`foto-franja-*.webp`). Si el 3D termina de encenderse con la ventana ya abierta, entra solo.
- **Un solo día en los cuatro.** El día cae en la misma vertical arriba y abajo, porque los cuatro llevan el mismo margen. Al pasar el ratón, todos marcan ese día
  y cambian su cifra; el clic lo fija y otro clic lo suelta. «Volver a hoy» sale solo con un día fijado.
- **Con el teclado**: ← y → un día, Re Pág y Av Pág un mes, Inicio y Fin los extremos. Cada cambio se anuncia en una frase.
- El rango (1M, 6M, 1A, Todo) es uno para los cuatro y empieza en el que se tenía. Un día fijado que queda fuera del rango nuevo se suelta.
- En el teléfono no se ofrece. Si la ventana se estrecha con él abierto, los gráficos se ponen uno debajo de otro.

## Cómo está hecho
- `vistazo-cuentas.js`: un renglón por día con todo (`diasDelVistazo`) y lo que se lee de uno (`leerDia`). Funciones puras. A quien solo mira no se le tutea.
- `vistazo.js`: la ventana y el dibujo. Se pide la primera vez que se abre. Las líneas del costo y de los sats van a escalones: cambian con cada compra, no entre
  una y otra. Los sats de un mes no parten de cero, o serían una raya.

## Lo que salió al hacerlo
- **`import('./x.js')` no llevaba versión.** El servidor solo la ponía en `from './x.js'` e `import './x.js'`, así que un módulo pedido después entraba por segunda
  vez, con su propio estado: el valle no llegaba a la franja y «Entrar a las casas», en el recorrido, cargaba otra copia de `puertas.js`. Arreglado en
  `server.py: _REF_JS`, y `test_api` lo vigila en todos los módulos.
- El clic trae la posición redondeada y podía fijar el día de al lado: se fija el que está marcado.

## Pruebas
`tests/todo_de_un_vistazo.mjs`: las cuentas, los cuatro en la misma vertical, el teclado, el ratón, el lector, axe y la ventana estrecha.
