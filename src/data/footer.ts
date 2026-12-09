import { IMenuItem } from "@/types";
import { directions } from "@/lib/translit/directions";

interface FooterColumn {
    title: string;
    links: IMenuItem[];
}

export const footerDetails = {
    description: "Özbek tili imlosi uçun oçiq va bepul platforma: audio diktant, özbekça tez yoziş, yangi alifbo translatori, matnni ovozga aylantiriş va hamjamiyat reytingi.",
    credit: "Loyiha Alişer Navoiy nomidagi Toşkent davlat özbek tili va adabiyoti universiteti «Kompyuter lingvistikasi» yönalişi bitiruvçisi Abdumalikova Gulşoda tomonidan bitiruv malakaviy işi sifatida boşlangan.",
    columns: [
        {
            title: "Platforma",
            links: [
                { text: "Audio diktant", url: "/app" },
                { text: "Tez yoziş", url: "/app/tez-yozish" },
                { text: "Translator", url: "/app/translator" },
                { text: "Gapiring (ovozga aylantiriş)", url: "/app/gapiring" },
                { text: "Yangi alifbo klaviatura", url: "/app/klaviatura" },
                { text: "Hamjamiyat reytingi", url: "/app/hamjamiyat" },
                { text: "Natijalarim", url: "/app/natijalar" },
            ],
        },
        {
            title: "Translator",
            links: directions.map(d => ({ text: d.label, url: `/app/translator/${d.slug}` })),
        },
        {
            title: "Loyiha",
            links: [
                { text: "Qöllanma", url: "/qollanma" },
                { text: "Yangi özbek alifbosi", url: "/qollanma/yangi-alifbo" },
                { text: "Matndan nutqqa: TTS va STT", url: "/qollanma/matndan-nutqqa" },
                { text: "Savol-javoblar", url: "/#savollar" },
                { text: "Loyiha haqida", url: "/app/loyiha" },
                { text: "Ilovalarimiz", url: "/app/loyiha/ilovalar" },
            ],
        },
    ] satisfies FooterColumn[],
    telegramChannel: 'https://t.me/imlogo',
    /** Xatolik haqida xabar berish uchun Telegram bot. */
    telegramBot: 'https://t.me/Qahor0v_bot',
};
