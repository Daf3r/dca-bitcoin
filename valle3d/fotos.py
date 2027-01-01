"""De los PNG de `postales.mjs` a los webp de la app: `python3 fotos.py <carpeta con los PNG>` (necesita Pillow; no corre en producción)."""
import json
import os
import random
import sys

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
APP = os.environ.get('FOTOS_A', os.path.join(AQUI, '../app/static'))
PROPIOS = {'remiendo': 'alfiletero telar relojes gata cierre jardin dedal puntada', 'tortuga': 'hamaca golfina vela tortuguitas rayas poza aleta perla',
           'islas': 'redmar veleria botadura cofagaviotas barriles pozonubes granproa campanaislas'}.get(
    os.environ.get('MUNDO', ''), '')  # (692, 852, 902) los que solo tiene ese mapa (`orilla-<mundo>.json`)
# (852) Las quince del cuaderno, en el orden de `arte-fauna.js`. En la montaña tortuga, tres de la costa toman el lugar de tres del monte (`fauna-tortuga.json`).
FAUNA = 'venado buho gallina colibri ardilla torogoz abeja mariposa perro gato bandada conejo rana luciernagas cusuco'.split()
DE_COSTA = {'ardilla': 'garza', 'conejo': 'pelicano', 'rana': 'punche'} if os.environ.get('MUNDO') == 'tortuga' else {}
# nombre: calidad, luz, color y recorte (x0, y0, x1, y1). El recorte de Constancia corre al oso para que la cámara y el lucero no lo tapen.
FOTOS = {
    **{f'visita-{l}': (80, 1.1 if l in ('faro', 'nido') else 1, 1, None) for l in ('faro molino embarcadero garzas vado ninfas arco escalinata tren cristal nido cabina ' + PROPIOS).split()},
    'constancia-dia': (72, 1, 1, (50, 12, 1000, 487)), 'constancia-noche': (72, 1.12, 1.02, (50, 12, 1000, 487)),
    'diario': (74, 1, 1.02, (0, 0, 920, 572)), 'observatorio': (72, 1.16, 1.05, None), 'mercado': (72, 1, 1, None), 'pelicula': (72, 1, 1, None),
    'anotar-dia': (74, 1, 1.02, (40, 0, 1000, 460)), 'anotar-noche': (74, 1.12, 1.02, (40, 0, 1000, 460)),
    'ruta-dia': (74, 1, 1, None), 'ruta-tarde': (74, 1.06, 1, None), 'ruta-noche': (74, 1.12, 1.02, None),
    'entrada-dia': (70, 1, 1, None), 'entrada-tarde': (70, 1.04, 1, None), 'entrada-noche': (70, 1.14, 1.02, None),
    'entrada-alta-dia': (70, 1, 1, None), 'entrada-alta-tarde': (70, 1.04, 1, None), 'entrada-alta-noche': (70, 1.14, 1.02, None),
    # Lo que se ve mientras el valle en 3D llega (499): sin retoque, para que el valle vivo aparezca encima sin salto.
    **{f'espera-{f}{k}': (52, 1, 1, None) for f in ('', 'alta-', 'seca-', 'seca-alta-') for k in 'dia tarde noche alba'.split()},
    **{f'fiesta-{k}': (70, 1, 1, None) for k in 'flor amistad santa madre pizza padre feria patria nino libro millon cumple'.split()},
    **{f'fiesta-{k}': (70, 1.12, 1.02, None) for k in 'nuevo difuntos mercado halving'.split()},
    # Las doce hojas del calendario (meses.json, 508), al tamaño de imprimir.
    **{f'mes-{k}': (72, 1.12 if k in ('nuevo', 'mercado') else 1.06 if k == 'viento' else 1, 1.02, None) for k in 'nuevo flor santa alba madre padre lluvia feria patria nino viento mercado'.split()},
    **{f'cima-{k}': (72, 1.1 if 'noche' in k else 1, 1, None) for k in 'dia tarde noche lluvia navidad navidad-tarde navidad-noche'.split()},
    **{f'album-{k}': (72, 1.1 if k == 'noche' else 1, 1, None) for k in 'oro tarde lluvia noche'.split()},
    'arbol': (72, 1, 1, None), 'cuento': (72, 1.08, 1.02, None),
    # Las dos casitas de «Dónde están tus sats» (casitas.json, 505).
    'casitas-dia': (68, 1.06, 1.02, None), 'casitas-tarde': (68, 1.06, 1, None), 'casitas-noche': (68, 1.16, 1.02, None),
    # La foto de fin de año: a tamaño completo para guardarla; su miniatura sale de la misma (abajo).
    **{f'ano-{i}': (78, 1, 1.02, (8, 0, 1912, 1190)) for i in range(4)},
    # Las postales de la familia: a tamaño completo, porque se guardan.
    'familia-flor': (76, 1, 1, None), 'familia-lluvia': (76, 1, 1, None), 'familia-luz': (76, 1.14, 1.02, None),
    'medalla-dia': (72, 1, 1, None), 'medalla-noche': (72, 1.1, 1.02, None), 'cert': (74, 1, 1, None),
    'baul': (74, 1, 1.02, None),
    # El pronóstico del Diario (491): una foto por cada tiempo.
    **{f'tiempo-{e}-{i}': (74, 1.12 if (e, i) == ('seca', 3) else 1, 1.02, None) for e in ('lluviosa', 'seca') for i in range(4)},
    # «Todo de un vistazo» sin 3D: la misma franja que enseña la cámara (483).
    'franja-dia': (72, 1, 1, None), 'franja-tarde': (72, 1.04, 1, None), 'franja-noche': (72, 1.14, 1.02, None),
    **{f'recibo-{k}': (72, 1, 1, None) for k in 'compra venta traslado'.split()},
    **{f'estacion-{k}': (74, 1.1 if k == 'diciembre' else 1, 1, None) for k in 'flor lluvia viento diciembre'.split()},
    'guia-dia': (72, 1, 1, None), 'guia-tarde': (72, 1, 1, None), 'guia-noche': (72, 1.1, 1.02, None),
    'privado': (74, 1.12, 1.02, None),
    # El cuaderno de campo y su paseo de noche (fauna.json).
    **{f'fauna-{k}': (74, 1.16 if k in ('buho', 'luciernagas', 'cusuco') else 1.06 if k in ('conejo', 'rana', 'pelicano', 'punche') else 1, 1, None)
       for k in FAUNA + list(DE_COSTA.values())},
    **{f'paseo-{k}': (74, 1.12, 1.02, None) for k in '1234'},
    # (853) Las siete tortugas del cuaderno, solo en su mapa (fauna-tortuga.json).
    **{f'tortuga-{k}': (78, 1, 1, None) for k in 'mama cria lejana golfina prieta carey baule'.split()},
    # «Dos años en el valle»: el refugio en sus cinco etapas (bosques.json).
    **{f'bosque-{f}-{h}': (74, 1.12 if h == 'noche' else 1, 1, None) for f in range(5) for h in ('dia', 'noche')},
    # El lago desde la orilla, con siete cielos (500): «El cielo de hoy» y las ventanas de los refugios (vistas.json).
    **{f'vista-{k}': (76, 1.12 if k == 'noche' else 1.04 if k in ('gris', 'lluvia') else 1, 1.02, None) for k in 'alba dia tarde noche gris lluvia arco'.split()},
    # Los gráficos dentro del valle (464).
    'dolar-dia': (72, 1, 1, None), 'dolar-tarde': (72, 1.04, 1, None), 'dolar-noche': (72, 1.14, 1.02, None),
    # El puente de «Pulso de la red», sin el sol ni la luna (quedan a la derecha del corte): el astro lo pone la app, con la fase de esa noche.
    'via-dia': (80, 1, 1, (0, 0, 1254, 760)), 'via-tarde': (80, 1.04, 1, (0, 0, 1254, 760)), 'via-noche': (80, 1.14, 1.02, (0, 0, 1254, 760)),
    **{f'mas-{k}-{h}': (54 if k == 'alto' else 74, {'dia': 1, 'tarde': 1.04, 'noche': 1.14}[h], 1, None) for k in ('bajo', 'alto') for h in ('dia', 'tarde', 'noche')},
    # El lago de «Resultado» (515).
    'lago-dia': (70, 1, 1.02, None), 'lago-tarde': (70, 1.04, 1, None), 'lago-noche': (70, 1.16, 1.02, None),
    # «Los farolitos del lago» (592): un poco más oscuro, para que manden las luces.
    'farolitos-lago': (70, 0.96, 1.04, None),
    # «Año por año» (464): el prado junto al lago; los pinos van aparte.
    'prado-dia': (76, 1, 1, None), 'prado-tarde': (76, 1.04, 1, None), 'prado-noche': (76, 1.14, 1.02, None),
    # Fondos de pantalla (fondos.json): van a tamaño completo porque se descargan. Donde salen los cinco, con más dentro, un poco más comprimidos: pesan lo que pesaban. (768)
    **{f'fondo-{k}{x}': (58 if 'ocaso' in k else 64, 1.14 if 'noche' in k else 1.04 if 'azul' in k else 1, 1, None)
       for k in 'alba alba-navidad dia dia-navidad ocaso ocaso-navidad azul azul-navidad noche noche-navidad portal'.split() for x in ('', '-alta')},
    **{f'mirador-{k}{x}': (62, 1.14 if k == 'noche' else 1, 1, None) for k in 'dia ocaso noche'.split() for x in ('', '-cuadrada')},
}
for nombre, (calidad, luz, color, corte) in FOTOS.items():
    ruta = os.path.join(sys.argv[1], f'foto-{nombre}.png')
    if not os.path.exists(ruta):
        continue
    foto = ImageEnhance.Color(ImageEnhance.Brightness(Image.open(ruta).convert('RGB')).enhance(luz)).enhance(color)
    if nombre == 'recuerdo-lluvia':
        foto = Image.blend(foto, Image.new('RGB', foto.size, '#3f6f86'), .2)
    foto = foto.crop(corte) if corte else foto
    if nombre.startswith('ano-'):
        foto.resize((640, 400), Image.LANCZOS).save(os.path.join(APP, f'foto-{nombre}.webp'), quality=76, method=6)
        nombre += '-grande'
    foto.save(os.path.join(APP, f'foto-{nombre}.webp'), quality=calidad, method=6)
    print(nombre, foto.size)

