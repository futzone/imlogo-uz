import type { IFAQ } from '@/types';

/**
 * Imlo Klaviatura (yangi alifbo klaviaturasi): /app/klaviatura sahifasi va /qollanma/klaviatura
 * uçun matnlar. Savol-javoblar sahifada körinadi va FAQPage tuzilmaviy ma'lumotiga ham şu
 * yerdan olinadi. Qoidalar imlo-klaviatura reposidagi dvijok bilan tekşirilgan.
 */
export const KLAVIATURA_VERSION = '1.0.0';

export const klaviaturaSeo = {
    title: 'Yangi alifbo klaviaturasi — Windows va macOS | Imlo Klaviatura',
    description:
        'Eski lotinça yozing — yangi özbek alifbosida çiqadi: sh → ş, ch → ç, o‘ → ö, g‘ → ğ. Bepul klaviatura: Windows va macOS, istalgan dasturda işlaydi, Is-hoq kabi istisnolarni biladi.',
    keywords: [
        'yangi alifbo klaviatura',
        'o‘zbek klaviatura',
        'yangi o‘zbek alifbosi',
        'ş ç ö ğ klaviatura',
        'uzbek keyboard',
        'uzbek latin keyboard windows',
        'uzbek keyboard mac',
        'o‘zbekcha klaviatura yuklab olish',
        'yangi lotin alifbosi',
        'Imlo Klaviatura',
    ],
};

/** Ögiriş qoidalari: sahifadagi jadval va qöllanma uçun. */
export const klaviaturaRules: { type: string; get: string; note: string }[] = [
    { type: 'sh', get: 'ş', note: 'shahar → şahar, SHAHAR → ŞAHAR' },
    { type: 'ch', get: 'ç', note: 'choy → çoy, ichdi → içdi' },
    { type: 'o‘  o\'  o`  o"', get: 'ö', note: 'o‘zbek → özbek' },
    { type: 'g‘  g\'  g`  g"', get: 'ğ', note: 'tog‘ → toğ, g`isht → ğişt' },
    { type: 'ma\'no', get: 'maʼno', note: 'tutuq belgisi ʼ ga aylanadi' },
];

export const klaviaturaHowTo = {
    name: 'Kompyuterda yangi özbek alifbosida yoziş',
    steps: [
        'imlogo.uz/app/klaviatura sahifasidan Windows yoki macOS uçun Imlo Klaviatura ni yuklab oling.',
        'Windows: ImloKlaviatura-Windows.exe ni işga tuşiring — tizim tepsisida kök «ş» belgisi paydo böladi.',
        'macOS: DMG içidagi Imlo Klaviatura ni ikki marta bosing — u özini örnatadi va yoqadi, menyu satrida «öz» körinadi.',
        'Istalgan dasturda odatdagidek eski lotinça yozing: sh, ch, o‘, g‘ özi ş, ç, ö, ğ ga aylanadi.',
        'Ögiriş kerak bölmagan joyda ögirişdan keyin darhol Backspace bosing — harflar qaytadi.',
    ],
};

export const klaviaturaFaqs: IFAQ[] = [
    {
        question: 'Imlo Klaviatura nima qiladi?',
        answer:
            'Siz odatdagidek eski lotin alifbosida yozasiz, klaviatura esa yozilayotgan sözni yangi alifboga ögiradi: sh → ş, ch → ç, o‘ → ö, g‘ → ğ. Alohida tugma yoki tartib örganiş shart emas — Telegram, brauzer, Word, Notes va boşqa istalgan dasturda işlaydi.',
    },
    {
        question: '«Ishoq», «ashob» kabi sözlarda s va h alohida qoladimi?',
        answer:
            'Ha. Is-hoq, as-hob, mus-haf kabi s va h alohida tovuş bölgan sözlar röyxati klaviatura içida bor — ular ishoq, ashob, mushaf bölib qoladi. Röyxatda yöq söz uçrasa, ş paydo bölgandan keyin darhol Backspace bosing yoki s‘h deb yozing — sh bölib qoladi.',
    },
    {
        question: 'Ögiriş kerak bölmasa nima qilaman?',
        answer:
            'Ögiriş bölgandan keyin darhol Backspace bosing: ş yana sh ga, ö yana o‘ ga qaytadi. Inglizça söz, kod yoki parol yozayotganda klaviaturani vaqtinça öçirib qöyiş ham mumkin (Windows: tepsidagi belgiga ikki marta bosiş; macOS: boşqa klaviaturaga ötiş).',
    },
    {
        question: 'Qoştirnoq (") bilan yozsam nima böladi?',
        answer:
            'Sözning oxiridagi tog" kabi yozuv ğ ga aylanadi, lekin "yo" kabi qoştirnoq içidagi sözlar tegilmaydi — qoştirnoq qoştirnoqligiça qoladi.',
    },
    {
        question: 'Klaviatura yozganlarimni biror joyga yuboradimi?',
        answer:
            'Yöq. Ögiriş butunlay kompyuteringizning özida bajariladi, ilova internetga ulanmaydi va heç narsa saqlamaydi. Parol maydonlarida macOS kiritiş usullarini özi öçirib qöyadi.',
    },
    {
        question: 'Telefon uçun ham bormi?',
        answer: 'Android va iOS klaviaturalari tayyorlanmoqda. Hozirça kompyuter uçun — Windows 10/11 va macOS 12 va undan yangi versiyalar.',
    },
];

