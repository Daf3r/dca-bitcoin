# Campamento 465 · El valle suena, se queda a solas y se deja mirar

Antes: [87](87-ambiente.md) (el Modo ambiental), [438](438-el-valle-en-3d.md) y [441](441-la-app-con-el-valle-en-3d.md) (el valle en 3D), [40](40-el-dia-entero-del-pueblo.md) y [51](51-el-director-del-valle.md) (qué pasa en la plaza y cuándo). Son las ideas 18, 20 y 21 de la página de la próxima versión.

## 1 · Cada escena con su sonido (23 dic 2026)
El altavoz del Modo ambiental, de las visitas y de «Recorrer el valle» sigue a lo que se ve. Todo se hace en el navegador con Web Audio: ni una grabación, ni una descarga de audio.

| Archivo | Qué hace |
|---|---|
| `escenas-sonoras.js` | La regla, sin una nota: con la hora, el lugar, el momento de la plaza y el tiempo, cuánto suena cada cosa y de qué lado. `toquesDeHora` cuenta las campanadas |
| `orquesta.js` | Los instrumentos y la mezcla. Recibe una escena (`pon`) y escribe por adelantado lo que toca (`avanza`). Sirve igual para el altavoz y para medir |
| `sonidos-valle.js` | El altavoz: abre el audio dentro del toque, pide los otros dos y cada 0.3 s cuenta a la orquesta qué pasa |

- **Lo que se oye**: la fuente y los pájaros en la plaza; la lluvia, con gotas en las tejas cerca de los techos y un trueno lejano si es aguacero; la guitarra **cuando el músico toca de verdad** (lo dice el 3D: `valle.suena`), con aire de son en las fiestas y suave lo demás; el tambor en los desfiles; las brasas con el comal; la laguna; las hojas de la milpa; los grillos y la brisa de noche; las ranas en época de lluvia; el tren, que se acerca, silba y calla en el túnel; los cohetes del 24, del 31 y de una meta.
- **La campana** da la hora en punto de 5:00 a 21:00 (de noche el pueblo duerme), llama a misa y repica en las bodas, a las doce y en la fiesta de una meta. Con la luz elegida a mano no da la hora.
- **Jueves y Viernes Santo**, todo el día: ni campana, ni música, ni tambor, ni cohetes. Al tocar la torre en el valle dibujado, el letrero dice «Hoy la campana guarda silencio.».
- **De una escena a otra** se pasa en unos tres segundos. Al encender entra en segundo y medio y al apagar se va en 0.35 s: sin clics.
- **Siempre apagado**: nada se construye hasta tocar el altavoz, no se recuerda, y se apaga al ocultar la página, al salir del recorrido y con el descanso nocturno.
- **Sin 3D** suena por el calendario (`DE_TURNO`, el mismo reparto que `valle3d/fuente`; `valle_3d.mjs` los compara turno por turno).
- **Medido** (`tests/sonidos_valle.mjs`, `OfflineAudioContext`, 18 escenas): entre −35 y −24 dB de nivel medio, el pico más alto en −6 dB, ningún segundo por debajo de −41 dB y los agudos siempre muy por debajo del conjunto. `NIVELES=1` los imprime.
- **`valle-3d.js` se recompiló**: el valle dice ahora `suena` (si el músico toca, los cohetes, por dónde va el tren y cuánto le falta, y si alguien pesca). Si otra rama toca `valle3d/fuente`, hay que recompilar al juntarlas.

## 2 · El valle a solas
Con el Valle en 3D y una pantalla de 1000 × 560 px o más, tras **cuatro minutos** sin tocar nada los menús y las cifras se van en unos tres segundos y queda el valle entero, con la hora y la fecha (`a-solas.js`, que solo se descarga con el 3D).

