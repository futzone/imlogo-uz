/** "Brauzerda işlatiş" qadamlari — HowTo tuzilmaviy ma'lumoti uçun (matndagi röyxat bilan bir xil). */
export const gapiringHowTo = {
    name: 'Özbekça matnni brauzerda ovozga aylantiriş',
    steps: [
        'Gapiring sahifasini (imlogo.uz/app/gapiring) oçing va «Modelni yuklaş» tugmasini bosing — model (taxminan 118 MB) bir marta yuklanadi va brauzerda saqlanadi.',
        'Matnni kiriting yoki namunalardan birini tanlang: lotin, kirill yoki yangi alifboda.',
        'Ovoz (Malika yoki Jasur), rol, uslub va tempni tanlang.',
        '«Ovozga aylantiriş» ni bosing — audio yaratiliş bilan bir vaqtda çalinadi.',
        'Tayyor audioni tölqin ustida bosib istalgan joyidan tinglang va «WAV yuklab oliş» bilan saqlang.',
    ],
};

export const gapiringContent = `
[Gapiring](/app/gapiring) özbekça matnni tabiiy ovozga aylantiradi — matndan nutqqa, inglizça *text to speech* (TTS). TTS va STT farqi haqida — [alohida maqolada](/qollanma/matndan-nutqqa). U Gapi jamoasining **Gapiring v2** modeli asosida işlaydi: lotin, kirill va yangi alifbodagi matnni öqiydi, raqam va sanalarni özi sözga aylantiradi, rol va uslubni tanlaş mumkin.

> Gapiring by Gapi, an adaptation of Kyutai Pocket TTS — model [Hugging Face'da](https://huggingface.co/islomov/gapi-uz-gapiring-v2), litsenziya CC BY 4.0. Bu ilova Gapi jamoasi ruxsati bilan qilingan **mustaqil, notijorat** loyiha; Gapi'ning rasmiy mahsuloti emas. Gapi saytidagi pullik cloud API boşqa xizmat.

## Qayerda işlatiş mumkin

| | Brauzer (sayt) | Kompyuter ilovasi (macOS, Windows) | Android ilovasi |
|---|---|---|---|
| Örnatiş | kerak emas | DMG / örnatuvçi | APK |
| Modellar | Edge (118 MB) | Edge, Large, Large Pro | Edge, Large |
| Internetsiz | model yuklangandan keyin | ha | ha |
| Tarix, fayllar | WAV yuklab oliş | töliq tarix, papkada saqlaş | töliq tarix |
| AI agentlar (MCP) | yöq | ha | yöq |

Uçala variantda ham ovoz **qurilmangizning özida** yaratiladi — matn hech qanday serverga yuborilmaydi.

## Brauzerda işlatiş

1. [Gapiring sahifasini](/app/gapiring) oçing va **Modelni yuklaş** tugmasini bosing. Model (taxminan 118 MB) bir marta yuklanadi va brauzerda saqlanadi; keyingi safar darhol işga tuşadi.
2. Matnni kiriting yoki **Namuna** tugmalaridan birini tanlang.
3. Ovoz (Malika yoki Jasur), rol, uslub va tempni tanlang.
4. **Ovozga aylantiriş** ni bosing — audio yaratiliş bilan bir vaqtda çalinadi.
5. Tayyor audioni tölqin ustida bosib yoki surib istalgan joyidan tinglaysiz, **WAV yuklab oliş** bilan saqlaysiz.

Modelni öçirmoqçi bölsangiz — model kartasidagi **Öçiriş** tugmasi. Brauzer WebAssembly (WASM) orqali işlaydi; Chrome, Edge, Firefox va Safari'ning yangi versiyalari mos.

## Ilovani örnatiş

Ilovalarni [Gapiring sahifasidagi](/app/gapiring#yuklab-olish) tugmalar orqali yuklab olasiz. Ilovalar hali pullik kod imzosiga ega emas, şuning uçun operatsion tizim birinçi örnatişda ogohlantiradi. Bu xavfli degani emas — quyidagiça bir marta ruxsat berasiz.

### macOS (13.3 va undan yangi)

1. DMG faylni oçing va **Gapiring** ni **Applications** papkasiga torting.
2. Gapiring'ni oçib köring — *“Gapiring” cannot be opened* yoki *Apple could not verify…* degan oyna çiqadi, **Done** ni bosing.
3. Apple menyusi → **System Settings** → **Privacy & Security** → eng pastga tuşing.
4. *“Gapiring” was blocked…* yonidagi **Open Anyway** ni bosing va parol yoki Touch ID bilan tasdiqlang.

Tezroq yöl — **Terminal** da bitta buyruq:

\`\`\`
xattr -dr com.apple.quarantine /Applications/Gapiring.app
\`\`\`

macOS 14 va eskiroq versiyalarda Finder'da ilova ustiga öng tugma → **Open** → **Open** ham yetarli.

### Windows 10 / 11

1. **Gapiring-Windows-Setup.exe** ni işga tuşiring.
2. *Windows protected your PC* (*Система Windows защитила ваш компьютер*) oynasida **More info** (*Подробнее*) ni bosing.
3. **Run anyway** (*Выполнить в любом случае*) tugmasini bosing va örnatişni davom ettiring.

Brauzer faylni “kam yuklab olinadi” deb ogohlantirsa, yuklamalar röyxatida **…** → **Keep** ni tanlang.

### Android

1. **Gapiring-Android.apk** ni oçing.
2. *Install unknown apps* sörovida **Settings** → brauzeringiz uçun **Allow from this source** ni yoqing.
3. **Install** ni bosing. Play Protect ogohlantirsa — **More details** → **Install anyway**.

APK zamonaviy 64-bit (arm64) telefonlar uçun.

## Modellar

| Model | Hajmi | Kimga |
|---|---|---|
| **Edge** (int8) | 118 MB | telefonlar, 6 GB dan kam RAM, brauzer |
| **Large** (int8) | 346 MB | zamonaviy kompyuterlar — ilova odatda şuni tavsiya qiladi |
| **Large Pro** (fp32) | 1,3 GB | eng yuqori sifat, kuçli kompyuterlar (“High performance”) |

Ilova birinçi oçilganda qurilmangizni (RAM, protsessor, böş joy) tekşiradi va mos modelni tavsiya qiladi; boşqalarini ham yuklaş mumkin, ular **High performance** deb belgilanadi. Modellar **Modellar** bölimida almaştiriladi va öçiriladi.

## Studio: matn, rol va uslub

- **Yozuv.** Lotin, kirill va yangi alifbo (Ş Ç Ö Ğ) — hammasi avtomatik amaldagi lotinga ögirilib öqiladi.
- **Raqamlar avtomatik sözga aylanadi:** 14:30 → “ön tört u öttiz”, 12.03.2026 → “ön ikkinçi mart ikki ming yigirma oltinçi yil”, +998 90 123 45 67, 25%, 1 250 000 söm, -5°C, 1939–1945-yillar, XXI asr, BMT, AQSH va h.k.
- **Rollar:** Yordamçi, Rasmiy yordamçi, Operator, Hikoyaçi (uzun matnlar, janrlar: kitob, maqola, yangiliklar, ertak), Hissiyotli (ğazablangan, xafa, hazilkaş, keksa va boşqalar).
- **Temp:** sekin yoki tez — faqat ayrim uslublarda (neytral, iliq, quvnoq, xotirjam; operatorda işontiruvçi ham).
- **Ovoz teglari:** **Pauza**, **Nafas**, **Kulgi**, **Xörsiniş** tugmalari matnga \`[pause]\`, \`[breath]\`, \`[laugh]\`, \`[sigh]\` teglarini qöşadi.
- Uzun matn gaplar böyiça bölaklab öqiladi.

## Tarix va fayllar (ilovada)

Har bir audio **Tarix** bölimida saqlanadi: Telegramdagi kabi tölqinli pleyer (bosib yoki surib oldinga-orqaga), WAV saqlaş, papkada körsatiş, öçiriş va **Barçasini tozalaş**. Fayllar kompyuterda *Documents/Gapiring* papkasida turadi. **Sozlamalar** da yozuv (lotin/kirill), mavzu (qoronği/yoruğ) va keşni tozalaş bor.

## AI agentlar uçun (MCP)

Kompyuter ilovasi oçiq turganda \`http://127.0.0.1:8765/mcp\` manzilida MCP server işlaydi (faqat şu kompyuterdan ulaniş mumkin). Agentga uçta tool beriladi:

| Tool | Vazifasi |
|---|---|
| \`speak_aloud\` | matnni kompyuter karnayidan aytib beradi |
| \`synthesize_speech\` | WAV fayl yaratadi va yölini qaytaradi |
| \`list_voices_and_styles\` | ovozlar, rollar va uslublar röyxati |

Claude Code:

\`\`\`
claude mcp add --transport http gapiring http://127.0.0.1:8765/mcp
\`\`\`

Claude Desktop, Cursor, VS Code va Codex sozlamalari ilovaning **AI ulaniş** bölimida tayyor holda beriladi.

REST API ham bor:

\`\`\`
curl http://127.0.0.1:8765/v1/audio/speech \\
  -H 'content-type: application/json' \\
  -d '{"input": "Assalomu alaykum!", "voice": "f1", "role": "assistant", "manner": "warm"}' \\
  -o salom.wav
\`\`\`

## Muammolar va savollar

**Model yuklanmayapti (brauzer).** Internet aloqasini va brauzerda kamida 300 MB böş joy borligini tekşiring; inkognito rejimda model saqlanmasligi mumkin. Sahifani yangilab, **Modelni yuklaş** ni qayta bosing — yuklangan fayllar qayta yuklanmaydi.

**Brauzerda sekin işlayapti.** Brauzer varianti Edge modelida va odatda bitta oqimda işlaydi. Tezroq va sifatliroq ovoz uçun kompyuter ilovasini örnating.

**macOS “ilova buzilgan” (is damaged) deyapti.** Bu ham imzo bilan boğliq: yuqoridagi \`xattr\` buyrugini bajaring.

**Ovozda xato öqilgan söz bor.** Sözni boşqaça yozib köring (masalan, qisqartmani töliq yozing) yoki [murojaat qoldiring](/app).

**Bepulmi?** Ha. Gapiring modeli oçiq va bepul; ilova ham bepul va notijorat. Faqat Gapi saytidagi cloud API pullik — bu ilovaga aloqasi yöq.
`;
