# 733 · Puppy juega

De 7:00 a 17:30, cuando los oseznos corren alrededor de la fuente, él corre detrás. Va sin uniforme.

![Su rato en la plaza](../pulido-visual/el-peluche/plaza.webp)

- **Tiene su propia pausa**: cada tres carreras se sube de un brinco a la orilla de la fuente, se sienta y los ve dar dos vueltas. Mueve la cola, los sigue con la vista y saluda al osezno cuando se para enfrente. Después se baja y vuelve a la fila justo donde la dejó.
- **Los oseznos crecen con los años y él no** [570](570-los-oseznos-crecen.md): es de felpa. Su paso se ajusta solo, así que en 2035 corre igual detrás de ellos.
- **Solo está en los ratos en que ellos corren** (`vida.js: CORREN`). Si el momento los pone a hacer otra cosa, él no sale: se fue a preparar la comida.
- El cuarto de hora antes de cocinar no está: se fue a poner el uniforme.

El archivo es `peluche-juega.js`; por dónde corre y dónde se sienta, `peluche-lugares.js: JUEGA`. Al mirar este rato con `--fino` salen avisos de pies de 0.12 a 0.14 m por cuadro: son de quien corre, y a los oseznos ya les salían antes.