- **Se vuelve en el acto** con el ratón, un toque o una tecla. El primer toque o la primera tecla solo despiertan: no pulsan lo que hubiera debajo. El foco y el sitio de la página no se mueven.
- **No sale** con una ventana o la hoja de anotar abierta, el cursor en un campo, algo a medio escribir, un video en marcha, la cubierta de privacidad, la tele, efectos que no sean «Todos» o el movimiento reducido del sistema (`puede()`, probado caso por caso).
- **Ninguna cifra**: es una capa opaca por encima de todo, así que da igual lo que cambie debajo. El título de la pestaña también se queda en «Libro DCA».
- **Lector de pantalla**: no hay manera fiable de saber si hay uno. Por eso la página no se quita ni se vuelve inerte, solo queda tapada para la vista, y cualquier movimiento del foco la devuelve.

**Por qué una capa y no el visor del recorrido.** El visor es una ventana modal: mueve el foco, vuelve inerte la página y trae su barra y su cartel. Aquí tenía que pasar lo contrario. Sí se reutiliza su pieza: `mudar()`, que lleva el lienzo a otro sitio sin montar el valle otra vez. Con el valle ya delante no cambia ni un punto del encuadre; desde otra pestaña, la capa entra despacio por encima.

**Por qué viene encendido.** Solo lo ve quien ya eligió el 3D, no cambia nada que haya que deshacer y además tapa el saldo si alguien se levanta de la mesa. Se apaga en «Tu cuenta» → Apariencia, bajo «Valle en 3D» (`libro.solas`: `0` apagado; otro número, los minutos). La fila no aparece sin el 3D ni en un teléfono, donde no puede pasar.

## 3 · Un director de cámara
El paseo del Modo ambiental ya no es una lista fija. `director-camara.js` es una función pura: con lo que pasa y lo que ya se vio, dice el plano siguiente o que siga donde está.

- **Fiesta**: a la plaza, y se queda 85 s en vez de 45. **Noche**: de lejos y a la laguna. **Lluvia**: a la plaza, donde hay techo. **Milpa**: en su temporada, y más si alguien la trabaja. **Alba y ocaso**: el caminante y la cumbre. **Cohetes, arcoíris y azacuanes**: de lejos y sin prisa.
- **El tren**: la cámara sale hacia el viaducto unos segundos antes de que asome y llega con él. Nunca se va ahí sola si no pasa.
- **Sin saltos**: del mismo lugar no se repite plano, y entre lugares se pasa de lejos salvo entre vecinos (caminante y cumbre, laguna y milpa). Los demás vuelos atravesarían la iglesia, la ceiba o la ladera.
- **El letrero es cierto**: si el pescador no está en el muelle, lo dice; y si cambia lo que pasa en la plaza mientras se mira, cuenta lo nuevo.
- Elegir un lugar a mano sigue dando dos minutos en él; después continúa el paseo.
- **El tiempo es el del valle**, no el del reloj (`valle.suena.t`): el 3D avanza como mucho 0.05 s por cuadro, y en un aparato lento la cámara cambiaba de destino antes de llegar. Por lo mismo, en pausa el paseo también se para. El letrero sale cuando la cámara ya está llegando. Lo mismo la luz que se elige en pausa (`dejaVer`): se vuelve a parar cuando el valle avanzó 2.6 s, no a los 2.7 s de reloj, que en un equipo muy ocupado pasaban sin pintar un solo cuadro.

## Pruebas
`tests/sonidos_valle.mjs`, `tests/valle_a_solas.mjs` y `tests/director_camara.mjs` (sin navegador). `valle_3d.mjs` comprueba además que cada turno suene como se ve, el paso del tren y el altavoz del recorrido.

## Sin comprobar aquí
- **Nadie lo ha oído con altavoces**: el nivel, los picos, la afinación y los cortes están medidos, pero el gusto lo tiene que decir el dueño.
- Las transiciones y los vuelos con tarjeta gráfica: aquí el 3D pinta un cuadro cada varios segundos.
- El altavoz en un iPhone real.
