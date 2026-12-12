# Expedición · Roadmap del valle vivo

**Continuación** · La [segunda expedición](segunda-expedicion.md) recoge los campamentos 93–107 y las propuestas posteriores. Esta bitácora corresponde a la primera entrega.

Rama de trabajo `rediseno/expedicion`. Continúa el [campamento 71](campamentos/71-pulido-de-las-pestanas.md). La referencia de partida es `edc06d2`. El encargo de esta rama autoriza PixiJS local como excepción a la regla histórica de cero librerías. La app y la imagen de producción deben seguir funcionando sin instalar Node.

**Para retomar tras un corte**, empezar por la [bitácora](#bitácora), revisar `git status -sb` y `git log -4 --oneline`. Conservar cambios sin confirmar. Trabajar y publicar únicamente en la rama de la expedición. Registrar en cada entrega qué se ve, qué se probó, qué falta y el siguiente paso. Un campamento puede tener varias entregas. Los números 1–250 identifican la propuesta original, incluso si ya hay una primera versión en SVG. Cada entrega empieza comprobando lo existente.

## Avance de la expedición

**17 de 17 campamentos originales cerrados** · Del 72 al 88, con sus [pruebas de salida](campamentos/88-rendimiento-del-valle.md#pruebas-de-salida-de-la-expedición). Ninguno en curso o por iniciar.

**250 de 250 ideas originales tienen una primera versión visible**. Por separado se completaron los 15 apartados de las [tres ampliaciones](#ampliaciones-de-la-expedición) y la [revisión de billeteras del 92](campamentos/92-revision-del-reparto.md).

**Última entrega** · [Ajuste final del 88](campamentos/88-rendimiento-del-valle.md). El clima llega por fases y la familia guarda el paraguas al escampar. Se midieron ambos motores frente al punto de partida y se repitieron los cambios de cuenta y escena en Chromium.

**Para revisar la app** · En Historia, abrir el anuario y alternar entre Resumen, Familia y Meses. En Resumen, explorar metas y tocar la laguna. En Gráficos, abrir el Observatorio. En Tu cuenta, elegir El pueblo y mi casa → Fauna para consultar el cuaderno de campo. También se pueden personalizar los accesos de Tu cuenta y abrir el paisaje para visitas.

**Validación en equipo real** · Siguen pendientes las [mediciones físicas](campamentos/88-rendimiento-del-valle.md#qué-queda-por-medir-en-aparatos-físicos) de Safari, GPU, temperatura, autonomía, audio y mando de tele.

Al terminar cada entrega, actualizar el recuento y comunicar los campamentos trabajados, los que se cerraron, cuántos quedan en curso y por iniciar, el cambio de ideas marcadas y el próximo paso. Contar únicamente las casillas numeradas del 1 al 250 en el inventario.

## Plan de marcha

Los campamentos se cierran cuando cumplen su prueba de salida y las comprobaciones comunes. Los extras E1–E8 están repartidos en las fases que necesitan sus recursos. Las propuestas nuevas N1–N8 se pueden posponer sin bloquear el resto.

| Campamento | Ideas visibles | Faltan | Trabajo y tecnología | Prueba de salida |
|---|---:|---:|---|---|
| 72 · Base gráfica | Cerrado | — | PixiJS 8 local, WebGL, carga diferida, SVG de respaldo, pausa y limpieza | Ver la misma cuenta con y sin aceleración. Perder el contexto y cambiar los efectos sin romper la escena. |
| 73 · La sierra | 20/20 | 0 | Capas 2.5D, texturas procedurales, paralaje y tren E2 | La vía conecta dos laderas. El tren entra y sale del encuadre sin cruzar cifras. Probar teléfono y escritorio. |
| 74 · El macizo | 25/25 | 0 | Geometría de la ladera, materiales de roca, nieve y hielo | Comparar capturas de todas las metas. El saldo conserva su altura y ninguna etiqueta queda bajo la nieve. |
| 75 · Bosques | 20/20 | 0 | Atlas de especies, viento compartido y crecimiento | Cada árbol de compra conserva su identidad al rotar el teléfono y cambiar la estación. |
| 76 · Cuenca | 20/20 | 0 | Lago, río y cascadas, reflejo en Pixi y ondas en SVG | Las corrientes conectan, el reflejo sigue la hora y un toque no interfiere con el scroll. |
| 77 · La familia | 25/25 | 0 | Modelo de personaje por piezas, expresiones y versiones pequeñas | Aprobar una hoja de poses a tamaño real y ampliada. Repetir la matriz de la cumbre. |
| 78 · Rutinas | 25/25 | 0 | Animación articulada, horarios y comportamiento por personaje | En un día simulado caminan, descansan y se encuentran sin atravesar casas ni teletransportarse. |
| 79 · El pueblo | 20/20 | 0 | Arquitectura modular y hogar personalizable E6 | Ningún edificio tapa el camino. Mantener las puertas y ventanas alineadas con sus habitantes. |
| 80 · Fauna | 15/15 | 0 | Trayectorias, avistamientos y secretos E8 | Los animales respetan su hábitat, la hora y el presupuesto de movimiento del director. |
| 81 · El cielo | 20/20 | 0 | Luz, partículas, estaciones y clima | Simular el año salvadoreño completo. Respetar canícula, noche y preferencias de movimiento. |
| 82 · Calendario | 15/15 | 0 | Actos culturales y familiares, eventos de Bitcoin | Recorrer las 15 fechas y sus coincidencias. Verificar transiciones de medianoche en El Salvador. |
| 83 · Expedición | 15/15 | 0 | Metas y cámara E5, sendero vectorial y refugios | Cruzar dos hitos con una compra, editarla y anularla. Poder saltar la celebración. |
| 84 · Memoria | 10/10 | 0 | Valle persistente E1, álbum y recuerdos | Reconstruir una fecha desde datos de prueba y restaurar una copia con los mismos recuerdos. |
| 85 · Observatorio | 10/10 | 0 | Red E3, gráficos SVG, análisis DCA y simulación | Comparar resultados con cuentas manuales. Mostrar origen y antigüedad de datos y falta de conexión. |
| 86 · Todo el libro | 9/9 | 0 | HTML, CSS, iconografía, navegación, formularios y privacidad | Recorrer todos los flujos por teclado a 320 px, con zoom y temas claro y oscuro. |
| 87 · Tocarlo y escucharlo | 1/1 | 0 | Interacciones E4, audio E7 y modo ambiental | Audio apagado al inicio. Acciones equivalentes por teclado. Salir del modo ambiental en un paso. |
| 88 · Ajuste final | Cerrado | — | Perfiles, accesibilidad, pruebas visuales, rendimiento y recuperación | Comparar con la referencia en el mismo dispositivo. Registrar medidas reales y pruebas pendientes. |

## Inventario por campamento

### Campamento 73

- [x] 26 · Ocho a doce planos según capacidad
- [x] 27 · Montañas atmosféricas
- [x] 28 · Cordilleras intermedias
- [x] 29 · Volcanes salvadoreños
- [x] 30 · Fumarola ocasional
- [x] 31 · Colinas
- [x] 32 · Perspectiva de cultivos
- [x] 33 · Caminos entre árboles
- [x] 34 · Barrancos
- [x] 35 · Rocas cercanas
- [x] 36 · Vegetación de primer plano
- [x] 37 · Paralaje independiente
- [x] 38 · Perspectiva por humedad
- [x] 39 · Rayos solares
- [x] 40 · Sombras de nubes
- [x] 41 · Claros
- [x] 42 · Montículos
- [x] 43 · Senderos secundarios
- [x] 44 · Composición ultrapanorámica
- [x] 45 · Composición vertical

### Campamento 74

- [x] 1 · Silueta principal
- [x] 2 · Picos secundarios
- [x] 3 · Formaciones rocosas
- [x] 4 · Paredes erosionadas
- [x] 5 · Grietas con sombra
- [x] 6 · Terrazas
- [x] 7 · Nieve acumulada
- [x] 8 · Desprendimientos pequeños
- [x] 9 · Ventisqueros
- [x] 10 · Hielo azul
- [x] 11 · Nieve dorada al amanecer
- [x] 12 · Sombras entre picos
- [x] 13 · Iluminación diaria
- [x] 14 · Musgo y líquenes
- [x] 15 · Cuevas
- [x] 16 · Cascadas de altura
- [x] 17 · Arroyos de pendiente
- [x] 18 · Vegetación por altitud
- [x] 19 · Riscos de aves
- [x] 20 · Plataformas para osos
- [x] 21 · Nubes entre laderas
- [x] 22 · Niebla parcial
- [x] 23 · Transición de bosque a nieve
- [x] 24 · Sombras de contacto
- [x] 25 · Cima emblemática

### Campamento 75

- [x] 46 · Pinos ramificados
- [x] 47 · Especies de pinos
- [x] 48 · Edades distintas
- [x] 49 · Inclinación al viento
- [x] 50 · Copas irregulares
- [x] 51 · Troncos y raíces
- [x] 52 · Troncos caídos
- [x] 53 · Helechos
- [x] 54 · Hongos tras la lluvia
- [x] 55 · Flores silvestres
- [x] 56 · Piedras en la hierba
- [x] 57 · Hierba animada
- [x] 58 · Viento que cruza el valle
- [x] 59 · Mangos
- [x] 60 · Cafetales
- [x] 61 · Ceibas
- [x] 62 · Maquilishuat
- [x] 63 · Árbol de fuego
- [x] 64 · Hojas al viento
- [x] 65 · Bosque familiar por compras

### Campamento 76

- [x] 66 · Forma del lago
- [x] 67 · Penínsulas
- [x] 68 · Profundidad por color
- [x] 69 · Reflejo de montaña
- [x] 70 · Reflejo de nubes
- [x] 71 · Luces del pueblo
- [x] 72 · Ondas de peces
- [x] 73 · Peces bajo el agua
- [x] 74 · Saltos
- [x] 75 · Cascada conectada
- [x] 76 · Espuma
- [x] 77 · Río
- [x] 78 · Piedras en la corriente
- [x] 79 · Puente de tablones
- [x] 80 · Muelle
- [x] 81 · Embarcadero
- [x] 82 · Familia de patos
- [x] 83 · Vegetación acuática
- [x] 84 · Reflejos de lluvia
- [x] 85 · Caudal estacional

### Campamento 77

- [x] 86 · Guía de personajes
- [x] 87 · Cabezas redondeadas
- [x] 88 · Orejas con volumen
- [x] 89 · Hocicos iluminados
- [x] 90 · Mejillas
- [x] 91 · Ojos y reflejos
- [x] 92 · Parpadeos
- [x] 93 · Cejas
- [x] 94 · Brazos
- [x] 95 · Almohadillas
- [x] 96 · Pelaje
- [x] 97 · Sombras
- [x] 98 · Ilustración grande
- [x] 99 · Detalle a escala diminuta
- [x] 100 · Siluetas propias
- [x] 101 · Accesorios
- [x] 102 · Mochilas y parches
- [x] 103 · Bufandas
- [x] 104 · Gorros
- [x] 105 · Impermeables
- [x] 106 · Botas
- [x] 107 · Ropa de fiesta
- [x] 108 · Nieve sobre pelo
- [x] 109 · Expresiones
- [x] 110 · Coherencia entre cumbre, pueblo y libro

### Campamento 78

[Refugios y rutinas](campamentos/78-refugios-y-rutinas.md) reúne las escenas de día, lluvia y noche. La merienda, la lectura y la fogata viven en el mapa de etapas. El jardín florece cada cuatro días, el pequeño corre hasta las flores y los tres osos tienen gestos de celebración distintos en la cumbre.

- [x] Marcha articulada y pedaleo del panadero en la calle

- [x] 111 · Respiración
- [x] 112 · Orejas
- [x] 113 · Miradas
- [x] 114 · Seguir un pájaro
- [x] 115 · Juegos
- [x] 116 · Tropiezo
- [x] 117 · Abrazo
- [x] 118 · Compartir comida
- [x] 119 · Leer
- [x] 120 · Café
- [x] 121 · Estirarse
- [x] 122 · Bostezar
- [x] 123 · Fogata
- [x] 124 · Perseguir mariposas
- [x] 125 · Muñeco de nieve
- [x] 126 · Bolas de nieve
- [x] 127 · Pescar
- [x] 128 · Entrar y salir
- [x] 129 · Refugiarse de lluvia
- [x] 130 · Paraguas
- [x] 131 · Saludos
- [x] 132 · Reacción a compras
- [x] 133 · Binoculares
- [x] 134 · Huellas
- [x] 135 · Historias de varios días

### Campamento 79

- [x] 136 · Casas
- [x] 137 · Fachadas locales
- [x] 138 · Tejas
- [x] 139 · Patios
- [x] 140 · Balcones
- [x] 141 · Puertas
- [x] 142 · Cortinas
- [x] 143 · Ventanas
- [x] 144 · Chimeneas
- [x] 145 · Iglesia y campanario
- [x] 146 · Fuente
- [x] 147 · Bancas
- [x] 148 · Pupusería
- [x] 149 · Cafetería
- [x] 150 · Tienda
- [x] 151 · Escuela
- [x] 152 · Molino
- [x] 153 · Biblioteca
- [x] 154 · Faroles
- [x] 155 · Crecimiento del pueblo

### Campamento 80

La orilla y el cuaderno tienen la misma fauna en la versión ligera y en la acelerada. Las visitas de las copas se mantienen en la sierra acelerada.

- [x] 156 · Mariposas
- [x] 157 · Colibríes
- [x] 158 · Torogoces
- [x] 159 · Bandadas
- [x] 160 · Ardillas
- [x] 161 · Conejos
- [x] 162 · Venados
- [x] 163 · Búhos
- [x] 164 · Ranas
- [x] 165 · Luciérnagas
- [x] 166 · Abejas
- [x] 167 · Perros
- [x] 168 · Gatos
- [x] 169 · Gallinas
- [x] 170 · Registro de avistamientos

### Campamento 81

- [x] 171 · Amanecer gradual
- [x] 172 · Atardeceres variados
- [x] 173 · Cielo parcial
- [x] 174 · Volumen de nubes
- [x] 175 · Frentes de tormenta
- [x] 176 · Tres intensidades de lluvia
- [x] 177 · Salpicaduras
- [x] 178 · Charcos
- [x] 179 · Arcoíris
- [x] 180 · Arcoíris doble
- [x] 181 · Viento compartido
- [x] 182 · Niebla matinal
- [x] 183 · Rocío
- [x] 184 · Polvo
- [x] 185 · Relámpagos suaves
- [x] 186 · Constelaciones
- [x] 187 · Luna
- [x] 188 · Lluvias de estrellas
- [x] 189 · Auroras
- [x] 190 · Clima local solo por elección manual

### Campamento 82

- [x] 191 · Año Nuevo y reflejos
- [x] 192 · Amistad y cartas
- [x] 193 · Alfombra de maquilishuat
- [x] 194 · Semana Santa y alfombras
- [x] 195 · Día de la Madre
- [x] 196 · Día del Padre
- [x] 197 · Feria agostina
- [x] 198 · Desfile de Independencia
- [x] 199 · Día del Niño
- [x] 200 · Difuntos y recuerdos
- [x] 201 · Mercado navideño
- [x] 202 · Cumpleaños
- [x] 203 · Aniversario del libro
- [x] 204 · Bitcoin Pizza Day
- [x] 205 · Halving por bloque real

### Campamento 83

- [x] Mapa del tramo en «Próxima etapa», con refugio y posición calculada a partir de las etapas y los sats

- [x] 206 · Metas personales y familiares
- [x] 207 · Montañas secundarias
- [x] 208 · Campamentos únicos
- [x] 209 · Refugios diferentes
- [x] 210 · Ceremonias
- [x] 211 · Bandera familiar
- [x] 212 · Construcción permanente
- [x] 213 · Monumentos
- [x] 214 · Carta al futuro
- [x] 215 · Postal de llegada
- [x] 216 · Distancia en sats, BTC y dólares
- [x] 217 · Ritmos de ahorro
- [x] 218 · Proyecciones con supuestos
- [x] 219 · Continuar después de 1 BTC
- [x] 220 · Mapa histórico

### Campamento 84

- [x] 231 · Línea temporal
- [x] 232 · Álbum
- [x] 233 · Postales anuales
- [x] 234 · Recuerdos de compra
- [x] 235 · Cápsulas
- [x] 236 · Resumen anual animado
- [x] 237 · Medallas
- [x] 238 · Osos personalizados
- [x] 239 · Árbol familiar
- [x] 240 · Libro anual PDF

### Campamento 85

- [x] 221 · Gráficos
- [x] 222 · Montaña de acumulación
- [x] 223 · Calendario de actividad
- [x] 224 · Inversión y valor
- [x] 225 · Costo promedio histórico
- [x] 226 · Periodos
- [x] 227 · Simulación DCA
- [x] 228 · Informes
- [x] 229 · Comisiones acumuladas
- [x] 230 · Distribución por custodia

### Campamento 86

- [x] 241 · Marca e iconos
- [x] 242 · Familia de pictogramas
- [x] 243 · Ventanas y formularios
- [x] 244 · Transiciones
- [x] 245 · Estados vacíos
- [x] 246 · Bienvenida
- [x] 247 · Modo oscuro
- [x] 248 · Personalización
- [x] 249 · Privacidad de importes

### Campamento 87

- [x] 250 · Modo ambiental desde ajustes

## Extras y nuevas propuestas

- E1 · Conservar puentes, refugios y árboles de años anteriores con una reconstrucción determinista.
- E2 · Tren de vapor con pasajeros, viaducto, túnel y luces de Navidad. Evaluar salidas por bloque real sin pedir datos adicionales.
- [x] E3 · Observatorio de altura de bloque, mempool, comisiones, halving y estado de conexión.
- [x] E4 · Tocar árboles, agua, personajes, campana, casas, fogata, nubes y metas. Mantener despejada la portada sin botón «Ver valle».
- E5 · Cámara de ascenso con final familiar, opción de saltar y versión quieta.
- [x] E6 · Hogar con fachada, tejado, jardín, mascotas, buzón y decoración por antigüedad y participación.
- [x] E7 · Sonido opcional de aves, agua, viento, lluvia, campanas, grillos, fogata y fiestas.
- E8 · Viajeros, globo, venados, estrellas fugaces, arcoíris, expedición nocturna y cabaña oculta.
- [x] N1 · 72. Comparador técnico para encuadrar el mismo paisaje con SVG y WebGL, usando la misma hora y tamaño.
- N2 · 75. Semillero anual donde también puedan brotar plantas por aniversarios, sin exigir más compras.
- [x] N3 · 82. [Calendario de ensayo](campamentos/77-familia-y-mapa.md#ensayo-del-calendario-n3) con fechas simuladas únicamente en pruebas.
- [x] N4 · 84. Postales exportables sin saldos, nombres ni fechas privadas por defecto.
- [x] N5 · 88. Prueba de resistencia que repita cambios de cuenta, tamaño y hora para detectar acumulación de texturas.
- [x] N6 · 78 y 83. Diez escenas en la orilla con una cabaña, un mirador o un observatorio según el tramo.
- [x] N7 · 79. Un alero en el corredor de la plaza para que abuela y nietos se reúnan cuando llueve. Revisar la convivencia con los turnos de fiesta.
- [x] N8 · 78. El pequeño sigue la mariposa desde la orilla hasta la primera hilera de flores y regresa al refugio antes de la merienda.

Las propuestas sin marca quedan fuera de las 250 ideas originales. E1, E2, E5 y E8 ya tienen escenas en la app, pero no se dan por cerradas todas sus variantes. El semillero de aniversarios N2 sigue como propuesta.

## Ampliaciones de la expedición

Estas tres rutas surgieron en el recorrido de los campamentos 77 y 84. Tienen su propio registro y pruebas de salida. Conservar los identificadores 1–250 permite comparar cada entrega con el encargo original.

### 89 · El valle en la sala

Partir del [modo TV](campamentos/21b-tele-de-la-sala.md) y [sus encuadres](campamentos/24-pulido-final-a-tele.md). Ya hay reloj, descanso, dibujos, camino de bloques, atardecer y desplazamiento para proteger el panel. Reutilizar el ciclo de `tv.js` y el ajuste de movimiento.

- [x] TV1 · Visitas. Una opción sin nombres, saldos, alturas personales ni avisos de compra. Mantenerla al recargar y durante el descanso.
- [x] TV2 · Mando. Recorrer los dibujos y las postales de Historia con flechas, pausar con Intro y volver con Escape. Mostrar la ayuda solo al tocar el mando.
- [x] TV3 · Hora azul. Los osos cierran el kiosco y encienden faroles al terminar el atardecer. Con la animación desactivada mostrar la escena final.
- [x] TV4 · Lectura desde el sofá. Medir márgenes, contraste, distancia y movimiento de las cifras en 720p, 1080p y 4K. Verificar que nada invada la cumbre.
- [x] TV5 · Una noche encendida. Comprobar memoria, reanudación, reconexión y salida del modo TV después de varias rotaciones del marco y del cambio de día.

**Salida** · Recorrer una tarde, la madrugada y el amanecer con un mando o su equivalente por teclado. Revisar fotogramas de cada transición con visitas activas. Comparar el consumo con la misma tele sin álbum.

### 90 · Los osos acompañan el libro

Un gesto junto a una acción real. Aprovechar el modelo del 77, los iconos que ya existen y las pausas del 78. Evitar repetir la familia junto a cada cifra o añadir otra entrada a «Ver valle».

- [x] O1 · Historia. El cronista pasa las páginas de las postales anuales del 84. En un libro vacío se conserva el oso de la mochila.
- [x] O2 · Gráficos. Un observador con su telescopio acompaña la selección de un periodo y deja libre el área de datos.
- [x] O3 · Movimientos. Un archivista señala cómo volver a la lista cuando ningún movimiento coincide con los filtros.
- [x] O4 · Billeteras. El cuidador acompaña la primera asignación y el estado vacío. Sin direcciones ni saldos en la ilustración.
- [x] O5 · Copias. El oso encuadernador cierra el libro una vez que el archivo está listo. Distinguir en texto la descarga de la restauración.

**Salida** · Revisar cada papel con lector y administrador, sin compras, con una y con varias, con teclado, letra grande y movimiento reducido. Mantener una sola ilustración protagonista por acción, decorativa y sin trabajo fuera de vista. Comprobar que ninguna cambia importes, añade mensajes a lectores de pantalla ni roba el foco.

### 91 · Recuerdos de las metas y atajos

El 83 conserva la definición de metas, el 86 los menús generales y el 89 el mando de la tele. Aquí se registra cómo regresar a momentos concretos sin cambiar las reglas de la cuenta.

- [x] R1 · Abrir las medallas de tiempo o de compras desde Resumen e Historia. Mostrar el día, el motivo, la cifra al cierre y la película cuando exista.
- [x] R2 · Exponer la distancia hasta la siguiente meta desde las vistas de detalle y volver al mismo lugar de la lista. Evitar repetir datos cuando ya están a la vista.
- [x] R3 · Permitir fijar accesos de uso frecuente en «Tu cuenta» por dispositivo. Las funciones de administrador conservan sus permisos. Probar teclado y móvil a una mano.
- [x] R4 · Distinguir las primeras visitas al valle, la primera carta abierta y la primera firma en la cumbre con ilustraciones de recuerdo. Conservar separado el recuento de medallas de constancia.
- [x] R5 · Un atajo para volver al último año del álbum consultado en la sesión. Borrarlo al cerrarla o vaciar el libro.

**Salida** · Probar el recorrido de ida y vuelta a una medalla y a una meta, el foco tras cerrar y las acciones disponibles al lector. Comprobar que una edición o anulación se refleje en el detalle y que ningún atajo aparezca en una sesión ajena.

### 92 · Revisión del reparto

Mejora independiente de las tres ampliaciones. Surge del recorrido de 60 secuencias de operaciones aleatorias. Al modificar el total, una secuencia conservó traslados que ya no cabían en el saldo.

- [x] [Diferencias de billeteras](campamentos/92-revision-del-reparto.md) en Resumen y al cierre del período en el Observatorio. Acceso al detalle y regreso con el teclado. Verificación de cifras y permisos de lectura y administración.

## Construcciones propuestas

| Sats | Construcción | Sats | Construcción |
|---:|---|---:|---|
| 10,000 | Fogata | 1,000,000 | Gran refugio |
| 25,000 | Tienda | 2,100,000 | Observatorio |
| 50,000 | Primer refugio | 5,000,000 | Teleférico |
| 100,000 | Cabaña | 10,000,000 | Pueblo de montaña |
| 250,000 | Puente | 21,000,000 | Monumento |
| 500,000 | Mirador | 50,000,000 | Castillo |
| 750,000 | Estación | 100,000,000 | Cumbre dorada |

Son propuestas decorativas. Mantener intactos los hitos contables y las reglas de progreso hasta probar compatibilidad con todas las cuentas.

## Comprobaciones comunes

- HTML y SVG conservan el saldo, textos, formularios, gráficas, etiquetas del sendero y alternativas accesibles. La capa gráfica recibe solo geometría y ambiente. La entrada pública queda libre de datos personales.
- Comparar 320×568, 390×844, 844×390, 768×1024, 1440×900 y 2560×1440. Incluir amanecer, mediodía, tarde, noche, lluvias y Navidad. Comprobar poca memoria, pestaña oculta y movimiento reducido.
- Medir carga, memoria y fotogramas en el mismo dispositivo con y sin motor. Objetivos orientativos de 24, 30 y 60 FPS para económica, equilibrada y alta. Cinematográfica solo bajo demanda. Respetar siempre los ajustes de movimiento.
- Empezar con PixiJS, texturas de Canvas 2D y SVG. Valorar Rive o GSAP únicamente si las poses o secuencias justifican su coste. Sin CDN, permisos nuevos ni cambios en las políticas de seguridad.
- Comprobar las suites afectadas, guardar evidencia con datos ficticios y actualizar la bitácora. [Escena](escena.md) · [Rendimiento](rendimiento.md) · [Interfaz](interfaz.md).

## Bitácora

- 11 dic 2026 · Plan inicial. El prototipo anterior vive en `edc06d2`. Siguiente entrega, campamentos 72 y 73.
- Campamento 72 · Primera entrega implementada. Carga local diferida, pausa al desplazarse, cambio de preferencias, recuperación SVG por pérdida de contexto y comparación N1. Ver [cómo probar](campamentos/72-motor-y-sierra.md). Se verificaron 13 comprobaciones del motor en Chromium, 21 de entrada, 1,644 de API y el recorte. Pendiente medir con GPU física y Safari.
- Campamento 73 · En curso. Embalse, tres cordilleras, dos pinares, reflejos y tren E2 con viaducto, pasajeros, vapor, túnel y adornos de diciembre. Se probó el encuadre en teléfono y escritorio. Faltan barrancos, fumarola, sombras, caminos y el resto del inventario. La salida por bloque real queda como propuesta.
- Campamentos 73–76 · La primera versión del macizo, los pinares, la fumarola, el río y los reflejos ya se puede comparar en [la misma cuenta](campamentos/72-motor-y-sierra.md#macizo-árboles-y-agua--74-a-76). Se verificaron siete encuadres entre 320 y 1440 px, lluvias y Navidad, 19 comprobaciones del motor y 42 de la vida del valle. Por revisar los distintos hitos, el encuadre ultrapanorámico, la evolución de cada árbol de compra, la fauna, las ondas al tocar y el rendimiento en dispositivos físicos. Los números marcados tienen una primera versión visible. Ningún bloque se da por cerrado hasta superar su prueba de salida.
- Campamentos 77–80 y avance del 83 · [Familia, calle, fauna y mapa del tramo](campamentos/77-familia-y-mapa.md). Se redibujaron los tres peluches, el viajero y los vecinos. Dos patas alternan el paso. El panadero pedalea y las fachadas tienen contraventanas y jardineras. El torogoz vuela entre copas reales del macizo. La posición en el mapa usa la misma escala del tramo que la barra.
- Campamento 88 · Primera medición del [trabajo de la capa gráfica](campamentos/88-rendimiento-del-valle.md). Se comparte la textura del embalse, se acotan las lomas y se conservan los materiales durante los cambios de lluvia. N5 sigue abierto.
- 11 dic 2026 · Campamentos 77, 78 y 83. [Refugios y rutinas](campamentos/78-refugios-y-rutinas.md). Hay tres siluetas, seis escenas en la orilla, cuatro noches especiales en la carpa y banderines. La abuela estrena lentes y los campos tienen nuevas hileras. La comprobación local de los contornos conserva las posiciones de los ocho casos de prueba.
- 11 dic 2026 · Campamento 88. [Lluvia por grupos](campamentos/88-rendimiento-del-valle.md#lluvia-por-grupos). Las veinte gotas comparten cinco animaciones de caída. Se mantienen los modos de teléfono y tele.
- Próximo recorrido · Refugio en el corredor de la plaza, balcones, gestos de los oseznos y cruce de la mariposa. Sigue pendiente la batería completa del 88, incluida la revisión en teléfonos físicos.
- 11 dic 2026 · [Cierre del 77](campamentos/77-familia-y-mapa.md#cierre-del-77). El trío lleva bordados, los vecinos cambian de ropa y la nieve se posa en la cumbre. 84/250 (+2), 16 campamentos originales pendientes. Se abrieron las fichas del 89 (tele) y del 90 (osos en el libro). Continúa el álbum del 84.
- 11 dic 2026 · Campamentos 78, 84, 86 y 90. [El álbum del valle](campamentos/84-album-del-valle.md) reúne las postales, el bosque por meses y el acceso al día de la película. El cronista es el primer papel nuevo del 90. Se recuperó la luz del farol de la navegación. 89/250 (+5), 16 campamentos originales pendientes.
- 11 dic 2026 · Campamentos 84 y 91. Línea de tiempo por temas, cartas ya abiertas y medallas con su recuerdo en la sierra. 92/250 (+3). Quedan 16 campamentos originales y tres ampliaciones independientes.

- 11 dic 2026 · [Cierre del 84](campamentos/84-album-del-valle.md#prueba-de-salida). 95/250 (+3). Se probó la película de una fecha y una restauración temporal con los mismos recuerdos. Tres secciones del anuario, 72 revisiones con movimiento reducido, una página A4 con las cifras del año. Quedan 15 originales, 10 en curso y 5 por iniciar. Siguen Metas, menús y rutinas.
- 11 dic 2026 · [Campamentos 78 y 83](campamentos/83-mapa-de-metas.md). 101/250 (+6). El 78 suma los binoculares y el 83 cinco ideas para explorar metas y simular ritmos sin escribir en el libro. Se probaron 19 casos de lógica nuevos y 22 comprobaciones del mapa en Chromium. Quedan 15 campamentos originales, 10 en curso y 5 por iniciar.
- 11 dic 2026 · [Campamentos 83 y 91](campamentos/83-mapa-de-metas.md#llegadas-y-postal). 103/250 (+2) y atajo R2. 1.674 comprobaciones de lógica y 35 del mapa. Se mantienen 2 originales cerrados y 15 pendientes, 10 en curso y 5 por iniciar. Siguen rutinas, metas compartidas y menús.
- 11 dic 2026 · [Cierre del 78](campamentos/78-refugios-y-rutinas.md#el-jardín-y-la-prueba-de-salida). 118/250 (+15) más N8. 1.689 comprobaciones puras, 21 del recorrido y 120 combinaciones de tamaño, escena y movimiento con memoria limitada simulada. Quedan 14 campamentos originales.
- 11 dic 2026 · [Cierre del 72](campamentos/72-motor-y-sierra.md#prueba-de-salida-del-72). 118/250 (+0). La salida del motor es técnica. Pasaron las 28 comprobaciones de Pixi y SVG. Quedan 13 campamentos originales, con 8 en curso y 5 por iniciar. Sigue pendiente medir la GPU física en el 88.
- 11 dic 2026 · [Cierre del 83](campamentos/83-mapa-de-metas.md#prueba-de-salida). 125/250 (+7). Las dos metas se guardan en la base del libro. Se comprobaron primera llegada, venta, corrección y anulación. 1.697 comprobaciones de lógica, 1.685 de servidor y 54 del mapa en Chromium. Quedan 12 campamentos originales.
- 11 dic 2026 · [Campamentos 86 y 91](campamentos/86-todo-el-libro.md). 127/250 (+2) y acceso R3. 1.689 comprobaciones de servidor, 14 de accesos, 22 de menús y 24 combinaciones de pantalla y tema. Quedan 12 originales, 8 en curso y 4 por iniciar. Siguen ambiente y relieve.
- 11 dic 2026 · [Cierre del 87 y TV1 del 89](campamentos/87-ambiente.md). 128/250 (+1) y extras E4 y E7. 1.700 comprobaciones de lógica, 1.701 de servidor y 33 específicas del paisaje. Se probaron 58 combinaciones adicionales de tamaño, luz, estación y memoria. Van 6 campamentos originales cerrados. Quedan 11, con 8 en curso y 3 por iniciar. Continúa la revisión de la tele junto con el trabajo de la sierra.
- 12 dic 2026 · [Cierre del 73 y avance del 75](campamentos/73-la-sierra.md). 15 verificaciones de la vía y 27 del valle. Se completaron las 113 de TV del 21B tras los ajustes del 87. 149/250 (+21). Van 7 originales cerrados, 7 en curso y 3 por iniciar.
- 12 dic 2026 · [Cierre del 74](campamentos/74-el-macizo.md). 108 comparaciones de escala, 13 comprobaciones específicas del macizo, 29 de los hitos y 114 de los osos. 156/250 (+7). Van 8 originales cerrados, 6 en curso y 3 por iniciar.
- 12 dic 2026 · [Cierre del 75](campamentos/75-bosque-familiar.md). Ceibas, viento y bosque familiar verificado tras rotación y cambio de estación. 161/250 (+5). Van 9 originales cerrados, 5 en curso y 3 por iniciar.
- 12 dic 2026 · [Cierre del 76](campamentos/76-la-cuenca.md). Unión de los cauces a seis tamaños, salto del pez y paleta de degradados compartida. 173/250 (+12). Van 10 originales cerrados, 4 en curso y 3 por iniciar.
- 12 dic 2026 · [Cierre del 79](campamentos/79-el-pueblo.md). Paseo a pie de calle, decoración del hogar (E6) y reunión bajo el alero (N7). 186/250 (+13). Van 11 originales cerrados, 3 en curso y 3 por iniciar.
- 12 dic 2026 · [Cierre del 80](campamentos/80-cuaderno-de-campo.md). La orilla, el pueblo y la visita ambiental comparten los dibujos y la hora de las visitas. 198/250 (+12). Van 12 originales cerrados, 2 en curso y 3 por iniciar.
- 12 dic 2026 · [Cierre del 81](campamentos/81-el-cielo-de-hoy.md). Comprobación de 35.040 instantes, vista desde el alero y clima de la tarde elegido en este navegador. 218/250 (+20). Van 13 originales cerrados, 2 en curso y 2 por iniciar.
- 12 dic 2026 · [Cierre del 82](campamentos/82-almanaque.md). Se recorre el año desde Historia o la plaza. Las fechas familiares se calculan desde el libro. El halving depende del bloque del nodo. 233/250 (+15). Van 14 originales cerrados, 2 en curso y 1 por iniciar.
- 12 dic 2026 · [Cierre del 85](campamentos/85-observatorio.md). Diez ideas y E3. Se conciliaron los 365 saldos de un CSV de prueba y se contrastaron el simulador y la custodia con cuentas manuales. 243/250 (+10). Van 15 originales cerrados, 2 en curso y 0 por iniciar.
- 12 dic 2026 · [Cierre del 86 y del 90](campamentos/86-todo-el-libro.md). La cubierta oculta el libro al instante. La primera compra y la importación tienen acciones distintas. La entrada y los menús se adaptan al teclado, tema y tamaño de letra. Se suman los osos O2 a O5. 250/250 (+7). Van 16 originales cerrados, 1 en curso y 0 por iniciar.
- 12 dic 2026 · [Ampliación 89](campamentos/89-el-valle-en-la-sala.md). TV2–TV5. Álbum de postales y dibujos con mando, kiosco al anochecer, pruebas a 720p, 1080p y 4K y noche simulada. Los 89 y 90 tienen sus cinco apartados. En el 91 faltan R4 y R5. Se mantienen 16 de 17 originales y 250 de 250 ideas.
- 12 dic 2026 · Cerrado el [91](campamentos/91-recuerdos-y-atajos.md). R4 y R5 añaden huellas en Familia y la vuelta al álbum mientras esté abierto el libro. 22 comprobaciones del 91, 112 de los recorridos relacionados y tres revisiones con axe. Siguen cerrados 16 de 17 originales, con 250 de 250 ideas visibles. Las tres ampliaciones tienen 15 de 15 apartados.
- 12 dic 2026 · Cerrado el [92](campamentos/92-revision-del-reparto.md). Se ven ambas cantidades cuando el reparto limita un saldo y se conserva el cálculo financiero. 1.784 comprobaciones de lógica, 9.036 aleatorias y 72 de interfaz. Tres revisiones con axe. Queda el 88 de los 17 originales. Las 250 ideas tienen su primera versión y están completos los 15 apartados de las tres ampliaciones.
- 12 dic 2026 · [Cierre del 88](campamentos/88-rendimiento-del-valle.md). Los 78 cambios de fecha y hora quedaron dentro de sus límites. También pasaron las dos selecciones del banco, el comparador y las 36 paradas con cambio de cuenta. Lógica 1.788, servidor 1.733 y operaciones aleatorias 9.036. La galería local reúne 47 capturas y cinco videos de prueba. 17/17 originales cerrados, 0 en curso, 0 por iniciar. 250/250 ideas visibles (+0). Ampliaciones 89–91 cerradas con 15/15 y 92 cerrado aparte. Queda evaluar equipos físicos. Rama de trabajo `rediseno/expedicion`.
