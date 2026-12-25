# 644 · Lo que cambia, sin brincar

**De la lista del [640](640-que-se-mueve-y-como.md):** el gráfico cambiaba de rango de golpe (9), lo que se despliega aparecía ya abierto (17) y los avisos y la cubierta de los importes se borraban (18).

| Qué | Antes | Ahora |
|---|---|---|
| Cambiar el rango del gráfico | Un dibujo por otro | La curva **se abre o se recoge desde hoy**, su borde derecho: más cerca crece, más lejos se encoge |
| Desplegar un mes, la leyenda o un detalle | De golpe, y lo de abajo saltaba | Lo de abajo **se corre a su nuevo sitio** en 260 ms, al abrir y al cerrar |
| Un aviso que se va | Desaparecía | Baja un poco y se borra, en 160 ms, sin recibir toques |
| Un aviso que reemplaza a otro | Cambiaba el texto | Se nota que es otro |
| Enseñar los importes | La cubierta se quitaba de golpe | Se aclara. **Taparlos sigue siendo inmediato** |

## Cómo está hecho
- **`acomodar.js`** escucha los `<summary>`, así que vale para todos los desplegables sin tocar ninguno. Mira dónde está cada cosa, deja que cambie y la dibuja viniendo de donde estaba. El sitio nuevo es suyo desde el primer instante: se puede tocar sin esperar.
- Usa la propiedad `translate`, que se suma al `transform` que ya tenga cada pieza, y la mueve el compositor.
- Para otra cosa que cambie de alto: `acomodando(elemento, () => cambia())`. Ya lo usa el gráfico cuando el rango nuevo mide distinto.
- Solo mueve lo que se ve en la pantalla.
- Con «ninguno», o si el sistema pide menos movimiento, todo queda en su estado final (`movimiento.js: interfazQuieta`).

## Lo que se dejó y por qué
- **Las cifras del saldo** ya cuentan hacia el valor nuevo y las filas nuevas ya entran con su sello [69].
- **El dibujo de cada mes y el detalle de sus sumas** ya aparecía poco a poco: se conserva.
