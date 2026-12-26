# 670 · Los tres hermanos

Lote 22, PR A. Idea del dueño, aprobada el 26 dic 2026: que los tres osos de la cumbre anden por el mapa y convivan con el valle. Es el apartado 17 de `LA-MONTANA.md`.

**Andan en el valle de siempre y en [el reino](680-los-tres-en-el-reino.md)**; en el mundo remendado, todavía no. Con `/?hermanos=0` se quedan en la cumbre, para comparar. [684](684-encendidos.md)

![Bajan por el atajo](../pulido-visual/tres-hermanos/670-bajan-por-el-atajo.webp)

## Su día
| Hora | Qué hacen | Dónde | Se cuenta en |
|---|---|---|---|
| 6:52 | Despiertan | Su nieve | [676](676-la-noche-de-los-tres.md) |
| 7:30 | Saludan a «Tú» | El camino, a 5 y a 10 metros de él | [673](673-saludan-a-tu.md) |
| 8:30 | Pescan | El muelle | [675](675-con-los-vecinos.md) |
| 10:00 | Miden al chiquitín | La escuela | [675](675-con-los-vecinos.md) |
| 11:30 | Reparten cartas; a las 11:48, la última | La calle de atrás y la librería | [675](675-con-los-vecinos.md) |
| 12:20 | Comen | La plaza | [675](675-con-los-vecinos.md) |
| 13:30 | La siesta | La plaza | [677](677-la-siesta-de-los-tres.md) |
| 15:00 | Buscan al gato | El mural | [678](678-buscan-al-gato.md) |
| 17:00 | Ven el atardecer | La playa de atrás | [679](679-el-atardecer.md) |
| 18:45 | Descansan; a las 19:30, el cuento, y a las 20:30 se duermen | Su nieve | [676](676-la-noche-de-los-tres.md) |

- **Todo sale de la fecha y de la hora.** No se guarda nada, y nada de lo suyo dice algo del saldo ni de quién mira.
- **La cumbre no se queda vacía**: están la manta, las tazas, la tablita con tres huellas y el oso de nieve.

## De qué archivo es cada cosa
| Archivo | Qué |
|---|---|
| `app/static/hermanos-3d.js` | Qué ratos caben hoy |
| `valle3d/fuente/tres-lugares.js` | Los sitios, los caminos y lo que hace cada uno. **Cada mapa trae el suyo**; el del remendado dice `ANDAN = false` |
| `tres-camino.js`, `tres-casa.js` | Cómo saludan a «Tú» en el camino, y su atajo |
| `tres-plan.js` | A qué hora sale y llega cada quien. Solo cuentas |
| `tres.js` | Mueve los cuerpos, las sombras y las puertas |
| `tres-cosas.js`, `tres-utiles.js`, `tres-noche.js`, `tres-plaza.js` | Sus cosas, lo que llevan en la mano, la noche y los guiones de la plaza |

## Cómo se mira
- `node valle3d/hermanos.mjs salida.png --hora 13:30:00 --cada 1.3 --n 20` hace una tira. Con `--roces` dice quién pasa cerca de quién (1 es tocarse).
- `tests/los_tres_hermanos.mjs` recorre los viajes de cuatro días y varias compras: nadie se encima, nadie brinca y nadie aparece a la vista. Tarda medio minuto.

## Lo demás
- [680](680-los-tres-en-el-reino.md), el reino; [681](681-ir-con-los-tres.md), cómo se va con ellos; [684](684-encendidos.md), encendidos; [685](685-las-compras-grandes.md), las compras grandes.
- **Falta el PR C**: el mundo remendado. Y con el lote 23, la tele.
