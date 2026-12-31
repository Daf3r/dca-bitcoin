# 922 · Medir también la tele

`/medir` solo deslizaba la portada, y la app se usa sobre todo en modo TV. Tampoco decía qué mapa se medía ni si frenaba el procesador o la tarjeta, que es lo primero que hay que saber para decidir qué arreglar.

## Qué mide ahora, con el valle en 3D

1. **Espera** a que el valle llegue y termine lo que prepara cuando ya se ve. Antes, quien empezaba pronto medía la llegada.
2. **El recorrido de siempre**: siete segundos bajando y subiendo.
3. **La tele**, en una pantalla de mil puntos o más que no sea un teléfono: la abre, la deja cuatro segundos acomodarse, la mide seis quieta y seis con la cámara de «Tú» a la portada, y la cierra. Tocar la pantalla la detiene, como antes.

El informe lleva dos renglones más:

```
Mapa reino · procesador 5.1 ms · tarjeta 3.4 ms (cuadro 2.1, agua 0.8, sombras 0.5)
Tele quieta 140 fps · de viaje 104 fps · peor cuadro 22 ms · pausas 0 · procesador 5.3 ms · tarjeta 3.6 ms (…)
```

Y en la pantalla sale una frase: cuánto tarda cada uno y cuál tarda más, si la diferencia es clara.

- **Procesador**: lo cuenta el propio valle, cuadro por cuadro (`montar.js: info.ms`).
- **Tarjeta**: se le pregunta con `EXT_disjoint_timer_query_webgl2`, con un reloj por dibujo. Safari no lo da y ahí dice «sin muestra». Se engancha al empezar y se quita al terminar (`medir-valle.js`, que solo se baja para medir).

Al servidor no se manda nada nuevo: la tabla de medidas sigue igual. El informe sigue sin cifras del libro.

## Comparar dos informes

[`comparar-medidas.html`](../comparar-medidas.html) no aceptaba los informes del valle en 3D. Ahora los lee, con sus renglones nuevos, y no deja comparar dos mapas distintos. Los de antes siguen valiendo.

Lo vigilan `tests/medir_el_valle.mjs` y `tests/quinta_comparador.mjs`.
