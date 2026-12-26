# 668 · La calle de quienes llegan, remendada

Lote 21, PR C. Quienes llegan con las etapas ([631](631-las-casas-y-la-calle-nueva.md)) se traen aquí la casa de su mundo, y cada una de las seis obras es de un mundo distinto. Sitio, planta, puerta, rótulo y oficio son los de siempre: ahí trabaja la gente.

## Las casas
| De qué mundo | Quiénes |
|---|---|
| Los retazos | La costurera |
| La nieve | La heladería, la carpintería y una casa de la fila de arriba |
| La selva | La floristería y otra casa |
| El mar | La familia y una de la fila de arriba |
| El hierro del rey | La relojería |
| Las islas del cielo | La clínica y dos casas |
| La ciudad | La radio y una de la fila de arriba |
| El reino | El cuartel de los bomberos y una de la fila de arriba |
| El desierto | Dos casas |
| De todos | La última |

La calle va por tramos, cada uno con el suelo de un mundo, y por atrás un hilo con botones une los techos de las casas ya terminadas.

## Las obras de cada seis paradas
El palomar es del reino; el horno, del desierto; el pozo, del hierro; los juegos, del mar; la pérgola, de la selva; los caballitos, de las islas. Tienen las mismas seis partes que en el valle, así que crecen igual.

## Cómo está hecho
- **`barrio-mundo.js`** dice qué pone distinto cada mapa. En el valle y en el reino no dice nada.
- **Va aparte** (`obras-remiendo.js`: 41 KB, 17 comprimidos): se pide después de pintar y solo si ya llegó alguien. Mientras tanto se ven las casas de siempre.
- **Al llegar, la calle se arma otra vez, una casa por cuadro**, para que nada se trabe. Si justo se está viendo subir una, espera.
- **La florista y los gemelos** se corrieron un poco (`mundo.js`): sus casas nuevas los tapaban desde la cámara de la calle.
- **La casa del árbol** tiene el alero redondo: las luces de una fiesta lo siguen en tres tramos (`casas.js: alero`). Rectas, sobresalían por los lados.

## Cuánto pesa
Con todos los que pueden llegar y las seis obras, este mapa suma unos 0.16 millones de triángulos. En millones, a 1920 y de cuerpo entero:

| | Antes | Ahora | El valle de siempre |
|---|---|---|---|
| Nochebuena | 4.00 | 4.16 | 4.45 |
| Agosto | 4.16 | 4.33 | 4.53 |
| La maqueta, lo peor | 4.42 | 4.59 | 4.42 |

Lo que de verdad se pinta en vivo desde la calle: 2.15 millones y 126 llamadas.
