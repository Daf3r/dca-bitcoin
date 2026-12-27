# 736 · Lo que se midió de Puppy

## Lo que pesa
Con `gzip -9`, contra `main` antes del lote.

| Archivo | Antes | Ahora |
|---|---|---|
| `valle-3d.js` | 770,412 | 771,653 |
| `valle-3d-reino.js` | 841,429 | 842,653 |
| `valle-3d-remiendo.js` | 836,077 | 837,205 |
| `valle-3d-peluche.js`, uno por mapa | – | 19,205 · 19,393 · 19,814 |

- **Lo común creció 1.2 KB**: el hueco donde encaja. El reino sigue en 167.8 KB de 168, porque su tope se mide contra el valle.
- **El uniforme remendado bajó de 23,000 triángulos a 11,100** con su contorno (6,600 sin él). El del valle tiene 10,000 y el del reino, 11,500.
- **Los dibujos de la hora más cargada del año** no subieron: 304 en el monitor y 300 en el teléfono, con él incluido; antes, 306 y 303. El tope es 320. Ahora esa hora es el 8 de julio de 2027 a las 17:45, con la cocina puesta. Para que cupiera, nada de lo suyo se refleja en la laguna.

## Las pruebas
| Prueba | Qué mira | Tarda |
|---|---|---|
| `tests/el_puppy_chef.mjs` | En los tres mapas: que la cena y la cocina se muevan parejo, cuadro por cuadro; los trece meses de calendario; que al llegar tarde suba por la trampilla y no aparezca; un solo gorro; que no crezca con los oseznos; que los faroles del remendado se prendan una sola vez; que su uniforme no esté en el archivo de la portada y que el suyo pese menos de 50 KB | 16 s, sin navegador |
| `APP=1` | En la app: cuándo se pide su archivo, su nombre al tocarlo, qué se ve si no baja, que en la vista de la cumbre los cuatro quepan y ocupen al menos una sexta parte del ancho, y el movimiento reducido con la red lenta | 1 min |
| `tests/un_dibujo.mjs` | El conteo del año ya lo incluye, también a las 19:00 | – |
| `tests/plaza_sin_taparse.mjs` | Que en la cocina nadie le tape la cara a otro, en los tres mapas y también con el portal de diciembre | 1 min por mapa |
| `tests/director_camara.mjs` | Que el paseo vaya a la cena | – |

Todas cuentan cuadros, no segundos: dan lo mismo en una máquina ocupada.

## Lo que se miró en imagen
La cena y la cocina de principio a fin en los tres mapas, de día y de noche, a 1920 y a 390; en diciembre, con el portal; con el circo en la plaza; el Viernes Santo; al cruzar una meta a la mitad de cada una; con la red lenta y con el movimiento reducido. También, las manos de cerca y el paseo de la tele y del Modo ambiental.

**Falta** verlo en el iPhone y en la tele de la sala.
