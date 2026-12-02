import type { IFAQ } from '@/types';

/** Maqola oxiridagi savol-javoblar: matnda ham körinadi, FAQPage ma'lumotiga ham şu yerdan olinadi. */
export const matndanNutqqaFaqs: IFAQ[] = [
    {
        question: 'TTS va STT ning farqi nima?',
        answer: 'TTS (text to speech, matndan nutqqa) yozilgan matnni ovoz qilib öqib beradi. STT (speech to text, nutqdan matnga) esa aksinça: gapirilgan nutqni eşitib, uni matn qilib yozadi. Biri “gapiradi”, ikkinçisi “eşitadi”.',
    },
    {
        question: 'Imlo Goʼda ovozni matnga aylantiriş (STT) bormi?',
        answer: 'Yöq. Imlo Goʼda faqat matnni ovozga aylantiriş (TTS) bor — Gapiring bölimi. Diktant bölimi nutqni tanimaydi: u yerda audioni siz eşitasiz va matnni özingiz yozasiz, sayt esa yozganingizni asl matn bilan solişirib xatolarni körsatadi.',
    },
    {
        question: 'Özbekça matnni bepul ovozga aylantirsa böladimi?',
        answer: 'Ha. Gapiring (imlogo.uz/app/gapiring) bepul işlaydi: brauzerda yoki macOS, Windows va Android ilovasida. Matn serverga yuborilmaydi — ovoz qurilmaning özida yaratiladi.',
    },
    {
        question: 'Kirill yozuvidagi matnni ham ovozga aylantirsa böladimi?',
        answer: 'Ha. Gapiring kirill, amaldagi lotin va yangi alifbodagi matnni qabul qiladi va öqişdan oldin avtomatik lotinga ögiradi.',
    },
];

export const matndanNutqqaContent = `
Özbek tilida ovoz bilan işlaydigan texnologiyalar ikki yönalişda boradi: **matndan nutqqa** (yozilgan matnni ovoz qilib öqiş) va **nutqdan matnga** (gapirilganini yozib oliş). Inglizça ular **TTS** — *text to speech* va **STT** — *speech to text* deyiladi. Bu maqolada ikkalasi nima ekani, qayerda kerak bölişi va özbek tili uçun qanday vositalar borligi haqida.

> Qisqaça: Imlo Goʼda **matnni ovozga aylantiriş (TTS)** bor — [Gapiring](/app/gapiring). **Ovozni matnga aylantiriş (STT)** imkoniyati Imlo Goʼda **yöq**.

## Matndan nutqqa (TTS) nima

TTS dasturi matnni oladi va uni inson ovoziga öxşaş audio qilib öqib beradi. Zamonaviy TTS neyron tarmoqlarga asoslangan: model köp soatlik yozib olingan nutqdan örganadi va urğu, ohang, pauzalarni özi tanlaydi.

Qayerda işlatiladi:

- **Kitob va maqolalarni tinglaş** — köz çarçamaydi, yöl yurganda ham tinglasa böladi.
- **Körişi zaif foydalanuvçilar** uçun matnni ovozli öqiş.
- **Video, podkast va reklama** uçun ovoz (diktor) tayyorlaş.
- **Call-markaz va yordamçi botlar** — avtomatik javoblar.
- **Til örganiş** — sözlarning talaffuzini eşitib köriş.

Özbek tilida TTS uçun qiyin joylar: raqam va sanalarni töğri öqiş (*2026-yil* → “ikki ming yigirma oltinçi yil”), qisqartmalar (*BMT*, *AQSH*), kirill va lotin aralaş matn hamda tutuq belgisi (*sanʼat*, *taʼlim*).

## Nutqdan matnga (STT) nima

STT dasturi (nutqni tanib oliş, *speech recognition*) audio yoki mikrofondagi gapni eşitadi va uni matn qilib yozadi. U ovozli xabarlarni matnga ögiriş, intervyu va yiğilişlarni yozib oliş, video uçun subtitr tayyorlaş hamda ovozli buyruqlar uçun kerak böladi.

Özbek tilida STT uçun qiyin joylar: şevalar, rus va özbek sözlari aralaş gapiriş, şovqinli yozuvlar va bir xil eşitiladigan, lekin har xil yoziladigan sözlar.

## TTS va STT farqi

| | Matndan nutqqa (TTS) | Nutqdan matnga (STT) |
|---|---|---|
| Kiriş | matn | ovoz, audio fayl |
| Çiqiş | ovoz (audio) | matn |
| Inglizça | text to speech | speech to text, speech recognition |
| Misol | kitobni ovoz çiqarib öqib beriş | ovozli xabarni matnga ögiriş |
| Imlo Goʼda | **bor** — [Gapiring](/app/gapiring) | **yöq** |

## Imlo Go nimani taklif qiladi

**[Gapiring](/app/gapiring)** — özbekça matnni ovozga aylantiradi:

- bepul, töğridan-töğri brauzerda işlaydi, matn hech qayerga yuborilmaydi;
- lotin, kirill va yangi alifbo (Ş, Ç, Ö, Ğ) dagi matn;
- raqam, sana, vaqt, telefon raqami va qisqartmalar avtomatik sözga aylanadi;
- ayol va erkak ovozi, rol, uslub va temp, pauza va kulgi teglari;
- audioni WAV qilib yuklab oliş;
- macOS, Windows va Android ilovalari, AI agentlar uçun MCP server.

Qanday işlatiş — [Gapiring qöllanmasida](/qollanma/gapiring).

**[Diktant](/app)** — bu STT emas. Diktantda audio matnni **siz** tinglaysiz va yozasiz, Imlo Go esa yozganingizni asl matn bilan solişirib, imlo xatolarini körsatadi. Bu nutqni avtomatik tanib oliş emas, imlo maşqi.

## Özbek tili uçun boşqa vositalar

Quyidagilar — misol tariqasida, Imlo Go bilan boğliq emas. Imkoniyat va narxlar özgarib turadi, işlatişdan oldin rasmiy saytidan tekşiring.

| Vosita | TTS | STT | Izoh |
|---|---|---|---|
| Gapiring (Imlo Go) | ha | yöq | bepul, qurilmaning özida işlaydi |
| OpenAI Whisper | yöq | ha | oçiq model, özbek tilini ham taniydi; sifati yozuvga qarab farq qiladi |
| Google Cloud Speech-to-Text | yöq | ha | bulutli xizmat, özbek tili (uz-UZ) bor |
| Microsoft Azure Speech | ha | ha | bulutli xizmat, özbekça ovozlar bor |

## Atamalar uç yozuvda

Bir xil narsa turli yozuvda turliça yoziladi — qidirganda ham, matn yozganda ham foydali:

| Yangi alifbo | Amaldagi lotin | Kirill | Rusça |
|---|---|---|---|
| matndan nutqqa | matndan nutqqa | матндан нутққа | синтез речи |
| matnni ovozga aylantiriş | matnni ovozga aylantirish | матнни овозга айлантириш | озвучка текста |
| nutqdan matnga | nutqdan matnga | нутқдан матнга | распознавание речи |
| ovozni matnga aylantiriş | ovozni matnga aylantirish | овозни матнга айлантириш | перевод голоса в текст |

Matnni bir yozuvdan boşqasiga ögiriş uçun — [Translator](/app/translator).

## Savol-javoblar

${matndanNutqqaFaqs.map(f => `**${f.question}**\n\n${f.answer}`).join('\n\n')}
`;
