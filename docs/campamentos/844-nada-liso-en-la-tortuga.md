# 844 · Fluffy con más gestos, y nada liso en la tortuga

Lote 31. Láminas 18 a 21 en `docs/pulido-visual/mapa-tortuga/mas-pro/`.

## El día de Fluffy
Cada cinco minutos está en otro lugar y hace otra cosa. **El plan sale de la fecha** (`cria-rutas.js: planDeHoy`): igual en todos los aparatos y distinto cada día. El mismo gesto no vuelve al mismo lugar antes de dos horas.

| Gesto | Qué se ve |
|---|---|
| Saluda | Ladea la cabeza, levanta la aleta y se ríe |
| Bucea | Se hunde por la cabeza y por debajo se la ve desteñida, como a través del agua |
| Panza | Flota boca arriba y cierra los ojos |
| Pez | Persigue a un dorado que salta delante de ella |
| Estornuda y dormita | El estornudo le sacude la cabeza; dormida, se la lleva el agua |
| Mira las estrellas | Solo de noche. De noche no toma el sol ni la visitan |
| Delfín y gaviota | Uno la saluda y la acompaña; la otra se le para en el caparazón |

- Los gestos van en `cria-gestos.js`; quien la visita, en `cria-compania.js`; las burbujas y la espuma, aparte. Nada de eso se dibuja si no toca.
- **Los delfines** son nuevos (`brincos.js`): saltan por una curva de verdad, se arquean y rompen el agua donde el cuerpo la corta. La aleta de arriba va hacia atrás.
- **La tortuguita recién nacida** (`tortuguita.js`) es una sola para todo el mapa: la fuente, la poza, los nidos y la playa.

## Las seis correcciones de la plaza
1. **La cepillada**: las cerdas van por el lomo, siguiendo su curva, y el mango sale de ahí.
2. **El tendedero de frascos**: la soga cuelga de los postes y cada quien toca lo suyo.
3. **El túnel del tren**: la peña abraza el arco; ya no parece pegado.
4. **La panza de Fluffy**, con el peto de placas.
5. **La sombra de lo que se hunde**: una mancha sin orilla dura.
6. **La portada del teléfono** mira un poco más a la izquierda (`mundo.js: MIRA_DE_PIE`), y se ve ella entera. Las visitas del prado se corren con ella (`CLARO_DE_PIE`): en su sitio de siempre quedaban fuera de la pantalla. Desde el [851](851-los-de-la-costa.md), también sus matas y sus caminos.

**El sombrero de la cuidadora** le tapaba los ojos al agacharse. Va echado hacia atrás, con el ala de delante alzada, y es de palma tejida (`gente-arrecife.js`, `costura-mar.js: dePalma`).

## De qué está hecho cada cosa
Nada nuevo se baja: las capas se hacen con código (`texturas-mundo.js`).

| Pieza | Qué lleva | Dónde |
|---|---|---|
| Arena y plaza | Grano, el rizo de la escoba, pisadas y conchitas | `arena-fina.js` |
| Carey | Anillos con surco, rayitas que salen del centro, poros | `pellejo.js` |
| Piel clara de Marea y Fluffy | Arrugas que se cruzan, poros y granitos | `pellejo.js`, capa `arruga` |
| Agua de la fuente | Honda al centro, red de luz, un anillo por chorro | `agua-de-fuente.js`, capa `charca` |
| Hojas | Nervio, borde y corteza | `nervios.js` |
| Traje y aletas de «Tú» | Tela de buzo y hule | capas `neopreno` y `hule` |
| Vidrios | De día devuelven el cielo; de noche se encienden igual que antes | `luz-propia.js` |
| Escuela, zócalos y losas | Piedra de coral | capa `estrella` |

Con las mismas tomas (`rincones.json`, lista `tortuga`) y `lisos.mjs`, lo que sale liso:

