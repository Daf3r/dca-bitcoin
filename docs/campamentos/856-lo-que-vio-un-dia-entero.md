# 856 · Lo que vio un día entero

Antes de encender la tortuga se filmó un día completo en la toma de la tele, de 4:48 a 20:00, un cuadro cada dos minutos, y se repasó lo que casi nunca se retrata: la vista desde la cumbre, las postales de la orilla y las de fechas. Esto fue lo que salió.

## Un caldo de cinco metros detrás de la montaña (en todos los mapas)
Al dar las 17:45 asomaba en la montaña un disco café enorme. Era el caldo del cucharón de Puppy: su cena se arma mientras todos caminan a su sitio y, hasta que alguien la acomoda, el cucharón mide 39 metros y queda en el centro del mundo. **Pasaba en los cuatro mapas**: 2.3 segundos, con la pantalla encendida desde antes de esa hora (en el remendado, a las 17:00). En la película, que salta de dos en dos minutos, duraba veinte. Ninguna foto suelta lo enseñaba; lo cuida `tests/la_cena_no_asoma.mjs`.

Ahora su loza nace escondida y aparece cuando él ya está en su sitio (`peluche-cocina.js`). Regla que queda: una pieza que se arma antes de su hora nace con `visible = false`.

## La vista desde la cumbre
![La vista desde la cumbre a tres horas y en el teléfono](../pulido-visual/mapa-tortuga/mas-pro/37-la-vista-desde-la-cumbre.jpg)

- **Las dunas no se pintaban.** El sombreador de las dunas del poniente y de la isla de enfrente usaba `uLuz` sin declararla. La malla no salía, sin más aviso que un renglón en la consola, y las palmeras quedaban paradas en el agua. `mate()` no declara `uLuz`: quien la use la pone en su `cabeza`.
- **La loma del túnel era una bola verde lisa.** Es una peña de arrecife, en gradas, con sus estratos, hierba arriba y corales al pie; el tren sale por un arco del mismo que lleva el túnel de este lado (`tortuga/otra-orilla.js`, `tortuga/tunel.js`).
- **El asiento es suyo** (`tortuga/mundo.js: ASIENTO`): el de antes dejaba el asta de la bandera en medio del mar. En pantallas anchas se acerca un paso más.

## Las postales de la orilla, de playa
El tren, el jardín de cristal, el nido y la cabina salen de una franja aparte (`lugares.js`), que seguía siendo pradera con árboles redondos. En la tortuga es de arena, con dunas, roca de coral y un palmar enfrente (`tortuga/confines.js: FRANJA` y `copaLejana`). El velero que asomaba cortado en la orilla de dos visitas ya no sale. Con la misma franja se repitieron las del libro de firmas.

La cabaña de troncos con techo rojo de tres postales por fecha y del libro de firmas es aquí un rancho de palma (`tortuga/aldea.js: REFUGIO`).

## Letreros y caras
- Con el teléfono acostado y «Tú» a media montaña, su letrero caía en la frente de Marea. Su cara cuenta ahora como un sitio que ningún letrero tapa (`tortuga/ladera.js: caras`), igual que la máscara del remendado.
- En el correo, el cartero le tapaba la cara al de la camisita: se corrió 40 cm (`tortuga/guiones-arrecife.js: correo`).

## Las pruebas
Con `MAPA=tortuga` o `MUNDO=tortuga` corren y pasan `plaza_sin_taparse`, `los_rotulos`, `los_cinco_se_ven`, `los_paseos`, `pelicula_3d`, `tele_3d` y `valle_3d`. A cuatro les faltaba saber algo de este mapa: el portal es una concha redonda y no un techo de dos aguas, aquí no hay guardianes que esperar, las salinas ocupan el lugar de la milpa y hay unos letreros más.

`arrancan_los_mapas` pinta ahora los cuatro mapas también desde la cumbre y desde el agua: con la versión de antes falla por las dunas, y con esta pasa.

Y una regla para filmar a saltos: quien se muda de sitio camina con el tiempo que pasa, no con la hora. Si la filmadora brinca dos minutos sin vivirlos, los del pueblo salen encimados aunque en la app no lo estén. Antes de cada cuadro hay que dejarlos llegar.

## Se queda como está
- En el correo, el cartero saca una botella con mensaje y el de la camisita recibe un sobre. Dura un instante.
