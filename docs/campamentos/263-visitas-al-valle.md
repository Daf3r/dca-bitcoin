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