| Toma | Antes | Ahora | | Toma | Antes | Ahora |
|---|---|---|---|---|---|---|
| Plaza | 21.4 % | 10.8 % | | «Tú» | 37.4 % | 14.3 % |
| Sendero | 22.4 % | 13.3 % | | Escuela | 8.3 % | 5.7 % |
| Carey | 42.7 % | 28.4 % | | Fuente | 31.1 % | 27.6 % |
| Mangle | 20.1 % | 9.4 % | | Laguna | 10.7 % | 6.7 % |

La plaza se compara con cómo estaba antes de las seis correcciones; las demás, con cómo quedaron después de ellas. En la portada, la tele y el teléfono casi no cambia: ahí manda el cielo.

## Para quien siga
- **Una pieza de varios colores** (los da una función) solo recibe la textura si se le dice de qué es, con `de: '…'` o `m.es('…', …)`. Por su color, solo la reciben las de color fijo.
- **Las telas propias de un mapa** van en `ropa-mundo.js: TELAS`, por color.
- **El número de la capa** ahora distingue 64 (`fuente/texturas.js`). Con 32, las capas nuevas de la tortuga salían con la textura de otra cosa.
- **Las hojas** dicen por dónde les corre el nervio con `conNervio(g, que, en)`.
- **`rodean`** (en un rato de `guiones-arrecife.js`) suma un estorbo solo al llegar de otro rato. Hace falta donde quedan dos metros y medio, como entre la fuente y el quiosco.
- **`ancho`**, en `pasos-arrecife.js`, solo ensancha a quien está en el rato nuevo.

## Qué se midió
- **Peso, a 1920 × 1080**: un día cualquiera, 218 dibujos y 2.74 M de triángulos; la orilla, 265 y 3.31; la tele, 238 y 2.80. Con el pueblo lleno: las uvas, 3.24 en la portada, 3.29 en la tele y 3.59 en la maqueta; la meta, 3.48, 3.53 y 3.45; agosto, 3.50, 3.55 y 3.48. Todo dentro de 3.6, que en los otros mapas es el tope de un día cualquiera ([876](876-los-tres-trenes.md)): en la meta, el valle da 3.71 en la portada; el reino, 3.93, y el remendado, 4.04.
- **De dónde salió lo que se quitó** (0.4 M): las puntas de los tubos llevan media bola, porque la otra mitad quedaba adentro (`tortuga/util.js: tubo`); una bolita de pocos centímetros lleva los cortes que se le alcanzan a ver (`esfera`); lo que mide menos de 55 cm no echa sombra, y en la montaña, lo de menos de 1.2; la sombra de Marea va con uno de cada dos cortes, menos en los pétalos del borde (`cuerpo.js: paraLaSombra`); y la soga de la maqueta y la red del árbol de Navidad no echan sombra.
- **Descarga**: 101.6 KB más que el valle, de 120.
- **Cruces**: de los 145 pasos de un rato a otro, ninguno se toca y 3 pasan a menos de 25 cm.
- **Los otros tres mapas** salen idénticos: 15 fotos, diferencia cero.

## Queda anotado
- La sombra de un cable fino, sobre la arena, sale a escalones.
- De muy cerca, la orilla de la playa de delante se ve dentada.

## Lo que encontró la primera corrida en GitHub
- **La abuela y la de los cocos cerraban el paso a los tres hermanos**, y a Puppy y al más chico, de 11:29 a 12:16. La abuela queda donde la pone su guion; la de los cocos llega con el almuerzo, cuando ellos ya dejaron la librería, y ellos pasan por detrás de su puesto (`tortuga/tres-lugares.js`, `pasos-arrecife.js`). La prueba no lo veía siempre porque los diez bajan después: ahora `los_tres_hermanos.mjs` los espera.
- **El almendro estaba a un metro del camino** y «Tú» pasaba metido en su copa. Va en el hueco de la curva.
- **El correo se quedó con dos de los diez**, y cada rato lleva tres o más. Ahora también viene quien cuida los corales: está junto a la rockola, donde no estorba a los hermanos cuando van a la librería ni le tapa la cara a nadie, desde la tele o de cerca.
