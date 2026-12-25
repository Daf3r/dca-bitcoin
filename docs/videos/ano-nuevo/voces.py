"""Las voces de los osos: Kokoro (Apache 2.0) en español latino, con el tono subido para que suenen a osito.
   python -I voces.py guion.json carpeta_del_modelo carpeta_de_salida"""
import json, subprocess, sys
import soundfile as sf
from kokoro_onnx import Kokoro

guion, modelo, sal = sys.argv[1:4]
k = Kokoro(f'{modelo}/kokoro-v1.0.onnx', f'{modelo}/voices-v1.0.bin')
for l in json.load(open(guion, encoding='utf-8')):
    a, sr = k.create(l['dice'], voice=l['voz'], speed=l['ritmo'] / l['tono'] ** 0.35, lang='es-419')
    crudo = f"{sal}/voz{l['id']}-crudo.wav"
    sf.write(crudo, a, sr)
    p = l['tono']
    filtro = (f'asetrate={int(sr * p)},aresample=48000,atempo={1 / p ** 0.65:.4f},'
              'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
              'highpass=f=130,equalizer=f=3200:t=q:w=1.2:g=2,acompressor=threshold=-20dB:ratio=3:attack=5:release=90,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000')
    fin = f"{sal}/voz{l['id']}.wav"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', crudo, '-af', filtro, '-ac', '1', fin], check=True)
    d = sf.info(fin).duration
    print(l['id'], l['quien'], round(d, 2), 's')
