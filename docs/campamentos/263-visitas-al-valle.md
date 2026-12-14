# 263 a 267 · Compartir el valle

## 263 · Dos formas de ver el paisaje

Una persona quiere enviar el valle a otro teléfono sin dar acceso al libro. En el menú de la tele «Modo visitas» ya muestra el paisaje en el dispositivo donde se ha iniciado sesión. En la cuenta se llama «Modo ambiental». Al abrir su dirección desde otro aparato sin sesión se pide entrar. Una cuenta de lector ve el saldo y las compras. El enlace para hojas de cálculo entrega registros del libro.

**Tu cuenta → Compartir el valle** será la opción para la otra pantalla. La invitación muestra la montaña de visitas, el pueblo, los osos, las estaciones y las fiestas. Todo el mundo ve la misma altitud y decoración de muestra. Sin posición basada en ahorros reales, nombres, firmas, habitaciones del libro, importes ni movimientos. El reloj y los controles de luz, sonido y pantalla completa son del dispositivo visitante.

| Ruta | Quién la abre | Contenido |
| --- | --- | --- |
| `/` | Usuario con sesión | El libro según su rol |
| `/ambiente` | Usuario con sesión | Pantalla ambiental y regreso al libro |
| `/visita` | Cualquiera | Portada neutra. El paisaje se activa con una invitación vigente |
| `/api/valle/invitacion` | Administración | Crear o consultar su propio pase. Anulación por identificador |
| `/api/valle/visita` | Portador del pase | Solo vigencia. Sin sesión, cuenta o datos del libro |

## Acuerdos de la visita

- Al crear el enlace se habilitan 24 horas. Se puede compartir con más de una persona y anular antes de que venza. Quien lo reciba puede reenviarlo. El enlace no identifica al destinatario.
- Un enlace vigente por cuenta administradora. Se debe anular antes de generar otro. Una pestaña atrasada nunca puede anular el nuevo por error.
- La clave aleatoria viaja después de `#` y solo se presenta para comprobar la visita. La app guarda su huella en el servidor. No se registra la clave en los eventos, las direcciones solicitadas, los errores ni las preferencias. Tampoco se transmite a servicios externos.
- Cada comprobación valida al administrador que creó el pase y la fecha de caducidad en el servidor. Al volver de segundo plano se comprueba de nuevo. Si se pierde conexión, el paisaje se pausa hasta confirmar la visita.
- Al salir, la visita permanece fuera del libro. En ningún momento se crea una cuenta, se inicia sesión ni se entrega una URL de lectura del libro.

## Itinerario de pruebas

264 cubre servidor, caducidad, acceso y concurrencia. 265 incorpora el control de la invitación en Tu cuenta. 266 lleva al visitante al valle desde otro navegador. 267 recorre el flujo con dispositivos de prueba separados, revisión de red, accesibilidad, revocación y pruebas del modo ambiental de siempre.

## 264 · La llave del paisaje

La migración 27 añade `pases_valle`, con una fila por administrador. El alta utiliza una operación atómica de SQLite. Si ya hay un enlace vigente, el segundo intento recibe 409 y la primera invitación sigue en vigor. La referencia que se usa para administrar es distinta de la clave. El servidor devuelve la clave solo al crearla. Conserva la huella SHA-256 de 32 bytes aleatorios con un prefijo exclusivo del paisaje, la referencia, la cuenta de origen y las fechas de creación y vencimiento.

La comprobación recibe la clave solo en la cabecera `X-Visita` y entrega los segundos restantes. Se ignoran las cookies en esa ruta y se conserva la política de no almacenar la respuesta. Anular, desactivar o cambiar la clave de la cuenta invalida la invitación. Volver a activar una cuenta no recupera el pase anterior. La auditoría indica la creación y la anulación, sin revelar ni la huella ni la clave.

Prueba reproducible con `python tests/test_visitas_valle.py`. Incluye dos altas simultáneas, dos personas administradoras, un lector, un navegador sin sesión, una clave caducada, la renovación, la migración desde la versión 26 y el intento de usar el pase como acceso al libro.

## 265 · La postal en Tu cuenta

En **Tu cuenta → El libro → Compartir el valle**, la persona administradora puede crear el enlace de 24 horas. La postal muestra qué comparte y avisa de que cualquiera que reciba el enlace puede reenviarlo. La vigencia se expresa en hora de El Salvador. Solo en esta pantalla y al crearlo se puede copiar o compartir con el menú del teléfono. Si falla el portapapeles, se ofrece seleccionar la dirección. Las áreas de texto temporales se retiran incluso ante una excepción del navegador.

Al volver al menú, cerrar el diálogo o dejar la página se borra la dirección del panel. El servidor conserva el estado para poder anular. Al volver desde otra aplicación se comprueba si alguien ya lo anuló. Tras perder la respuesta de una creación, «Comprobar el enlace» consulta el estado sin intentar crear otro. La anulación requiere confirmación y se refiere únicamente a la invitación que se estaba viendo.

