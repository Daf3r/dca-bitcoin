# 720 · Los diez vecinos del reino

Lote 26. El reino tiene diez habitantes propios, con el oficio que les da el mapa: la reina, quien pesca libros, la escudera con su caracol, la aguadora, la vidriera, el cantero, la colmenera, el heraldo, el juglar y la halconera.
El dueño los aprobó en boceto el 26 dic 2026. Toman el turno de los de siempre: no se suman osos. Quién sale, a qué hora y con quién, en [los guiones](../valle-3d-guiones.md), «Los diez del reino».

![El día en la plaza](../pulido-visual/720/el-dia.webp)

| Archivo (`valle3d/fuente/reino/`) | Qué tiene |
|---|---|
| `gente-reino.js`, `gente-reino-2.js`, `costura.js` | Los diez: trajes, tallas y colores |
| `bichos.js`, `halcon.js` | El caracol de la muralla y el halcón |
| `cosas-reino.js` | Lo que llevan o sacan |
| `guiones-reino.js` | Los veinte ratos |
| `horas-reino.js` | A qué hora toca cada uno |
| `fiesta-reino.js` | La fiesta de una meta. [723](723-la-fiesta-de-una-meta.md) |
| `pasos-reino.js` | Cómo caminan sin rozarse. [722](722-el-paso-fino.md) |
| `los-diez.js` | La puerta: junta lo de arriba en `valle-3d-los-diez-reino.js` |

## Lo que conviene no romper
- **Bajan después de pintar**, en su propio archivo, como los del mundo remendado (`mundos.mjs: APARTE`). Mientras llegan, la plaza es la de siempre; al llegar entran caminando.
- **Cada mapa tiene su archivo**: `valle-3d-los-diez.js` es del remendado y `valle-3d-los-diez-reino.js`, de aquí. Dos ratos cambiaron de nombre para no chocar: `comereal` y `domingoreal`.
- **La fiesta, la meta, el ánimo del precio y la cocina de Puppy van primero.** Jueves y Viernes Santo, y el 1 y 2 de noviembre, queda lo de siempre.
- **Nunca más de nueve osos**, o los que ya hubiera. Quien más falta es el globero, que solo sale los domingos y a la hora de misa.
- **Un solo sombrero.** Los diez ya llevan algo en la cabeza: en Navidad se ponen bufanda, acebo o foquitos.
- **Las sombras van en una sola malla con sitio para 49** en el reino y en el remendado; en el valle, 23, como antes (`momentos.js: SOMBRAS`).
- **Los nombres** que dice el lector de pantalla, y la app al tocarlos, están en `vida.js: NOMBRE`; el cartel de cada rato, en `dia-3d.js: MOMENTOS`.

## Cómo se mira
```bash
MUNDO=reino node valle3d/movimiento.mjs --reales 1/8     # los pasos de verdad, de un rato al siguiente
MUNDO=reino node valle3d/movimiento.mjs --fino vidrio    # uno, cuadro por cuadro
MUNDO=reino node valle3d/caras.mjs --diciembre feria     # que nadie tape una cara, con las mallas de verdad
MUNDO=reino node valle3d/holgura.mjs velada              # cuánto aire dejan al caminar
node tests/los_diez_reino.mjs                            # el calendario, los sombreros, los roces y la fiesta de meta
```
