"""Muestras de narrador con Qwen3-TTS VoiceDesign (Apache 2.0): cada voz se describe con palabras.
   Necesita torch (CPU), qwen-tts y el modelo Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign (4,3 GB).
   python -I narrador.py carpeta_del_modelo carpeta_de_salida"""
import json, sys, time
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel

modelo, sal = sys.argv[1:3]
torch.set_num_threads(4)
TEXTO = 'En el valle ya huele a Año Nuevo. La abuela dice que también huele a tamales. Y cuando huele así… ¡nadie se queda sin bailar!'
VOCES = {
    '1-abuelo': 'An elderly man, a warm and gentle grandfather telling a bedtime story. Deep, soft, unhurried voice with a smile in it. Latin American Spanish accent from Central America, never a Spain accent.',
    '2-narradora': 'A young adult woman, warm, cheerful and close, narrating a children\'s animated film. Clear, expressive, medium pace. Latin American Spanish accent, never a Spain accent.',
    '3-animado': 'A young man, energetic, playful and expressive, the narrator of a fun short social media video. Lively pace, big smile. Latin American Spanish accent, never a Spain accent.',
}
t = time.time()
m = Qwen3TTSModel.from_pretrained(modelo, device_map='cpu', dtype=torch.float32, attn_implementation='sdpa')
print('modelo cargado', round(time.time() - t), 's', flush=True)
for n, (id, como) in enumerate(VOCES.items()):
    torch.manual_seed(20261225 + n)
    t = time.time()
    w, sr = m.generate_voice_design(text=TEXTO, language='Spanish', instruct=como, max_new_tokens=400)
    sf.write(f'{sal}/narrador-{id}.wav', w[0], sr)
    print(id, round(len(w[0]) / sr, 1), 's de voz en', round(time.time() - t), 's', flush=True)
json.dump({'texto': TEXTO, 'voces': VOCES}, open(f'{sal}/voces.json', 'w'), ensure_ascii=False, indent=1)
