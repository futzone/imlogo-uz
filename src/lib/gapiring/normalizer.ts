/**
 * Gapiring uchun özbekça matn normalizatori: sintezdan oldin doim işlaydi.
 *
 *  1. Yozuv: kirill va yangi lotin (ş ç ö ğ) → amaldagi lotin (sayt transliteratori orqali).
 *  2. Tozalaş: apostroflar, markdown, emoji.
 *  3. Raqamlar sözga: telefon, sana, versiya, vaqt, pul, foiz, birliklar, oraliqlar, rim raqamlari,
 *     tartib sonlar, kasrlar, butun sonlar; qisqartmalar va belgilar.
 *
 * Imlo Go Flutter repo'sidagi gapiring/core/lib/src/normalizer.dart ning aynan nusxasi (qoidalar va tartib bir xil);
 * birini özgartirsangiz, ikkinçisini ham yangilang. Tekşiruv: `node scripts/gapiring-test.ts`.
 */
import { transliterate, type Lexicon } from '../translit/core';

// ---------------- numbers ----------------
// tsconfig ES2020 dan past maqsadni nazarda tutadi: BigInt literal (0n) örniga BigInt(0).
const B0 = BigInt(0),
    B1000 = BigInt(1000);
const ONES = ['', 'bir', 'ikki', 'uch', "to'rt", 'besh', 'olti', 'yetti', 'sakkiz', "to'qqiz"];
const TENS = ['', "o'n", 'yigirma', "o'ttiz", 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', "to'qson"];
const SCALES = ['', 'ming', 'million', 'milliard', 'trillion', 'kvadrillion'];

const under1000 = (n: number): string[] => {
    const parts: string[] = [];
    const h = Math.floor(n / 100),
        rest = n % 100;
    if (h > 0) {
        if (h > 1) parts.push(ONES[h]);
        parts.push('yuz');
    }
    if (Math.floor(rest / 10) > 0) parts.push(TENS[Math.floor(rest / 10)]);
    if (rest % 10 > 0) parts.push(ONES[rest % 10]);
    return parts;
};

/** 2026 → "ikki ming yigirma olti" */
export const numberToWords = (n: bigint): string => {
    if (n === B0) return 'nol';
    if (n < B0) return `minus ${numberToWords(-n)}`;
    const groups: string[] = [];
    let scale = 0;
    let x = n;
    while (x > B0) {
        const g = Number(x % B1000);
        x = x / B1000;
        if (g > 0) {
            if (scale >= SCALES.length) return digitsToWords(n.toString());
            const parts = scale === 1 && g === 1 ? [] : under1000(g);
            if (SCALES[scale]) parts.push(SCALES[scale]);
            groups.push(parts.join(' '));
        }
        scale++;
    }
    return groups.reverse().join(' ');
};

export const cardinal = (n: number): string => numberToWords(BigInt(n));
const card = (digits: string): string => numberToWords(BigInt(digits));
export const digitsToWords = (d: string): string =>
    d
        .split('')
        .map(c => (c === '0' ? 'nol' : ONES[Number(c)]))
        .join(' ');

/** 3 → "uchinchi", 20 → "yigirmanchi" */
export const ordinal = (n: number): string => {
    const w = cardinal(n);
    return /[aeiou]$/.test(w) ? `${w}nchi` : `${w}inchi`;
};

/** 1000–1999 yillar "bir ming" bilan öqiladi (Gapiring frontend'i kabi). */
const ordDigits = (d: string): string => {
    const n = Number(d);
    const w = ordinal(n);
    return n >= 1000 && n < 2000 ? `bir ${w}` : w;
};

const decimal = (whole: string, frac: string): string => {
    const denom = frac.length === 1 ? "o'ndan" : frac.length === 2 ? 'yuzdan' : frac.length === 3 ? 'mingdan' : null;
    const w = card(whole.replace(/\D/g, ''));
    if (denom === null) return `${w} butun ${digitsToWords(frac)}`;
    return `${w} butun ${denom} ${card(frac)}`;
};

// ---------------- dates, times, phones ----------------
const MONTHS = ['', 'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const MONTH_INPUT = [
    'yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust',
    'sentyabr', 'sentabr', 'oktyabr', 'oktabr', 'noyabr', 'dekabr',
];

const date = (d: number, m: number, y: number) => `${ordinal(d)} ${MONTHS[m]} ${ordDigits(String(y))} yil`;
const validDate = (d: number, m: number) => d >= 1 && d <= 31 && m >= 1 && m <= 12;

/** 14:30 → "o'n to'rt u o'ttiz", 09:05 → "to'qqiz u nol besh" */
const time = (h: number, m: number): string => {
    const hw = cardinal(h);
    const conn = /[aeiou]$/.test(hw) ? 'yu' : 'u';
    const mw = m === 0 ? 'nol nol' : m < 10 ? `nol ${ONES[m]}` : cardinal(m);
    return `${hw} ${conn} ${mw}`;
};

const chunk = (c: string): string => {
    if (!c) return '';
    if (/^0+$/.test(c)) return Array(c.length).fill('nol').join(' ');
    if (c.length >= 2 && c.startsWith('0')) return `nol ${chunk(c.slice(1))}`;
    return card(c);
};

const OPERATORS = new Set(['20', '33', '50', '55', '61', '62', '65', '66', '67', '69', '70', '71', '72', '73', '74', '75',
    '76', '77', '78', '79', '88', '90', '91', '93', '94', '95', '97', '98', '99']);

const phone = (raw: string): string | null => {
    const digits = raw.replace(/\D/g, '');
    const plus = raw.trimStart().startsWith('+');
    const parts: string[] = [];
    let local: string;
    if (digits.length === 12 && digits.startsWith('998')) {
        parts.push(plus ? "plyus to'qqiz yuz to'qson sakkiz" : "to'qqiz yuz to'qson sakkiz");
        local = digits.slice(3);
    } else if (!plus && digits.length === 9 && OPERATORS.has(digits.slice(0, 2))) {
        local = digits;
    } else if (plus && digits.length >= 8) {
        const groups = Array.from(raw.matchAll(/\d+/g), m => chunk(m[0]));
        return `plyus ${groups.join(', ')}`;
    } else {
        return null;
    }
    parts.push(chunk(local.slice(0, 2)), chunk(local.slice(2, 5)), chunk(local.slice(5, 7)), chunk(local.slice(7, 9)));
    return parts.join(', ');
};

// ---------------- Roman numerals ----------------
const roman = (s: string): number | null => {
    const v: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
    let total = 0;
    for (let i = 0; i < s.length; i++) {
        const a = v[s[i]],
            b = i + 1 < s.length ? v[s[i + 1]] : 0;
        if (a === undefined) return null;
        total += a < b ? -a : a;
    }
    return total > 0 && total < 4000 ? total : null;
};

// ---------------- units, money, abbreviations ----------------
const UNITS: Record<string, string> = {
    'km/soat': 'kilometr soat', 'km/s': 'kilometr soniya', 'm/s': 'metr soniya', 'km²': 'kvadrat kilometr',
    'm²': 'kvadrat metr', 'm³': 'kub metr', 'kv.m': 'kvadrat metr', kg: 'kilogramm', gr: 'gramm', g: 'gramm',
    mg: 'milligramm', t: 'tonna', km: 'kilometr', m: 'metr', sm: 'santimetr', mm: 'millimetr',
    l: 'litr', ml: 'millilitr', kb: 'kilobayt', mb: 'megabayt', gb: 'gigabayt', tb: 'terabayt',
    kvt: 'kilovatt', vt: 'vatt', mvt: 'megavatt', ghz: 'gigagers', mhz: 'megagers', hz: 'gers',
    '°c': 'daraja', '°': 'daraja', ta: 'ta',
};

const CURRENCY_WORDS: Record<string, string> = {
    $: 'dollar', usd: 'dollar', '€': 'yevro', eur: 'yevro', '₽': 'rubl', rub: 'rubl', '£': 'funt',
    "so'm": "so'm", sum: "so'm", uzs: "so'm",
};
const SUBUNITS: Record<string, string> = { dollar: 'sent', yevro: 'sent', rubl: 'kopek', funt: 'pens', "so'm": 'tiyin' };

const ABBREVIATIONS: [string, string][] = [
    ["O'zR", "O'zbekiston Respublikasi"],
    ['BMT', 'Birlashgan Millatlar Tashkiloti'],
    ['AQSH', "Amerika Qo'shma Shtatlari"],
    ['AQSh', "Amerika Qo'shma Shtatlari"],
    ['MDH', "Mustaqil Davlatlar Hamdo'stligi"],
    ['va h.k.', 'va hokazo'],
    ['h.k.', 'hokazo'],
    ['mln', 'million'],
    ['mlrd', 'milliard'],
    ['ming.', 'ming'],
    ['y.', 'yil'],
    ['yy.', 'yillar'],
    ['sh.', 'shahri'],
    ['tel.', 'telefon'],
];

const SYMBOLS: [string, string][] = [
    ['%', ' foiz '], ['&', ' va '], ['+', ' plyus '], ['=', ' teng '], ['№', ' raqam '], ['#', ' raqam '],
    ['>', ' katta '], ['<', ' kichik '], ['~', ' taxminan '], ['@', ' kuchukcha '],
];

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

// ---------------- pipeline ----------------
const INT = '(?:\\d{1,3}(?:[ \\u00a0\\u202f]\\d{3})+(?!\\d)|\\d+)';
const NUM = `${INT}(?:[.,]\\d+)?`;

const words = (s: string): string => {
    const m = new RegExp(`^(${INT})(?:[.,](\\d+))?$`, 'u').exec(s.trim())!;
    const whole = m[1].replace(/\D/g, '');
    return m[2] === undefined ? card(whole) : decimal(whole, m[2]);
};

const money = (amount: string, cur: string, scale?: string): string => {
    const m = new RegExp(`^(${INT})(?:[.,](\\d+))?$`, 'u').exec(amount.trim())!;
    const whole = m[1].replace(/\D/g, '');
    const frac = m[2];
    const s = scale?.toLowerCase();
    const sc = s === 'mln' || s === 'million' ? ' million' : s === 'mlrd' || s === 'milliard' ? ' milliard' : s === 'ming' ? ' ming' : '';
    if (sc) {
        const base = frac === undefined ? card(whole) : decimal(whole, frac);
        return `${base}${sc} ${cur}`;
    }
    let w = `${card(whole)} ${cur}`;
    if (frac !== undefined) {
        const cents = Number(frac.padEnd(2, '0').slice(0, 2));
        if (cents > 0) w += ` ${cardinal(cents)} ${SUBUNITS[cur] ?? ''}`.trimEnd();
    }
    return w;
};

/** Lotin yozuvidagi matnda raqamlar va h.k.ni sözga aylantiradi. */
export const verbalize = (text: string): string => {
    let t = text;
    // Dart'dagi replaceAllMapped: guruh topilmasa undefined, topilsa satr.
    const sub = (pattern: string, f: (m: (string | undefined)[]) => string, caseSensitive = true) => {
        // replace() chaqiruvi: (topilma, g1..gn, offset, satr) — nomli guruhlar yöq.
        t = t.replace(new RegExp(pattern, caseSensitive ? 'gu' : 'giu'), (...args) => f(args.slice(0, -2)));
    };

    sub("(?<![\\w'])(\\d+)-(?:inchi|nchi|chi)(?!\\w)", m => ordDigits(m[1]!));
    sub(
        '(?<![\\w+])(\\+\\s*\\d[\\d\\s\\(\\)\\-]{7,}\\d|(?<!\\d)998[\\d\\s\\(\\)\\-]{8,}\\d|(?<!\\d)\\(?\\d{2}\\)?[\\s\\-]?\\d{3}[\\s\\-]?\\d{2}[\\s\\-]?\\d{2})(?!\\d)',
        m => phone(m[0]!) ?? m[0]!
    );
    sub('(?<![\\w.])(\\d{1,2})([./])(\\d{1,2})\\2(\\d{4})(?![\\w])', m => {
        const d = Number(m[1]),
            mo = Number(m[3]),
            y = Number(m[4]);
        return validDate(d, mo) ? date(d, mo, y) : m[0]!;
    });
    sub('(?<![\\w])(\\d{4})-(\\d{2})-(\\d{2})(?![\\w])', m => {
        const y = Number(m[1]),
            mo = Number(m[2]),
            d = Number(m[3]);
        return validDate(d, mo) ? date(d, mo, y) : m[0]!;
    });
    sub("(?<![\\w.,])(\\d+)\\s?[-–—]\\s?(\\d+)-(?=[a-zA-Z'])", m => `${ordDigits(m[1]!)}, ${ordDigits(m[2]!)} `);
    sub('(?<![\\w.,])(\\d+)-(?=\\s)', m => ordDigits(m[1]!));
    const monthRe = MONTH_INPUT.join('|');
    sub(`(?<![\\w])(\\d{1,2})[\\s-]+(${monthRe})(?![a-z])`, m => `${ordDigits(m[1]!)} ${m[2]!.toLowerCase()}`, false);
    sub(
        '(?<![\\w])(\\d{3,4})[\\s-]*(yil|yilda|yilgi|yildan|yilning|yilga|yillar|yillarda)(?![a-z])',
        m => `${ordDigits(m[1]!)} ${m[2]!.toLowerCase()}`,
        false
    );
    sub(`(${monthRe}) (\\d{4})(?![\\w-])`, m => `${m[1]} ${ordDigits(m[2]!)} yil`, false);
    sub('(?<![\\w.])\\d+(?:\\.\\d+){2,}(?![\\w.])', m => m[0]!.split('.').map(card).join(' nuqta '));
    sub('(?<![\\w:])([01]?\\d|2[0-3]):([0-5]\\d)(?![\\w:])', m => time(Number(m[1]), Number(m[2])));
    sub('(?<![\\w.,])(\\d+)\\s?[-–—]\\s?(\\d+)(?![\\w.,])', m => `${card(m[1]!)}dan ${card(m[2]!)}gacha`);
    sub(`([$€₽£])\\s?(${NUM})(?:\\s?(mln|mlrd|ming))?`, m => money(m[2]!, CURRENCY_WORDS[m[1]!], m[3]));
    sub(
        `(?<![\\w])(${NUM})(?:\\s?(mln|mlrd|million|milliard|ming))?\\s?([$€₽£]|so'm|sum|uzs|usd|eur|rub|dollar|yevro|rubl)(?![a-z])`,
        m => {
            const key = m[3]!.toLowerCase();
            return money(m[1]!, CURRENCY_WORDS[key] ?? key, m[2]);
        },
        false
    );
    sub(`(?<![\\w])(${NUM})\\s?%`, m => `${words(m[1]!)} foiz`);
    const unitRe = Object.keys(UNITS)
        .sort((a, b) => b.length - a.length)
        .map(escapeRe)
        .join('|');
    sub(
        `(?:(?<![\\w])([-−])(?=\\d))?(?<![\\w])(${NUM})\\s?(${unitRe})(?![\\w])`,
        m => {
            const unit = UNITS[m[3]!.toLowerCase()];
            const w = `${m[1] !== undefined ? 'minus ' : ''}${words(m[2]!)}`;
            return unit === 'ta' ? `${w}ta` : `${w} ${unit}`;
        },
        false
    );
    sub('(?<![\\w])([IVXLCDM]{1,7})(?=[\\s-]+(?:asr|jahon|chorak|bob|qism|bosqich|daraja|guruh|kurs|sinf|son)|-)', m => {
        const v = roman(m[1]!);
        return v === null ? m[0]! : ordinal(v);
    });
    sub("(?<![\\w'])(\\d+)-(?=[a-zA-Z'])", m => `${ordDigits(m[1]!)} `);
    sub(`(?:(?<![\\w])([-−])(?=\\d))?(?<![\\w.,])(${INT})(?:[.,](\\d+))?(?![\\d])`, m => {
        const whole = m[2]!.replace(/\D/g, '');
        let w = m[3] === undefined ? card(whole) : decimal(whole, m[3]);
        if (m[1] !== undefined) w = `minus ${w}`;
        return w;
    });
    sub('\\d+', m => card(m[0]!));
    for (const [k, v] of ABBREVIATIONS) {
        sub(`(?<![\\w'])${escapeRe(k)}(?![\\w'])`, () => v);
    }
    return t;
};

// ---------------- script + cleanup ----------------
const CYR = /[Ѐ-ӿ]/;
const YANGI = /[şŞçÇöÖğĞ]/;
const emptyLexicon: Lexicon = new Map();

/** Har qanday özbek yozuvi → model örgangan oddiy apostrofli amaldagi lotin. */
export const toLatin = (text: string, lexicon: Lexicon = emptyLexicon): string => {
    let t = text;
    if (CYR.test(t)) t = transliterate(t, 'kirill', 'lotin', lexicon, { plainApostrophe: true });
    if (YANGI.test(t)) t = transliterate(t, 'yangi', 'lotin', lexicon, { plainApostrophe: true });
    t = t.replace(/ı/g, 'i').replace(/İ/g, 'I').replace(/ü/g, 'u').replace(/Ü/g, 'U').replace(/ñ/g, 'ng');
    return t.replace(/[ʻʼ‘’′ʹ`´]/g, "'").replace(/''/g, "'");
};

// tsconfig maqsadi eski: u-bayroqli regex literal örniga konstruktor.
const EMOJI = new RegExp('[\\u{1F000}-\\u{1FAFF}\\u{2600}-\\u{27BF}\\u{FE0F}\\u{200D}]', 'gu');
const TAGS = /\[(?:laugh|pause|breath|sigh)\]/g;

/** Sintezdan oldingi töliq normalizatsiya (teglar [pause] va h.k. tegilmaydi). */
export const normalizeUzbek = (input: string, lexicon: Lexicon = emptyLexicon): string => {
    const tags: string[] = [];
    let t = input.replace(TAGS, m => {
        tags.push(m);
        return ` ${String.fromCharCode(0xe000 + tags.length - 1)} `;
    });
    t = toLatin(t, lexicon);
    t = t.replace(/https?:\/\/\S+|www\.\S+/g, ' havola ');
    t = t.replace(/[*_#>`|]+(?=\S)|(?<=\S)[*_`|]+/g, ' ');
    t = t.replace(EMOJI, ' ');
    t = verbalize(t);
    for (const [k, v] of SYMBOLS) t = t.split(k).join(v);
    t = t.replace(/[ \t]+/g, ' ').replace(/ +([,.!?])/g, '$1');
    t = t.replace(/[-]/g, m => tags[m.charCodeAt(0) - 0xe000]);
    t = t.replace(/ {2,}/g, ' ').trim();
    if (t) t = t[0].toUpperCase() + t.slice(1);
    return t;
};
