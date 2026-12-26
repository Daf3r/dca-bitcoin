# Cuánto tiempo pasa encendido cada punto de la pantalla con el saldo fijo: python quemado.py <captura de A, de noche, a 1920>
# Compara la deriva de hoy (nueve sitios, hasta 12 px) con la que se propone. Un punto que está siempre encendido es el que se marca.
import sys
import numpy as np
from PIL import Image
A = np.pad((np.asarray(Image.open(sys.argv[1]).convert('L').crop((100, 100, 830, 260))) > 190).astype(float), 40)
HOY = [[0, 0], [12, 0], [12, 12], [0, 12], [-12, 12], [-12, 0], [-12, 6], [0, 6], [12, 6]]
# La propuesta: doce sitios, hasta 24 px a cada lado y 32 hacia abajo, repartidos para que ningún trazo caiga siempre en el mismo punto.
NUEVA = [[0, 16], [8, 8], [24, 0], [0, 24], [-16, 0], [-8, 8], [-24, 8], [-24, 16], [-24, 24], [-16, 24], [-8, 32], [24, 32]]
for n, l in (('sin moverse', [[0, 0]]), ('hoy', HOY), ('propuesta', NUEVA)):
    m = sum(np.roll(np.roll(A, dy, 0), dx, 1) for dx, dy in l) / len(l)
    print(f'{n:12} encendido siempre: {100 * (m > .99).sum() / (A > .5).sum():5.1f} % de la cifra   el punto más castigado: {100 * m.max():.0f} % del tiempo   de media: {100 * m[A > .5].mean():.0f} %')