`node tests/visitas_valle.mjs` comprueba los controles a 320 px con letra muy grande, a 390 px y en escritorio. Cubre teclado, axe, copia automática y manual, compartir simulado, lector, cambios en otra pestaña, anulación y respuesta perdida. Todos los datos son ficticios. Nunca se envía un mensaje real.

## 266 · La llegada al valle

El enlace abre `/visita`. La portada recibe la clave después de `#` y retira el fragmento de la barra con `replaceState`. No se lee el rol guardado ni se crea una cookie. El navegador solicita la vigencia sin credenciales, caché, redirecciones ni referente. Para recargar hay que volver al enlace original. La clave puede existir fuera de la aplicación donde se haya pegado o en el historial del dispositivo. Conviene tratarla como una invitación reenviable.

Solo al pulsar **Entrar al valle** se vuelve a comprobar la vigencia y se importa el módulo de la montaña. El paisaje usa la misma escena independiente que el modo ambiental. Tiene estaciones, lluvia, Navidad, la hora de El Salvador, cambio de luz, reloj, juegos, pantalla completa y sonido opcional. El invitado no activa el bloqueo de pantalla encendida ni la programación nocturna de la tele. En el propio aparato se mantienen las dos funciones originales.

En primer plano se consulta la vigencia del pase cada 40 segundos mientras se recorre el valle. Una petición sin respuesta se corta a los 8 segundos. Hay además un temporizador de caducidad según los segundos del servidor. Una interrupción detiene el sonido, el reloj y el dibujo. Las pestañas en segundo plano vuelven a validar antes de enseñar la escena. **Salir** olvida la clave de esta pestaña. Para volver se abre el enlace de nuevo. No se vuelve al libro ni se carga un formulario de acceso.

Si el aparato también recibía notificaciones de la aplicación, el servicio de avisos muestra solo el título genérico mientras se visita el valle. Tocar un aviso con la visita abierta vuelve a ella. Al cerrarla, el aviso genérico solo puede llevar a la portada neutra. Nunca se guarda el fragmento en los datos de una notificación.

## 267 · Dos navegadores y un solo paisaje

Con los permisos de administración se puede fijar **Invitar** desde el lápiz de los accesos rápidos. El acceso abre la postal y necesita confirmación para crear el enlace. Al entrar como lector en el mismo aparato el acceso desaparece. En el menú normal, **Pueblo y casa** y **Compartir el valle** aprovechan una fila compartida. En pantallas estrechas o con la letra ampliada se muestran en filas separadas.

| Comprobación | Resultado local con datos ficticios |
| --- | --- |
| `python tests/test_api.py` | 1,795 comprobaciones. La página pública solo precarga los módulos de la postal. La pantalla ambiental y el libro mantienen sus permisos. |
| `python tests/test_visitas_valle.py` | Migración desde la versión 26, una sola alta simultánea por cuenta, dos administradores, un lector, caducidad, cambios de clave y anulación. |
| `node tests/visitas_valle.mjs` | Dos perfiles separados en 320, 390 y 1360 px. La visita no tiene cookies. Su única petición de API es la comprobación de vigencia. |
| Interacción | Entrada, campamento, luz, reloj, desconexión, vuelta, salida, clave inválida y anulación. A 320 px se prueba letra muy grande con movimiento reducido. |
| Menús y acceso | Pruebas con axe, teclado y botones de al menos 44 px. Los controles quedan dentro de la pantalla, con margen independiente para el paralaje. El menú de 390 px conserva sus 1328 px de altura con la invitación. |
| Modo ambiental de siempre | 37 comprobaciones del bloque 87. Al abrir `/ambiente` sin sesión se vuelve a la entrada. Los menús del bloque 62 pasan sus 22 comprobaciones. |

### Volver a medir la anulación

1. Con el servidor de pruebas en el escenario `portafolio`, crea un pase desde un navegador de administración y ábrelo en otro perfil sin sesión.
2. En el segundo, pulsa **Entrar al valle**, toca el sonido y deja esa pestaña en primer plano.
3. En el primero, anula el enlace. Comprueba de inmediato que el mismo enlace en otro navegador ya no da entrada.
4. En la visita abierta, mide el tiempo hasta que se apaga el sonido y aparece «Esta visita terminó». Sin recargar, forzar un cambio de visibilidad ni adelantar el reloj.

En Chromium en Linux a 390 × 844 se midieron 39.2 segundos desde la anulación. La consulta de vigencia se repitió 40.009 segundos después de la anterior. El tiempo depende de cuándo se anula durante el intervalo y de la conexión. Esta prueba local deja pendientes el menú de compartir nativo y el comportamiento al bloquear un iPhone o Android físicos.
