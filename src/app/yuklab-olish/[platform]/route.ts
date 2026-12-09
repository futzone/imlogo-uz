import { NextResponse } from 'next/server';

import { KLAVIATURA_VERSION } from '@/data/klaviatura';
import { BASE_URL } from '@/lib/app/pocketbase';

/**
 * Kompyuter ilovasini (Imlo Go yoki Gapiring: gapiring-macos|windows|android) yuklab olish: oxirgi reliz havolasi PocketBase'dagi
 * `app_releases` dan olinadi (uni CI yangilaydi), fayl GitHub Releases'da.
 * Server javob bermasa yoki reliz hali bo'lmasa — zaxira havola.
 */
// Gapiring relizlari ham futzone/imlogo'da (gapiring-v<versiya> teglari), lekin "latest" emas —
// u Imlo Go'niki. Şuning uçun zaxira havola Gapiring relizlari röyxatiga olib boradi.
const GAPIRING_RELEASES = 'https://github.com/futzone/imlogo/releases?q=gapiring&expanded=true';

// Imlo Klaviatura: fayl nomlari doimiy, versiya tegi src/data/klaviatura.ts dagi bilan bir xil.
const KLAVIATURA = `https://github.com/futzone/imlogo/releases/download/klaviatura-v${KLAVIATURA_VERSION}`;

const fallbacks: Record<string, string> = {
    windows: 'https://jvqhqinpulczyhgckgbb.supabase.co/storage/v1/object/public/imlogo-audios/apps/Imlogo.exe',
    macos: 'https://github.com/futzone/imlogo/releases/latest',
    'gapiring-macos': GAPIRING_RELEASES,
    'gapiring-windows': GAPIRING_RELEASES,
    'gapiring-android': GAPIRING_RELEASES,
    'klaviatura-windows': `${KLAVIATURA}/ImloKlaviatura-Windows.exe`,
    'klaviatura-macos': `${KLAVIATURA}/ImloKlaviatura-macOS.dmg`,
};

export const revalidate = 300;

export async function GET(_request: Request, { params }: { params: { platform: string } }) {
    const fallback = fallbacks[params.platform];
    if (!fallback) return new NextResponse('Topilmadi', { status: 404 });
    // Klaviatura relizlari PocketBase'da yuritilmaydi — töğridan-töğri faylga.
    if (params.platform.startsWith('klaviatura-')) return NextResponse.redirect(fallback, 302);

    try {
        const filter = encodeURIComponent(`platform = '${params.platform}'`);
        const response = await fetch(`${BASE_URL}/api/collections/app_releases/records?filter=${filter}&perPage=1&skipTotal=1`, {
            next: { revalidate },
        });
        if (response.ok) {
            const { items } = (await response.json()) as { items: { url?: string }[] };
            const url = items[0]?.url;
            if (url?.startsWith('https://github.com/futzone/imlogo/releases/download/')) return NextResponse.redirect(url, 302);
        }
    } catch {
        // Zaxira havolaga o'tiladi.
    }
    return NextResponse.redirect(fallback, 302);
}
