# AI diktantlar

`ai_dictations.json` — `sources/diktantlar/` dagi to'plamlardan olingan 27 ta matn
(har bir sinf/yosh guruhiga 3 tadan). `make_audio.py` ularni Gapiring TTS
(https://gapi.uz, `pip install gapiring`, model CC BY 4.0) bilan erkak (`m1`) va
ayol (`f1`) ovozida, `dictation` ohangida, gapma-gap 1.2 s pauza bilan o'qib,
`.m4a` qiladi va `manifest.json` yozadi:

    python3.12 -m venv venv && venv/bin/pip install gapiring
    venv/bin/python make_audio.py ai_dictations.json audio/

`audio/` papkasini serverda `/opt/pocketbase/ai_dictations` ga qo'yib, PocketBase
qayta ishga tushirilsa, `pb_migrations/1793160000_ai_dictations.js` diktantlarni
import qiladi (bor bo'lsa, qayta qo'shmaydi).
