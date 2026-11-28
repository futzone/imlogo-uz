"""AI diktantlar: har bir diktantni erkak (m1) va ayol (f1) ovozida, gapma-gap o'qib, m4a ga yozadi.
python make_audio.py ai_dictations.json audio/"""
import json, re, subprocess, sys, time, unicodedata
from pathlib import Path
import numpy as np
from gapiring import Gapiring

SR = 24000
LEAD, GAP, TAIL = 0.6, 1.2, 1.0   # soniya: boshida, gaplar orasida, oxirida

def sentences(text):
    # Gap oxiri: . ! ? dan keyin bo'sh joy va katta harf / raqam / qo'shtirnoq.
    parts = re.split(r"(?<=[.!?])\s+(?=[A-ZO‘G‘«0-9])", text.strip())
    return [p for p in parts if p.strip()]

def slug(title):
    s = unicodedata.normalize("NFKD", title.lower().replace("‘", "").replace("’", ""))
    return re.sub(r"[^a-z0-9]+", "_", s.encode("ascii", "ignore").decode()).strip("_")

def main(manifest, out):
    out = Path(out); out.mkdir(exist_ok=True)
    items = json.load(open(manifest))
    tts = Gapiring("large", threads=6)
    silence = lambda sec: np.zeros(int(sec * SR), np.float32)
    for item in items:
        item["slug"] = slug(item["title"])
        for voice in ("m1", "f1"):
            target = out / f"{item['slug']}_{voice}.m4a"
            item[f"audio_{voice}"] = target.name
            if target.exists():
                continue
            t = time.time()
            pieces = [silence(LEAD)]
            for i, sentence in enumerate(sentences(item["text"])):
                if i: pieces.append(silence(GAP))
                pieces.append(tts.speak(sentence, voice=voice, role="operator", manner="dictation"))
            pieces.append(silence(TAIL))
            audio = np.clip(np.concatenate(pieces), -1, 1)
            # Ovoz balandligi tenglanadi (-16 LUFS), AAC mono 96 kbit/s — sayt va ilovada eshitiladi.
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                            "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "96k",
                            "-movflags", "+faststart", str(target)], input=audio.tobytes(), check=True)
            print(f"{target.name}: {len(audio)/SR:.1f} s ({time.time()-t:.1f} s)", flush=True)
    json.dump(items, open(out / "manifest.json", "w"), ensure_ascii=False, indent=1)

if __name__ == "__main__":
    main(*sys.argv[1:])
