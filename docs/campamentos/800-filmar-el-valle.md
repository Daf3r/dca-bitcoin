# 800 · Filmar el valle

`valle3d/rodar.mjs` filma la app de verdad con un reloj detenido: cada cuadro se pide, se pinta y se guarda, tarde lo que tarde. Sin tarjeta gráfica sale igual de parejo que en la tele. Da un video o una tira de cuadros.

```bash
cd valle3d
node rodar.mjs tira.jpg  --hora 10 --dia 2026-12-12 --dura 40 --cada 1.6 --columnas 5 --haz "window.tele.envivo('cuestaAbajo')"
node rodar.mjs video.mp4 --ancho 1280 --alto 720 --dura 40 --haz "window.tele.envivo('luzPorSemana')"
node rodar.mjs app.jpg   --ruta "/?historia=mapa" --ancho 390 --alto 844 --dura 20
```

- `MUNDO=reino` o `MUNDO=remiendo`, para los otros mapas.
- El letrero del prado pide una ventana de 1000 px de ancho o más.
- Lo que avanza con el desplazamiento no lleva reloj, y no se toca.
- Pasa de tres filmaciones a la vez y ninguna acaba antes.
