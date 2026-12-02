/** @type {import('next').NextConfig} */
const nextConfig = {
    // Gapiring (brauzerdagi TTS) bir nečta oqimda işlaşi uçun sahifa "cross-origin isolated" bölişi kerak
    // (SharedArrayBuffer). Faqat şu sahifaga: credentialless boşqa domendagi rasm/skriptlarni buzmaydi.
    // Brauzer qöllamasa, worker bitta oqimda işlayveradi.
    async headers() {
        return [
            {
                source: '/app/gapiring',
                headers: [
                    { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
                    { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
                ],
            },
            // Izolyatsiyalangan sahifadagi worker skriptlari ham COEP sarlavhasi bilan kelişi şart,
            // aks holda brauzer workerni bloklaydi (ERR_BLOCKED_BY_RESPONSE). Oddiy sahifalarga ta'siri yöq.
            ...['/_next/static/:path*', '/ort/:path*'].map(source => ({
                source,
                headers: [{ key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' }],
            })),
        ];
    },
    async redirects() {
        return [
            // Eski qo'llanma manzili qidiruv tizimlaridagi havolalar uchun saqlanadi.
            { source: '/qollanma/foydalanish', destination: '/qollanma/boshlash', permanent: true },
            // Bo'lim sahifalari birinchi ichki sahifaga doimiy yo'naltiriladi (307 emas, 308),
            // shunda qidiruv tizimlari kuchni yakuniy manzilga beradi.
            { source: '/qollanma', destination: '/qollanma/boshlash', permanent: true },
            { source: '/app/translator', destination: '/app/translator/lotin-yangi', permanent: true },
        ];
    },
};

export default nextConfig;