# (486) «El mismo lugar»: la mitad izquierda es del primer día y la derecha, de hoy, con la raya que se arrastra.
rutas = [os.path.join(sys.argv[1], f'foto-antes-{k}.png') for k in ('ayer', 'hoy')]
if all(map(os.path.exists, rutas)):
    foto, hoy = (Image.open(r).convert('RGB') for r in rutas)
    (w, h), G = foto.size, 4
    foto.paste(hoy.crop((w // 2, 0, w, h)), (w // 2, 0))
    raya = Image.new('L', (w * G, h * G), 0)
    trazo = ImageDraw.Draw(raya)
    x, y, r = w * G // 2, round(h * G * .7), 46 * G
    trazo.rectangle((x - 4 * G, 0, x + 4 * G, h * G), fill=255)
    trazo.ellipse((x - r, y - r, x + r, y + r), fill=255)
    for s in (-1, 1):
        trazo.line([(x + s * 12 * G, y - 13 * G), (x + s * 25 * G, y), (x + s * 12 * G, y + 13 * G)], fill=0, width=6 * G, joint='curve')
    foto.paste(Image.new('RGB', (w, h), '#fffaf0'), (0, 0), raya.resize((w, h), Image.LANCZOS))
    foto.save(os.path.join(APP, 'foto-antes.webp'), quality=76, method=6)
    print('antes', foto.size)

# (603) «La foto del día»: tres fotos sueltas sobre una hoja del álbum, con su borde de papel.
rutas = [os.path.join(sys.argv[1], f'foto-del-dia-{k}.png') for k in ('lluvia', 'posada', 'mercado')]
if all(map(os.path.exists, rutas)):
    G, hoja = 2, Image.new('RGB', (1600, 1030), '#e9d6b0')
    for ruta, ancho, (x, y), giro in zip(rutas, (800, 800, 940), ((400, 300), (1190, 330), (790, 640)), (7, -6, -2)):
        foto = ImageEnhance.Brightness(Image.open(ruta).convert('RGB')).enhance(1.14 if 'posada' in ruta else 1)
        an, al = ancho, ancho * 2 // 3
        copia = Image.new('RGBA', (an + 44, al + 44), '#fffaf0')
        copia.paste(foto.resize((an, al), Image.LANCZOS), (22, 22))
        copia = copia.rotate(giro, Image.BICUBIC, expand=True)
        sombra = Image.new('L', hoja.size, 0)
        sombra.paste(copia.getchannel('A').point(lambda a: a * 90 // 255), (x - copia.width // 2 + 6, y - copia.height // 2 + 14))
        hoja.paste(Image.new('RGB', hoja.size, '#5a3a1c'), (0, 0), sombra.filter(ImageFilter.GaussianBlur(14)))
        hoja.paste(copia, (x - copia.width // 2, y - copia.height // 2), copia)
    hoja = hoja.resize((800, 515), Image.LANCZOS)
    hoja.save(os.path.join(APP, 'foto-del-dia.webp'), quality=78, method=6)
    print('del-dia', hoja.size)

# El sendero encendido del mapa de metas, solo: lo que cambia entre la foto con el camino apagado y la misma con el camino en dorado.
for hora in ('dia', 'tarde', 'noche'):
    rutas = [os.path.join(sys.argv[1], f'foto-ruta-{hora}{x}.png') for x in ('', '-luz')]
    if not all(map(os.path.exists, rutas)):
        continue
    luz, brillo = FOTOS[f'ruta-{hora}'][1:3]
    apagado, prendido = (ImageEnhance.Color(ImageEnhance.Brightness(Image.open(r).convert('RGB')).enhance(luz)).enhance(brillo) for r in rutas)
    r, g, b = ImageChops.difference(apagado, prendido).split()
    prendido.putalpha(ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: max(0, min(255, (v - 7) * 7))))
    prendido.save(os.path.join(APP, f'foto-ruta-{hora}-luz.webp'), quality=72, method=6)
    print('sendero', hora)

# Los lugares del paseo: los del lago salen del valle (`postales.mjs orilla.json`, 518) y los de antes, de su franja (`lugares.mjs`).
for lugar in ('faro molino embarcadero garzas vado ninfas prado arco escalinata tren cristal nido cabina ' + PROPIOS).split():
    for hora in (h + x for h in 'amanecer dia atardecer noche'.split() for x in ('', '-navidad')):
        ruta = os.path.join(sys.argv[1], f'foto-lugar-{lugar}-{hora}.png')
        if os.path.exists(ruta):
            foto = Image.open(ruta).convert('RGB').resize((600, 567), Image.LANCZOS)
            foto.save(os.path.join(APP, f'foto-lugar-{lugar}-{hora}.webp'), quality=68, method=6)
            print('lugar', lugar, hora)

# (768) «Claro» y «Oscuro» en «Tu cuenta»: la montaña en chiquito.
for h, luz in (('dia', 1), ('noche', 1.14)):
    ruta = os.path.join(sys.argv[1], f'cuenta-mini-{h}.png')
    if os.path.exists(ruta):
        ImageEnhance.Brightness(Image.open(ruta).convert('RGB').resize((304, 200), Image.LANCZOS)).enhance(luz).save(os.path.join(APP, f'cuenta-mini-{h}.webp'), quality=68, method=6)
        print('mini', h)

# Las miniaturas de «Cartas de luz» y de la postal, en una sola tira: catorce vistas de 288 × 162.
TIRA = [f'fondo-{k}{x}' for x in ('', '-navidad') for k in 'alba dia ocaso azul noche'.split()] + [f'mirador-{k}' for k in 'dia ocaso noche'.split()] + ['fondo-portal']
if all(os.path.exists(os.path.join(sys.argv[1], f'foto-{n}.png')) for n in TIRA):
    tira = Image.new('RGB', (288 * len(TIRA), 162))
    for i, n in enumerate(TIRA):
        tira.paste(Image.open(os.path.join(APP, f'foto-{n}.webp')).convert('RGB').resize((288, 162), Image.LANCZOS), (288 * i, 0))
    tira.save(os.path.join(APP, 'foto-luces.webp'), quality=78, method=6)
    print('tira', tira.size)

# Las miniaturas del cuaderno de campo: las quince especies de 250 × 200 en una tira, con el recorte centrado en el animal (sobre 396 de ancho).
RECORTES = {'venado': (85, 22, 250), 'buho': (72, 38, 200), 'gallina': (85, 45, 200), 'colibri': (75, 45, 230), 'ardilla': (72, 35, 200),
            'torogoz': (70, 22, 200), 'abeja': (60, 6, 202), 'mariposa': (100, 25, 200), 'perro': (70, 22, 220), 'gato': (80, 18, 210),
            'bandada': (90, 20, 250), 'conejo': (75, 20, 210), 'rana': (85, 40, 210), 'luciernagas': (80, 45, 270), 'cusuco': (60, 40, 250),
            'garza': (60, 10, 290), 'pelicano': (39, 8, 318), 'punche': (40, 14, 310)}
if DE_COSTA:  # (853) en la montaña tortuga las tomas son otras, y cada animal queda en otro punto de su foto
    RECORTES |= {'venado': (156, 26, 240), 'buho': (73, 15, 210), 'gallina': (22, 24, 255), 'colibri': (85, 0, 230), 'ardilla': (93, 4, 210),
                 'torogoz': (113, 33, 230), 'abeja': (56, 0, 202), 'mariposa': (100, 12, 210), 'perro': (90, 36, 230), 'gato': (71, 2, 220),
                 'bandada': (65, 14, 300), 'conejo': (101, 10, 220), 'rana': (87, 16, 215), 'luciernagas': (166, 40, 230), 'cusuco': (56, 12, 250)}
QUINCE = [DE_COSTA.get(n, n) for n in FAUNA]
# (785) Al retomar una sola foto se recompone la tira con los originales
# webp de las quince. No se vuelve a comprimir una tira ya recortada.
if (any(os.path.exists(os.path.join(sys.argv[1], f'foto-fauna-{n}.png')) for n in QUINCE)
        and all(os.path.exists(os.path.join(APP, f'foto-fauna-{n}.webp')) for n in QUINCE)):
    tira = Image.new('RGB', (250 * len(QUINCE), 200))
    for i, n in enumerate(QUINCE):
        x, y, w = RECORTES[n]
        k = 720 / 396
        caja = [round(v * k) for v in (x, y, x + w, y + w * .8)]
        tira.paste(Image.open(os.path.join(APP, f'foto-fauna-{n}.webp')).convert('RGB').crop(caja).resize((250, 200), Image.LANCZOS), (250 * i, 0))
    tira.save(os.path.join(APP, 'foto-especies.webp'), quality=76, method=6)
    print('especies', tira.size)

# (600) Los catorce escondites del gato (gato.json), en el orden de `gato.js`, en una tira de 300 × 240.
GATO = 'banca puesto fuente kiosco ceiba maceta toldo tejado muelle barca milpa estacion cabana rosada'.split()
if all(os.path.exists(os.path.join(sys.argv[1], f'gato-{n}.png')) for n in GATO):
    tira = Image.new('RGB', (300 * len(GATO), 240))
    for i, n in enumerate(GATO):
        tira.paste(Image.open(os.path.join(sys.argv[1], f'gato-{n}.png')).convert('RGB').resize((300, 240), Image.LANCZOS), (300 * i, 0))
    tira.save(os.path.join(APP, 'foto-gatos.webp'), quality=76, method=6)
    print('gatos', tira.size)

# (606) Lo que sale de la laguna (pesca.json, con `retratos.mjs`), en el orden de `pesca.js`: arriba la foto y abajo su sombra bajo el agua.
PECES = 'mojarra plateada tilapia guapote bagre camaron cangrejo dorada bota otrabota'.split()
if all(os.path.exists(os.path.join(sys.argv[1], f'pez-{n}.png')) for n in PECES):
    tira = Image.new('RGBA', (300 * len(PECES), 480))
    for i, n in enumerate(PECES):
        foto = Image.open(os.path.join(sys.argv[1], f'pez-{n}.png')).convert('RGBA')
        foto = foto.crop(foto.getbbox())
        foto.thumbnail((276, 212), Image.LANCZOS)
        x, y = 300 * i + (300 - foto.width) // 2, (240 - foto.height) // 2
        tira.paste(foto, (x, y))
        tira.paste(Image.merge('RGBA', [Image.new('L', foto.size, c) for c in (12, 66, 84)] + [foto.getchannel('A')]), (x, y + 240))
    tira.save(os.path.join(APP, 'foto-peces.webp'), quality=80, method=6)
    print('peces', tira.size)

# Los tres osos de «Pulso de la red», el de la cabecera del Observatorio y el guía de los refugios (red.json, con `retratos.mjs`), recortados a lo que se ve en cada dibujo.
for k, caja, ancho in (('carga', (108, 112, 768, 840), 240), ('telescopio', (192, 156, 924, 790), 300),
                       ('astronomo', (59, 32, 696, 818), 180), ('viajero', (18, 0, 577, 720), 280), ('llega', (52, 0, 641, 720), 295)):
    ruta = os.path.join(sys.argv[1], f'oso-{k}.png')
    if os.path.exists(ruta):
        foto = Image.open(ruta).convert('RGBA').crop(caja)
        foto.resize((ancho, round(foto.height * ancho / foto.width)), Image.LANCZOS).save(os.path.join(APP, f'oso-{k}.webp'), quality=82, method=6)
        print('oso', k)

# El farolero de la barra de abajo (barra.json, con `retratos.mjs`): sus veinte cuadros en una tira.
rutas = [os.path.join(sys.argv[1], f'barra-{i:02d}.png') for i in range(20)]
if all(map(os.path.exists, rutas)):
    tira = Image.new('RGBA', (156 * 20, 117))
    for i, r in enumerate(rutas):
        tira.paste(Image.open(r).convert('RGBA').resize((156, 117), Image.LANCZOS), (156 * i, 0))
    tira.save(os.path.join(APP, 'farolero.webp'), quality=64, method=6, alpha_quality=90)
    print('barra', tira.size)

# (574) El osito de cada quien (ropas.json, con `retratos.mjs`): una tira por vecino con sus nueve ropas, en casillas de 260 × 300 con los pies abajo; y
# otra con los nueve vecinos en su ropa de siempre, en casillas de 130 × 150, para escogerlos.
ROPAS = 'suya rojo rosa miel verde mar azul lila cafe'.split()
VECINOS = 'panadera abuela maestra osezna osezno cartero musico globero pescador'.split()
if all(os.path.exists(os.path.join(sys.argv[1], f'{q}-{r}.png')) for q in VECINOS for r in ROPAS):
    todos = Image.new('RGBA', (9 * 130, 150))
    for i, q in enumerate(VECINOS):
        l = [Image.open(os.path.join(sys.argv[1], f'{q}-{r}.png')).convert('RGBA') for r in ROPAS]
        x0, y0, x1, y1 = l[0].getchannel('A').point(lambda v: 255 if v > 24 else 0).filter(ImageFilter.MinFilter(7)).getbbox()  # sin el hilo de la caña
        caja = (x0 - 4, y0 - 4, x1 + 4, y1 + 4)
        k = min(256 / (caja[2] - caja[0]), 296 / (caja[3] - caja[1]))
        tira = Image.new('RGBA', (9 * 260, 300))
        for j, foto in enumerate(l):
            foto = foto.crop(caja)
            foto = foto.resize((round(foto.width * k), round(foto.height * k)), Image.LANCZOS)
            tira.alpha_composite(foto, (j * 260 + (260 - foto.width) // 2, 298 - foto.height))
        tira.save(os.path.join(APP, f'oso-ropa-{q}.webp'), quality=74, alpha_quality=82, method=6)
        todos.alpha_composite(tira.crop((0, 0, 260, 300)).resize((130, 150), Image.LANCZOS), (i * 130, 0))
    todos.save(os.path.join(APP, 'oso-vecinos.webp'), quality=82, alpha_quality=90, method=6)

# Dónde vive (casas.json, con `postales.mjs`): la foto de cada casa y una tira con las ocho, en casillas de 280 × 150.
CASAS = 'panaderia plaza libreria amarilla blanca menta celeste rosada'.split()
if all(os.path.exists(os.path.join(sys.argv[1], f'casa-{k}.png')) for k in CASAS):
    tira = Image.new('RGB', (8 * 280, 150))
    for i, k in enumerate(CASAS):
        foto = ImageEnhance.Brightness(Image.open(os.path.join(sys.argv[1], f'casa-{k}.png')).convert('RGB')).enhance(1.1)
        foto.save(os.path.join(APP, f'foto-casa-{k}.webp'), quality=68, method=6)
        tira.paste(foto.crop((0, 60, 880, 531)).resize((280, 150), Image.LANCZOS), (i * 280, 0))
    tira.save(os.path.join(APP, 'foto-casas.webp'), quality=74, method=6)

# Los ositos sueltos de la interfaz (ositos.json, con `retratos.mjs`): recortados a lo que se ve y a 360 px de alto. Los de Navidad, cumpleaños
# y sueño se recortan por la misma línea del suelo que el de siempre.
SUELO = {}
for nombre in [t['nombre'] for t in json.load(open(os.path.join(AQUI, 'ositos.json'), encoding='utf-8'))]:
    ruta = os.path.join(sys.argv[1], f'{nombre}.png')
    if not os.path.exists(ruta):
        continue
    foto = Image.open(ruta).convert('RGBA')
    caja = foto.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()
    base = SUELO.setdefault('-'.join(nombre.split('-')[:2]), caja)
    caja = (min(caja[0], base[0]), min(caja[1], base[1]), max(caja[2], base[2]), base[3])
    if nombre == 'oso-puppy':
        caja = (246, 30, 610, 592)  # (735) su gorro cambia de un mapa a otro: la misma caja en todos, y así mide lo mismo
    foto = foto.crop(caja)
    foto.resize((round(360 * foto.width / foto.height), 360), Image.LANCZOS).save(os.path.join(APP, f'{nombre}.webp'), quality=80, method=6, alpha_quality=85)
    print(nombre)

# Los pinos de los meses (pinos.json, con `retratos.mjs`): tres verdes, el de diciembre, la piedra de un mes sin compras, el que todavía
# crece y el claro con flores (estos dos, de «Año por año», 464).
for k in (f'{n}-{h}' for h in ('dia', 'noche') for n in range(7)):
    ruta = os.path.join(sys.argv[1], f'pino-{k}.png')
    if os.path.exists(ruta):
        pino = Image.open(ruta).convert('RGBA')
        (pino.crop((45, 12, 200, 78)) if k[0] == '6' else pino).save(os.path.join(APP, f'foto-pino-{k}.webp'), quality=82, alpha_quality=90, method=6)
        print('pino', k)

# (464) Lo que se mueve en los gráficos (graficos.json, con `retratos.mjs`): la cabina de «Sats por dólar», cortada para que el rodillo quede
# a la mitad del ancho y al 10.6 % del alto.
for h in ('dia', 'noche'):
    ruta = os.path.join(sys.argv[1], f'cabina-{h}.png')
    if os.path.exists(ruta):
        Image.open(ruta).convert('RGBA').crop((14, 26, 306, 356)).save(os.path.join(APP, f'foto-cabina-{h}.webp'), quality=84, alpha_quality=92, method=6)
        print('cabina', h)
# La baranda del puente, aparte, para que el tren pase por detrás: sale de la misma foto. Los barrotes se buscan en la de día, columna por columna.
VIA = [os.path.join(APP, f'foto-via-{h}.webp') for h in ('dia', 'tarde', 'noche')]
if os.path.exists(os.path.join(sys.argv[1], 'foto-via-dia.png')) and all(map(os.path.exists, VIA)):
    dia = Image.open(os.path.join(sys.argv[1], 'foto-via-dia.png')).convert('RGB').crop((0, 0, 1254, 760))
    def barrote(x):
        r, g, b = (sum(v) / 12 for v in zip(*(dia.getpixel((x, y)) for y in range(637, 649))))
        return max(0, min(255, round((r + g - 268) * 5)))
    alta = 627
    if os.environ.get('MUNDO') == 'tortuga':  # (854) aquí es un muelle: postes y dos sogas, que caen a un paso fijo, con tres boyas. Lo que asoma arriba lleva una franja más alta (styles.css: `.red-tren::after`)
        alta, k = 612, 4
        postes = [-24, 54.7, 126, 204.7, 283.3, 355, 433.5, 512, 584.2, 663.3, 742.5, 815, 894.5, 974.5, 1048, 1128.5, 1208, 1288]
        mascara = Image.new('L', (1254 * k, (672 - alta) * k), 0)
        lapiz, en = ImageDraw.Draw(mascara), lambda x, y: (x * k, (y - alta + 0.0033 * (x - 75)) * k)
        lapiz.polygon([en(0, 651), en(1254, 651), (1254 * k, 60 * k), (0, 60 * k)], fill=255)
        for i, x in enumerate(postes):
            lapiz.rectangle((*en(x - 4, 616.5), *en(x + 4, 652)), fill=255)
            if x in (742.5, 815, 1128.5):
                lapiz.ellipse((*en(x - 7, 624), *en(x + 7, 641)), fill=255)
            q = (postes[i + 1] - x) / 3 if i + 1 < len(postes) else 0
            for arriba, baja, grueso in ((620.2, 624.2, 2.8), (633, 636, 2.6)):
                lapiz.line([en(x, arriba), en(x + q, baja), en(x + 2 * q, baja), en(x + 3 * q, arriba)], fill=255, width=round(grueso * k), joint='curve')
        mascara = mascara.resize((1254, 672 - alta), Image.LANCZOS)
    else:
        mascara = Image.new('L', (1254, 45), 255)
        for x in range(1254):
            mascara.paste(barrote(x), (x, 7, x + 1, 31))
    for ruta in VIA:
        tira = Image.open(ruta).convert('RGB').crop((0, alta, 1254, 672))
        tira.putalpha(mascara)
        tira.save(ruta.replace('.webp', '-baranda.webp'), quality=80, alpha_quality=90, method=6)
    print('baranda')
# El tren: la locomotora, su maquinista (aparte, para que salude) y los vagones. Todos en el mismo cuadro de 6 × 4 metros.
for k in [f'{k}-{h}' for k in 'loco maq piedra bronce vacia llena'.split() for h in ('dia', 'noche')] + ['vapor']:
    ruta = os.path.join(sys.argv[1], f'tren-{k}.png')
    if os.path.exists(ruta):
        Image.open(ruta).convert('RGBA').save(os.path.join(APP, f'foto-tren-{k}.webp'), quality=84, alpha_quality=92, method=6)
        print('tren', k)

# (461) Las cabeceras de los meses en Movimientos: un detalle de la fiesta de cada mes, en una sola tira. Sale de las fotos ya hechas
# (las de fiestas y las de estaciones); x, y y ancho, sobre un cuadro de 540 px.
MESES = [('fiesta-nuevo', 130, 80, 330), ('fiesta-amistad', 168, 146, 206), ('fiesta-flor', 236, 92, 230), ('fiesta-santa', 16, 146, 190),
         ('fiesta-madre', 196, 170, 250), ('fiesta-padre', 126, 168, 250), ('estacion-lluvia', 245, 134, 268), ('fiesta-feria', 120, 160, 226),
         ('fiesta-patria', 120, 146, 250), ('fiesta-nino', 172, 140, 268), ('fiesta-difuntos', 110, 176, 206), ('estacion-diciembre', 232, 146, 272)]
tira = Image.new('RGB', (12 * 256, 115))
for n, (k, x, y, w) in enumerate(MESES):
    foto = Image.open(os.path.join(APP, f'foto-{k}.webp')).convert('RGB')
    e = foto.width / 540
    tira.paste(foto.resize((256, 115), Image.LANCZOS, box=(x * e, y * e, (x + w) * e, min(foto.height, (y + w * 115 / 256) * e))), (n * 256, 0))
tira.save(os.path.join(APP, 'foto-meses.webp'), quality=74, method=6)
print('meses')

# (492) La bodega de Movimientos: el mueble entero, una repisa suelta (recortada de él) para el teléfono, y los tres saquitos en una tira.
ruta = os.path.join(sys.argv[1], 'bodega.png')
if os.path.exists(ruta):
    mueble = Image.open(ruta).convert('RGB')
    e = mueble.width / 960
    mueble.resize((880, round(880 * mueble.height / mueble.width)), Image.LANCZOS).save(os.path.join(APP, 'foto-bodega.webp'), quality=80, method=6)
    mueble.crop((0, round(617 * e), mueble.width, round(917 * e))).resize((960, 300), Image.LANCZOS).save(os.path.join(APP, 'foto-bodega-repisa.webp'), quality=80, method=6)
    tira = Image.new('RGBA', (3 * 288, 264))
    for n in range(3):
        tira.paste(Image.open(os.path.join(sys.argv[1], f'saquito-{n}.png')).convert('RGBA').resize((288, 264), Image.LANCZOS), (n * 288, 0))
    tira.save(os.path.join(APP, 'foto-saquitos.webp'), quality=84, alpha_quality=92, method=6)
    print('bodega')

# (493) La galería del valle (galeria.json con `postales.mjs` y galeria-objetos.json con `retratos.mjs`). Los cuatro escenarios y el río van tal
# cual; al cielo se le apagan casi del todo las estrellas de fondo, porque ahí cada estrella es una compra, y se le pone una Vía Láctea tenue.
def cielo_limpio(foto):
    (w, h), u = foto.size, foto.width / 640
    mascara = Image.new('L', (w, h), 0)
    ImageDraw.Draw(mascara).polygon([(x * u, y * u) for x, y in ((0, 0), (640, 0), (640, 284), (470, 288), (422, 262), (400, 230), (381, 230), (352, 260), (300, 298), (0, 288))], fill=255)
    foto = Image.composite(Image.blend(foto.filter(ImageFilter.MedianFilter(9)), foto, .16), foto, mascara.filter(ImageFilter.GaussianBlur(5)))
    banda = Image.new('L', (w, h), 0)
    ImageDraw.Draw(banda).line([(-60 * u, 268 * u), (190 * u, 128 * u), (420 * u, 88 * u), (700 * u, -52 * u)], fill=255, width=round(74 * u), joint='curve')
    banda = banda.filter(ImageFilter.GaussianBlur(34 * u))
    nube = Image.new('L', (w, h), 128)
    for grano, peso in ((11, .6), (27, .42), (60, .2)):
        random.seed(grano)
        trama = Image.new('L', (grano, grano * 3 // 4))
        trama.putdata([random.randrange(256) for _ in range(trama.width * trama.height)])
        nube = Image.blend(nube, trama.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(w / grano / 3)), peso)
    velo = ImageChops.multiply(ImageChops.multiply(banda, nube.point(lambda v: max(0, min(255, (v - 84) * 3)))), mascara.filter(ImageFilter.GaussianBlur(12)))
    foto = Image.composite(Image.new('RGB', (w, h), '#8f9be6'), foto, velo.point(lambda v: v * 40 // 100))
    return Image.composite(Image.new('RGB', (w, h), '#f3dcd0'), foto, velo.point(lambda v: max(0, v - 120) * 34 // 100))


for k, calidad, luz in (('cielo', 80, 1.1), ('piedras', 78, 1), ('telar', 62, 1), ('atril', 78, 1), ('rio', 78, 1.04), ('muelles', 64, 1)):
    ruta = os.path.join(sys.argv[1], f'foto-gal-{k}.png')
    if os.path.exists(ruta):
        foto = ImageEnhance.Brightness(Image.open(ruta).convert('RGB')).enhance(luz)
        (cielo_limpio(foto) if k == 'cielo' else foto).save(os.path.join(APP, f'foto-gal-{k}.webp'), quality=calidad, method=6)
        print('galería', k)
# La cámara: la misma vista en las cuatro estaciones y, aparte, su sendero encendido (lo que cambia entre las dos fotos).
for k in ('flor', 'lluvia', 'viento', 'diciembre'):
    rutas = [os.path.join(sys.argv[1], f'foto-gal-{k}{x}.png') for x in ('', '-luz')]
    if all(map(os.path.exists, rutas)):
        apagado, prendido = (ImageEnhance.Brightness(Image.open(r).convert('RGB')).enhance(1.12 if k == 'diciembre' else 1) for r in rutas)
        apagado.save(os.path.join(APP, f'foto-gal-{k}.webp'), quality=72, method=6)
        r, g, b = ImageChops.difference(apagado, prendido).split()
        prendido.putalpha(ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: max(0, min(255, (v - 9) * 7))))
        prendido.save(os.path.join(APP, f'foto-gal-{k}-luz.webp'), quality=72, method=6)
        print('galería', k)
# Los recortes sueltos, cada uno en su tira, y dónde queda cada pieza dentro de ella: son las tablas de `arte-piedras.js` y `arte-viajes.js`.
if os.path.exists(os.path.join(sys.argv[1], 'canto-0.png')):
    tira, cajas = Image.new('RGBA', (8 * 272, 2 * 192)), []
    for i in range(8):
        for j, x in enumerate(('', '-veta')):
            foto = Image.open(os.path.join(sys.argv[1], f'canto-{i}{x}.png')).convert('RGBA')
            e = foto.width / 240
            foto = foto.crop((round(31 * e), round(18 * e), round(209 * e), round(144 * e))).resize((272, 192), Image.LANCZOS)
            tira.paste(foto, (i * 272, j * 192))
            if not j:
                cajas.append(foto.getchannel('A').point(lambda v: 255 if v > 90 else 0).getbbox())
    tira.save(os.path.join(APP, 'foto-cantos.webp'), quality=82, alpha_quality=92, method=6)
    print('cantos', json.dumps(cajas))
if os.path.exists(os.path.join(sys.argv[1], 'canoa-00.png')):
    canoas = [Image.open(os.path.join(sys.argv[1], f'canoa-{i:02d}.png')).convert('RGBA') for i in range(12)]
    cajas = [c.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox() for c in canoas]
    tira, x, tabla = Image.new('RGBA', (sum(c[2] - c[0] + 6 for c in cajas), max(c[3] - c[1] for c in cajas))), 0, []
    for foto, (a, b, c, d) in zip(canoas, cajas):
        tira.paste(foto.crop((a, b, c, d)), (x, 0))
        tabla.append([x, a, b, c - a, d - b])
        x += c - a + 6
    tira.save(os.path.join(APP, 'foto-canoas.webp'), quality=82, alpha_quality=92, method=6)
    print('canoas', tira.size, json.dumps(tabla))
for k in 'camara cielo piedra ovillo canoa musica'.split():
    ruta = os.path.join(sys.argv[1], f'oso-gal-{k}.png')
    if os.path.exists(ruta):
        foto = Image.open(ruta).convert('RGBA')
        foto = foto.crop(foto.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
        foto.resize((round(300 * foto.width / foto.height), 300), Image.LANCZOS).save(os.path.join(APP, f'oso-gal-{k}.webp'), quality=82, alpha_quality=90, method=6)
        print('oso de la galería', k, foto.size)
# El árbol de las estaciones, por partes: la copa, el tronco y el osito de la cámara, con la luz de cada estación, y aparte el fruto (`arte-taller.js`).
LUCES = {'flor': (1, .96, .93), 'lluvia': (.84, .9, .9), 'viento': (.86, .7, .74), 'diciembre': (.46, .56, .78)}
if os.path.exists(os.path.join(sys.argv[1], 'arbol-tronco.png')):
    def parte(k, caja):
        foto = Image.open(os.path.join(sys.argv[1], f'arbol-{k}.png')).convert('RGBA')
        return foto.crop(foto.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()).resize(caja, Image.LANCZOS)
    fotografo = Image.open(os.path.join(APP, 'oso-gal-camara.webp')).convert('RGBA').resize((150, 220), Image.LANCZOS)
    tira = Image.new('RGBA', (4 * 300 + 64, 216 + 300 + 220))
    for i, (k, luz) in enumerate(LUCES.items()):
        for foto, y in ((parte(k, (300, 216)), 0), (parte('tronco', (300, 300)), 216), (fotografo, 516)):
            r, g, b, a = foto.split()
            tira.paste(Image.merge('RGBA', [c.point(lambda v, m=m: round(v * m)) for c, m in zip((r, g, b), luz)] + [a]), (i * 300, y))
    tira.paste(parte('fruto', (64, 72)), (1200, 0))
    tira.save(os.path.join(APP, 'foto-gal-arbol.webp'), quality=80, alpha_quality=90, method=6)
    print('árbol')
MINIS = 'linea tronco constelacion torre manta estratos partitura pasaporte fondos cert'.split()
if all(os.path.exists(os.path.join(sys.argv[1], f'mini-{k}.png')) for k in MINIS):
    tira = Image.new('RGBA', (len(MINIS) * 132, 132))
    for i, k in enumerate(MINIS):
        foto = Image.open(os.path.join(sys.argv[1], f'mini-{k}.png')).convert('RGBA')
        foto = foto.crop(foto.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
        foto.thumbnail((124, 124), Image.LANCZOS)
        tira.paste(foto, (i * 132 + (132 - foto.width) // 2, (132 - foto.height) // 2))
    tira.save(os.path.join(APP, 'foto-minis.webp'), quality=84, alpha_quality=92, method=6)
    print('minis')
# (500) Los doce cuartos de los refugios, con la ventana transparente, y el rótulo de la montaña (cuartos.json, con `retratos.mjs`).
for t in json.load(open(os.path.join(AQUI, 'cuartos.json'), encoding='utf-8')):
    ruta = os.path.join(sys.argv[1], f"{t['nombre']}.png")
    if os.path.exists(ruta):
        Image.open(ruta).convert('RGBA').save(os.path.join(APP, f"{t['nombre']}.webp"), quality=80, alpha_quality=88, method=6)
        print(t['nombre'])
# (494) Las dos cumbres (cumbres.mjs): cada etapa entera; los cuatro paisajes del editor, en una tira; y las cuatro banderas, de noche arriba y
# de día abajo, cortadas por el mismo cuadro (en 960 × 505: 710, 46, 176 × 120), que es donde las pone `.cm-bandera`.
for nombre in [f'cumbre-{t}-{q}-{f}' for t in ('personal', 'familia') for q in ('mirador', 'lago', 'pinar', 'estacion') for f in range(6)]:
    ruta = os.path.join(sys.argv[1], f'foto-{nombre}.png')
    if os.path.exists(ruta):
        foto = Image.open(ruta).convert('RGB')
        foto = ImageEnhance.Brightness(foto).enhance(1.1) if 'personal' in nombre else foto
        foto.save(os.path.join(APP, f'foto-{nombre}.webp'), quality=76, method=6)
        print(nombre)
rutas = [os.path.join(sys.argv[1], f'lugar-{q}.png') for q in ('mirador', 'lago', 'pinar', 'estacion')]
if all(map(os.path.exists, rutas)):
    tira = Image.new('RGB', (4 * 288, 180))
    for n, r in enumerate(rutas):
        tira.paste(Image.open(r).convert('RGB').resize((288, 180), Image.LANCZOS), (n * 288, 0))
    tira.save(os.path.join(APP, 'foto-cumbre-lugares.webp'), quality=80, method=6)
    print('lugares de las cumbres')
rutas = [[os.path.join(sys.argv[1], f'pano-{t}-{b}-0.png') for b in ('sol', 'luna', 'pino', 'flor')] for t in ('personal', 'familia')]
if all(os.path.exists(r) for f in rutas for r in f):
    tira = Image.new('RGBA', (4 * 352, 2 * 240))
    for j, fila in enumerate(rutas):
        for n, r in enumerate(fila):
            tira.paste(Image.open(r).convert('RGBA').crop((1420, 92, 1772, 332)), (n * 352, j * 240))
    tira.save(os.path.join(APP, 'foto-cumbre-banderas.webp'), quality=86, alpha_quality=94, method=6)
    print('banderas de las cumbres')

# (505) El cartero que lleva el saquito de una casita a la otra (correo.json, con `retratos.mjs`): ocho cuadros de paso y uno quieto, en una tira.
if os.path.exists(os.path.join(sys.argv[1], 'correo-0.png')):
    tira = Image.new('RGBA', (9 * 200, 240))
    for n in range(9):
        tira.paste(Image.open(os.path.join(sys.argv[1], f'correo-{n}.png')).convert('RGBA').resize((200, 240), Image.LANCZOS), (n * 200, 0))
    tira.save(os.path.join(APP, 'foto-correo.webp'), quality=82, alpha_quality=92, method=6)
    print('correo', tira.size)

# (513) La panadera y su caja registradora (caja.json, con `retratos.mjs`): esperando y con la manivela abajo, en una tira.
if os.path.exists(os.path.join(sys.argv[1], 'caja-0.png')):
    tira = Image.new('RGBA', (2 * 720, 464))
    for n in range(2):
        tira.paste(Image.open(os.path.join(sys.argv[1], f'caja-{n}.png')).convert('RGBA').crop((0, 100, 819, 628)).resize((720, 464), Image.LANCZOS), (n * 720, 0))
    tira.save(os.path.join(APP, 'foto-caja.webp'), quality=84, alpha_quality=92, method=6)
    print('caja', tira.size)

# (511) Quién sube contigo (companeros.json, con `retratos.mjs`): el perro, el gato y el búho, en una tira.
if os.path.exists(os.path.join(sys.argv[1], 'compa-perro.png')):
    tira = Image.new('RGBA', (3 * 220, 220))
    for n, q in enumerate(('perro', 'gato', 'buho')):
        tira.paste(Image.open(os.path.join(sys.argv[1], f'compa-{q}.png')).convert('RGBA').resize((220, 220), Image.LANCZOS), (n * 220, 0))
    tira.save(os.path.join(APP, 'foto-companeros.webp'), quality=84, alpha_quality=92, method=6)
    print('companeros', tira.size)
    alforja = Image.open(os.path.join(sys.argv[1], 'compa-alforja.png')).convert('RGBA')
    alforja.save(os.path.join(APP, 'foto-alforja.webp'), quality=86, alpha_quality=92, method=6)
    print('alforja', alforja.size)

# (514) El cartero trae un aviso y su buzón (cartero.json, con `retratos.mjs`): ocho cuadros de paso y, en el último, enseña el sobre.
if os.path.exists(os.path.join(sys.argv[1], 'cartero-0.png')):
    tira = Image.new('RGBA', (9 * 270, 324))
    for n in range(9):
        tira.paste(Image.open(os.path.join(sys.argv[1], f'cartero-{n}.png')).convert('RGBA').resize((270, 324), Image.LANCZOS), (n * 270, 0))
    tira.save(os.path.join(APP, 'foto-cartero.webp'), quality=82, alpha_quality=92, method=6)
    Image.open(os.path.join(sys.argv[1], 'buzon.png')).convert('RGBA').resize((240, 240), Image.LANCZOS).save(os.path.join(APP, 'foto-buzon.webp'), quality=86, alpha_quality=94, method=6)
    print('cartero', tira.size)

# (515) Lo que va sobre el lago de «Resultado» (marea.json, con `retratos.mjs`): el agua se repite a lo ancho y es un poco transparente arriba, donde
# se ve el casco; lo demás va en tiras de tres horas (día, tarde y noche).
if os.path.exists(os.path.join(sys.argv[1], 'agua-0-dia.png')):
    def pieza(nombre):
        return Image.open(os.path.join(sys.argv[1], f'{nombre}.png')).convert('RGBA')

    HORAS3 = ('dia', 'tarde', 'noche')
    for h in HORAS3:
        for v in (0, 1):
            foto = pieza(f'agua-{v}-{h}').resize((640, 480), Image.LANCZOS)
            velo = Image.new('L', (1, 480))
            velo.putdata([round(255 * min(1, .8 + .2 * max(0, y - 70) / 60)) if v == 0 else 255 for y in range(480)])
            foto.putalpha(ImageChops.multiply(foto.getchannel('A'), velo.resize((640, 480))))
            foto.save(os.path.join(APP, f'foto-marea-{"atras" if v else "frente"}-{h}.webp'), quality=72, alpha_quality=80, method=6)
    for nombre, an, al, calidad in (('poste', 260, 800, 82), ('barca', 640, 466, 84), ('barca-navidad', 640, 466, 84), ('rincon', 480, 240, 80), ('pez', 132, 92, 82)):
        tira = Image.new('RGBA', (3 * an, al))
        for n, h in enumerate(HORAS3):
            tira.paste(pieza(f'{nombre}-{h}').resize((an, al), Image.LANCZOS), (n * an, 0))
        if nombre in ('rincon', 'pez'):  # están bajo el agua: toman un poco de su color
            for n, c in enumerate(('#0d6f8a', '#4a4488', '#173a72')):
                sitio = (n * an, 0, (n + 1) * an, al)
                parte = tira.crop(sitio)
                agua = Image.blend(parte.convert('RGB'), Image.new('RGB', parte.size, c), .3 if nombre == 'rincon' else .12).convert('RGBA')
                velo = parte.getchannel('A')
                if nombre == 'rincon':  # la arena se pierde hacia la derecha
                    orilla = Image.new('L', (an, 1))
                    orilla.putdata([round(255 * min(1, max(0, (an - x) / an - .02) / .34)) for x in range(an)])
                    velo = ImageChops.multiply(velo, orilla.resize((an, al)))
                agua.putalpha(velo)
                tira.paste(agua, sitio)
        tira.save(os.path.join(APP, f'foto-marea-{nombre}.webp'), quality=calidad, alpha_quality=92, method=6)
    for nombre, tamano in (('balde', (120, 148)), ('barquita', (216, 92))):
        pieza(nombre).resize(tamano, Image.LANCZOS).save(os.path.join(APP, f'foto-marea-{nombre}.webp'), quality=84, alpha_quality=92, method=6)
    print('el lago de «Resultado»')

# (575) Tu casa por dentro (sala.json y recuerdos.json, con `retratos.mjs`): la sala con cada campamento, a lo ancho y a lo alto, con la ventana
# transparente; y lo que deja cada meta, en una hoja por estante con los pies siempre a la misma altura.
for plano in ('ancha', 'alta'):
    for n in range(5):
        ruta = os.path.join(sys.argv[1], f'foto-sala-{plano}-{n}.png')
        if os.path.exists(ruta):
            Image.open(ruta).convert('RGBA').save(os.path.join(APP, f'foto-sala-{plano}-{n}.webp'), quality=74, alpha_quality=94, method=6)
            print('sala', plano, n)
RECUERDOS = (('pina brujula pajarera taza farol pan trompo ovillo guitarra buzon campana velero caracol pez salvavidas faro tren cabina botas catalejo maqueta', 7),
             ('globo camara radio marimba tambor reloj avion aerostato piscucha ancla cofre telescopio caballo planetario cohete moneda', 8))
for h, (cosas, cols) in enumerate(RECUERDOS):
    cosas = cosas.split()
    rutas = [os.path.join(sys.argv[1], f'recuerdo-{q}.png') for q in cosas]
    if not all(map(os.path.exists, rutas)):
        continue
    hoja = Image.new('RGBA', (cols * 220, -(-len(cosas) // cols) * 250))
    for i, ruta in enumerate(rutas):
        hoja.paste(Image.open(ruta).convert('RGBA').resize((220, 250), Image.LANCZOS), (i % cols * 220, i // cols * 250))
    hoja.save(os.path.join(APP, f'foto-recuerdos-{h}.webp'), quality=84, alpha_quality=94, method=6)
    print('recuerdos', h, hoja.size)