export const klaviaturaContent = `
[Imlo Klaviatura](/app/klaviatura) — yangi özbek lotin alifbosida yoziş uçun bepul klaviatura. Siz odatdagidek **eski lotinça** yozasiz, u esa sözni **yangi alifboga** ögiradi: sh → ş, ch → ç, o‘ → ö, g‘ → ğ. Windows va macOS'da istalgan dasturda işlaydi.

## Ögiriş qoidalari

| Yozasiz | Çiqadi | Misol |
|---|---|---|
| sh | ş | shahar → şahar, SHAHAR → ŞAHAR |
| ch | ç | choy → çoy, ichdi → içdi |
| o‘, o', o\`, o" | ö | o‘zbek → özbek |
| g‘, g', g\`, g" | ğ | tog‘ → toğ, g\`isht → ğişt |
| ' (tutuq) | ʼ | ma'no → maʼno, she'r → şeʼr |

- **Istisnolar.** Is-hoq, as-hob, mus-haf kabi s va h alohida tovuş bölgan sözlar klaviaturaga ma'lum: *ishoq, ashob, mushaf* bölib qoladi.
- **Bekor qiliş.** Ögirişdan keyin **darhol Backspace** bossangiz, ögiriş bekor böladi: ş → sh. Röyxatda yöq istisno uçrasa ham şunday qilasiz.
- **sh ni majburan qoldiriş:** s'h deb yozing — sh çiqadi.
- **Qoştirnoq.** Söz oxiridagi tog" — toğ böladi, lekin "yo" kabi qoştirnoq içidagi sözlar tegilmaydi.

## Windows (10 va 11)

1. [Imlo Klaviatura sahifasidan](/app/klaviatura#yuklab-olish) **ImloKlaviatura-Windows.exe** ni yuklab oling. Bu bitta fayl, örnatiş shart emas.
2. Faylni doimiy papkaga (masalan, *Documents*) qöying va işga tuşiring.
3. *Windows protected your PC* oynasi çiqsa: **More info** → **Run anyway**. Ilova hali pullik kod imzosiga ega emas — bu xavfli degani emas.
4. Ekranning öng pastida, soat yonidagi tepsida kök **ş** belgisi paydo böladi — klaviatura yoqildi. Belgi körinmasa, **^** strelkasini bosing.

**Işlatiş:** belgiga **ikki marta bosiş** — ögirişni yoqiş/öçiriş (öçirilganda belgi kulrang). **Öng tugma** menyusida:

- *Ögiriş yoqilgan* — yoqiş/öçiriş;
- *Tutuq belgisi örniga oddiy '* — ma'no dagi ' ni ʼ ga aylantirmaslik;
- *Windows bilan birga işga tuşiş* — kompyuter yoqilganda özi işga tuşadi;
- *Çiqiş*.

**Öçiriş:** menyuda *Windows bilan birga işga tuşiş* ni öçiring, *Çiqiş* ni bosing va faylni öçirib taşlang.

## macOS (12 va undan yangi, Apple Silicon va Intel)

1. **ImloKlaviatura-macOS.dmg** ni yuklab oling va oçing.
2. Içidagi **Imlo Klaviatura** ni ikki marta bosing.
3. *“Imlo Klaviatura” cannot be opened* yoki *Apple could not verify…* çiqsa — **Done** ni bosing, so'ng Apple menyusi → **System Settings** → **Privacy & Security** → eng pastdagi **Open Anyway** ni bosing va parol yoki Touch ID bilan tasdiqlang.
4. *Imlo Klaviatura örnatildi ✓* xabari çiqadi — tamom. Tizimdan çiqib-kiriş shart emas.

Ilova özini \`~/Library/Input Methods\` ga köçiradi, kiritiş manbai sifatida yoqadi va tanlaydi. Menyu satrida **öz** belgisi paydo böladi.

**Klaviaturalar orasida ötiş:** menyu satridagi belgi (öz, A, РУ…) yoki **Ctrl + Probel**, yangi Mac'larda **🌐 (Fn)** tugmasi.

**Terminalda** (Terminal, iTerm, Ghostty…) yozilayotgan söz tagida qisqa çiziq turadi — terminallar kiritiş usuliga boşqa yöl qoldirmaydi. Probel bosilganda söz yakunlanadi.

**Yangilaş:** yangi DMG içidagi ilovani yana ikki marta bosing — eski versiya özi almaştiriladi.

**Öçiriş:** **System Settings** → **Keyboard** → **Text Input** → **Edit…** → *Imlo Klaviatura* ni tanlab **−** tugmasini bosing. Ilovaning özini öçiriş uçun Finder'da **Go → Go to Folder…** ga \`~/Library/Input Methods\` deb yozing va *Imlo Klaviatura* ni çiqindiga taşlang.

## Xavfsizlik

Ögiriş butunlay kompyuteringizda bajariladi: ilova internetga ulanmaydi, yozganlaringizni saqlamaydi va heç qayerga yubormaydi. Parol maydonlarida macOS kiritiş usullarini özi öçirib qöyadi.

## Savol-javoblar

${klaviaturaFaqs.map(faq => `### ${faq.question}\n\n${faq.answer}`).join('\n\n')}
`;
