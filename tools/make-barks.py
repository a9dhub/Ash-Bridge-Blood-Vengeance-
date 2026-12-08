# Generates game/voices/barks/*.mp3 with the free Kokoro-82M voice model (onnx-community/Kokoro-82M-v1.0-ONNX on Hugging Face).
# Needs: pip install kokoro-onnx soundfile; model.onnx (onnx/model_quantized.onnx) and voices.npz built from the voices/*.bin files; ffmpeg.
# Edit BARKS to change the lines, then run it from the folder holding model.onnx and voices.npz.
import numpy as np, soundfile as sf, subprocess, os, json, sys
from kokoro_onnx import Kokoro
BARKS = {
  'spot':   ["There he is!", "Contact! Contact!", "It's Bridge! Light him up!", "Over here!", "Hey! You!", "Bridge is here! Get him!"],
  'fight':  ["Flank him!", "Pin him down!", "Move, move!", "Keep firing!", "Go left! Go left!", "Push up!", "Cover me!", "Don't let him reach the door!"],
  'reload': ["Reloading!", "Changing mags! Cover me!"],
  'down':   ["Man down!", "We lost one!", "He got Tony!", "Watch it, he's good!"],
  'hurt':   ["Argh!", "I'm hit!", "Ugh!"],
  'lost':   ["Where'd he go?", "Anyone see him?", "Check the corners."],
  'cover':  ["Come out, Bridge!", "You can't hide forever!"],
  'win':    ["Bridge is down.", "Mister Vane sends his regards."],
}
ACTORS = { 'a': ('am_fenrir', 1.12), 'b': ('am_onyx', 1.05), 'c': ('bm_lewis', 1.08) }
k = Kokoro('model.onnx', 'voices.npz'); out = '/home/user/Ash-Bridge-Blood-Vengeance-/game/voices/barks'; os.makedirs(out, exist_ok=True)
manifest = {}
for cat, lines in BARKS.items():
  manifest[cat] = len(lines)
  for i, text in enumerate(lines):
    for actor, (voice, speed) in ACTORS.items():
      a, sr = k.create(text, voice=voice, speed=speed, lang='en-gb' if voice.startswith('b') else 'en-us')
      wav = f'tmp_{cat}{i}{actor}.wav'; sf.write(wav, a, sr)
      dst = f'{out}/{cat}{i}{actor}.mp3'
      subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af',
        'silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=-1:stop_threshold=-45dB:stop_duration=0.15,loudnorm=I=-15:TP=-1.5:LRA=7,highpass=f=90',
        '-ac', '1', '-ar', '22050', '-b:a', '48k', dst], check=True)
      os.remove(wav)
json.dump({'cats': manifest, 'actors': list(ACTORS)}, open(f'{out}/barks.json', 'w'))
print('done', sum(manifest.values()) * 3, 'clips')
