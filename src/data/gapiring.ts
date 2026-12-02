import type { IFAQ } from '@/types';

/**
 * /app/gapiring sahifasining SEO matnlari va savol-javoblari. Savol-javoblar sahifada
 * körinadi va FAQPage tuzilmaviy ma'lumotiga ham şu yerdan olinadi — ikkalasi doim bir xil.
 */
export const gapiringSeo = {
    title: 'Matnni ovozga aylantiriş — özbekça TTS | Gapiring',
    description:
        'Özbekça matnni tabiiy ovozga aylantiring (text to speech): bepul, töğridan-töğri brauzerda, matn hech qayerga yuborilmaydi. Lotin, kirill va yangi alifbo, ayol va erkak ovozi, WAV yuklab oliş; macOS, Windows va Android ilovalari.',
    keywords: [
        'matnni ovozga aylantirish',
        'matndan nutqqa',
        'o‘zbekcha ovoz',
        'o‘zbekcha TTS',
        'TTS',
        'text to speech uzbek',
        'uzbek text to speech',
        'uzbek TTS',
        'matnni o‘qib berish',
        'ovozli o‘qish',
        'матндан нутққа',
        'матнни овозга айлантириш',
        'озвучка текста на узбекском',
        'синтез речи узбекский',
        'Gapiring',
    ],
};

export const gapiringFaqs: IFAQ[] = [
    {
        question: 'Gapiring bepulmi?',
        answer: 'Ha. Brauzerdagi versiya ham, macOS, Windows va Android ilovalari ham bepul. Röyxatdan ötiş şart emas.',
    },
    {
        question: 'Matnim serverga yuboriladimi?',
        answer: 'Yöq. Model bir marta yuklab olinadi va ovoz qurilmangizning özida (brauzerda WebAssembly orqali) yaratiladi. Matn hech qayerga yuborilmaydi.',
    },
    {
        question: 'Kirill yoki yangi alifbodagi matnni öqiy oladimi?',
        answer: 'Ha. Lotin, kirill va yangi alifbo (Ş, Ç, Ö, Ğ) — hammasi avtomatik amaldagi lotinga ögirilib öqiladi. Raqamlar, sanalar, vaqt, telefon raqamlari va qisqartmalar ham özi sözga aylanadi.',
    },
    {
        question: 'Qanday ovozlar bor?',
        answer: 'Ikki ovoz: Malika (ayol) va Jasur (erkak). Rol (yordamçi, operator, hikoyaçi va boşqalar), uslub (iliq, quvnoq, jiddiy…) va tempni tanlaş mumkin; [pause], [breath], [laugh], [sigh] teglari bilan pauza, nafas, kulgi va xörsiniş qöşasiz.',
    },
    {
        question: 'Audioni yuklab olsa böladimi?',
        answer: 'Ha, tayyor audio WAV fayl qilib yuklab olinadi. Kompyuter ilovasida esa barça audiolar tarixda saqlanadi.',
    },
    {
        question: 'Ovozni matnga aylantiriş (STT) ham bormi?',
        answer: 'Yöq. Imlo Go faqat matnni ovozga aylantiradi (TTS). Nutqni matnga aylantiriş (STT) imkoniyati hozirça yöq — farqi va boşqa vositalar haqida “Matndan nutqqa va nutqdan matnga” maqolasida yozilgan.',
    },
];
