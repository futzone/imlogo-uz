/** Ovoz, rol va uslublarning özbekça nomlari (sayt yozuvida). Kalitlar — modelning asl nomlari. */
export const VOICES: { id: string; label: string; hint: string }[] = [
    { id: 'f1', label: 'Malika', hint: 'Ayol ovozi' },
    { id: 'm1', label: 'Jasur', hint: 'Erkak ovozi' },
];

export const ROLE_LABELS: Record<string, string> = {
    assistant: 'Yordamçi',
    assistant_formal: 'Rasmiy yordamçi',
    operator: 'Operator',
    narrator: 'Hikoyaçi',
    emotional: 'Hissiyotli',
};

export const MANNER_LABELS: Record<string, string> = {
    neutral: 'Neytral', warm: 'Iliq', cheerful: 'Quvnoq', empathetic: 'Hamdard', calm: 'Xotirjam',
    dictation: 'Diktovka', persuasive: 'Işontiruvçi', brisk: 'Şiddatli', soothing: 'Tinçlantiruvçi',
    serious: 'Jiddiy', book: 'Kitob', article: 'Maqola', news: 'Yangiliklar', tale: 'Ertak',
    angry: 'Ğazablangan', upset: 'Xafa', irritated: 'Asabiy', worried: 'Xavotirli', tired: 'Çarçagan',
    sceptical: 'Şubhali', confused: 'Sarosimali', hurried: 'Şoşilgan', joking: 'Hazilkaş',
    grateful: 'Minnatdor', curious: 'Qiziquvçan', friendly: 'Döstona', elderly: 'Keksa',
};

export const PACE_LABELS: { id: '' | 'slow' | 'fast'; label: string }[] = [
    { id: 'slow', label: 'Sekin' },
    { id: '', label: 'Odatiy' },
    { id: 'fast', label: 'Tez' },
];

/** Tugmada özbekça nom, matnga esa modelning asl tegi qöşiladi. */
export const EVENT_TAGS: { tag: string; label: string }[] = [
    { tag: '[pause]', label: 'Pauza' },
    { tag: '[breath]', label: 'Nafas' },
    { tag: '[laugh]', label: 'Kulgi' },
    { tag: '[sigh]', label: 'Xörsiniş' },
];

export const SAMPLES = [
    'Assalomu alaykum! Men Gapiring, özbek tilida gapiradigan sun’iy intellektman. Sizga qanday yordam bera olaman?',
    'Bugun 2-dekabr, soat 14:30 da uçraşuv bor. Narxi 1 250 000 söm, 25% çegirma bilan.',
    'Салом! Бу матн кирилл ёзувида, Gapiring уни ҳам бемалол ўқийди. [laugh]',
];
