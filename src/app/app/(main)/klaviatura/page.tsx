import type { Metadata } from 'next';

import KlaviaturaView from '@/components/app/klaviatura/KlaviaturaView';
import JsonLd from '@/components/JsonLd';
import { KLAVIATURA_VERSION, klaviaturaFaqs, klaviaturaHowTo, klaviaturaSeo } from '@/data/klaviatura';
import { breadcrumbLd, pageMetadata } from '@/lib/seo';

const URL = 'https://imlogo.uz/app/klaviatura';

export const metadata: Metadata = pageMetadata({
    title: klaviaturaSeo.title,
    description: klaviaturaSeo.description,
    path: '/app/klaviatura',
    keywords: klaviaturaSeo.keywords,
});

export default function KlaviaturaPage() {
    return (
        <>
            <JsonLd
                data={{
                    '@context': 'https://schema.org',
                    '@graph': [
                        {
                            '@type': 'SoftwareApplication',
                            '@id': `${URL}#app`,
                            name: 'Imlo Klaviatura',
                            alternateName: 'Yangi özbek alifbosi klaviaturasi',
                            description: klaviaturaSeo.description,
                            url: URL,
                            softwareVersion: KLAVIATURA_VERSION,
                            applicationCategory: 'UtilitiesApplication',
                            operatingSystem: 'Windows 10, Windows 11, macOS 12+',
                            inLanguage: 'uz',
                            isAccessibleForFree: true,
                            offers: { '@type': 'Offer', price: '0', priceCurrency: 'UZS' },
                            featureList: [
                                'sh → ş, ch → ç, o‘ → ö, g‘ → ğ avtomatik ögiriş',
                                'Istalgan dasturda işlaydi',
                                'Is-hoq kabi istisnolar luğati',
                                'Backspace bilan ögirişni bekor qiliş',
                                'Internetsiz, maʼlumot yubormaydi',
                            ],
                            downloadUrl: `https://github.com/futzone/imlogo/releases/tag/klaviatura-v${KLAVIATURA_VERSION}`,
                            publisher: { '@id': 'https://imlogo.uz/#organization' },
                        },
                        {
                            '@type': 'HowTo',
                            '@id': `${URL}#qanday`,
                            name: klaviaturaHowTo.name,
                            step: klaviaturaHowTo.steps.map((text, i) => ({ '@type': 'HowToStep', position: i + 1, text })),
                        },
                        {
                            '@type': 'FAQPage',
                            '@id': `${URL}#savollar`,
                            mainEntity: klaviaturaFaqs.map(faq => ({
                                '@type': 'Question',
                                name: faq.question,
                                acceptedAnswer: { '@type': 'Answer', text: faq.answer },
                            })),
                        },
                        breadcrumbLd([{ name: 'Yangi alifbo klaviatura', path: '/app/klaviatura' }]),
                    ],
                }}
            />
            <KlaviaturaView />
        </>
    );
}
