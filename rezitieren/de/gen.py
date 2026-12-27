import json, sys, subprocess, os, unicodedata
sys.path.insert(0, '/root/dl')
import degen
degen.init()
T = json.load(open('/root/rde/rde.json')); os.makedirs('/root/rde/out', exist_ok=True)
for k, t in T.items():
    s = unicodedata.normalize('NFC', ''.join(c for c in unicodedata.normalize('NFD', t) if unicodedata.category(c) != 'Mn'))
    sr = degen.V.config.sample_rate; pcm = b''
    for ch, pause in degen.chunks(degen.clean(s)):
        for a in degen.V.synthesize(ch, syn_config=degen.CFG): pcm += a.audio_int16_bytes
        pcm += b'\0\0' * int(sr * pause)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-18:TP=-1.5', '-ar', '22050', '-b:a', '48k', '/root/rde/out/%s.mp3' % k], input=pcm, check=True)
    print(k, round(len(pcm) / 2 / sr, 1))
