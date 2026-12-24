# 508 · El calendario para imprimir

Lote 6, idea 49. Doce hojas para pegar en la cocina, cada mes con su escena del valle. Se abre desde el almanaque: «Calendario 2027 para imprimir». De octubre en adelante ofrece el del año que viene; con las flechas se llega hasta dos años más.

## Qué lleva cada hoja
- La escena del mes (`foto-mes-*.webp`, tomas en `valle3d/meses.json`), a 1760 × 1100 para que salga nítida en papel. La alfombra de Semana Santa va en marzo o en abril, según caiga la Pascua.
- Las fiestas del almanaque, los cumpleaños con su nombre, el aniversario del libro y las fechas de siempre: Reyes, Día del Trabajo, la Cruz, Nochebuena, Navidad y Fin de año.
- **En rojo, los asuetos nacionales** (Código de Trabajo, art. 190). El 3 y el 5 de agosto no van en rojo: son solo de San Salvador.
- **Las lunas llenas**, con la fecha de El Salvador. Se calculan aparte de la luna de la escena, que es aproximada y podía fallar por un día.
- **Ninguna cifra del libro**: ni saldo, ni compras. Lo ve cualquiera que entre a la cocina.
- La semana empieza en domingo, como en los calendarios de aquí.

## Cómo está hecho
- `hojas-del-ano.js` son las cuentas y `calendario.js` la ventana; con `calendario.css`, se piden al abrirlo. No pesa en la apertura de la app.
- La hoja se mide por su propio ancho (`cqw`): se ve igual en el teléfono, en el monitor y en el papel. Tamaño carta, con 7 mm de margen; en A4 también cabe.
- Al lado van las fechas del mes en letra normal, porque en un teléfono la hoja se ve pequeña.
- «Imprimir» espera a que las fotos estén bajadas. También sirve para guardar un PDF.

## Lo que muerde
- El almanaque marca «Mercado navideño» y «Fiestas agostinas» como periodos; aquí solo se escribe el primer día.
- Prueba: `tests/calendario_papel.mjs`, que cuenta las doce páginas del PDF. **Falta** verlo salir de una impresora de verdad y desde el iPhone.
