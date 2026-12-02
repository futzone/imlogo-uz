import type { Metadata } from 'next';

import GapiringView from '@/components/app/gapiring/GapiringView';
import JsonLd from '@/components/JsonLd';
import { gapiringFaqs, gapiringSeo } from '@/data/gapiring';
import { breadcrumbLd, pageMetadata } from '@/lib/seo';

const URL = 'https://imlogo.uz/app/gapiring';

export const metadata: Metadata = pageMetadata({
    title: gapiringSeo.title,
    description: gapiringSeo.description,
    path: '/app/gapiring',
    keywords: gapiringSeo.keywords,
});

export default function GapiringPage() {
    return (
        <>
            <JsonLd
                data={{
                    '@context': 'https://schema.org',
                    '@graph': [
                        {
                            '@type': 'SoftwareApplication',
                            '@id': `${URL}#app`,
                            name: 'Gapiring',
                            alternateName: 'Gapiring — özbekça matnni ovozga aylantiriş (TTS)',
                            description: gapiringSeo.description,
                            url: URL,
                            applicationCategory: 'MultimediaApplication',
                            applicationSubCategory: 'Text to speech',
                            operatingSystem: 'macOS, Windows, Android, Web',
                            inLanguage: 'uz',
                            isAccessibleForFree: true,
                            offers: { '@type': 'Offer', price: '0', priceCurrency: 'UZS' },
                            featureList: [
                                'Özbekça matnni ovozga aylantiriş (TTS)',
                                'Lotin, kirill va yangi alifbodagi matn',
                                'Raqam, sana va vaqtni avtomatik sözga aylantiriş',
                                'Ayol va erkak ovozi, rol, uslub va temp',
                                'WAV yuklab oliş',
                                'AI agentlar uçun MCP server (kompyuter ilovasida)',
                            ],
                            downloadUrl: 'https://github.com/futzone/imlogo/releases?q=gapiring&expanded=true',
                            license: 'https://creativecommons.org/licenses/by/4.0/',
                            publisher: { '@id': 'https://imlogo.uz/#organization' },
                        },
                        {
                            '@type': 'FAQPage',
                            '@id': `${URL}#savollar`,
                            mainEntity: gapiringFaqs.map(faq => ({
                                '@type': 'Question',
                                name: faq.question,
                                acceptedAnswer: { '@type': 'Answer', text: faq.answer },
                            })),
                        },
                        breadcrumbLd([{ name: 'Gapiring — matnni ovozga aylantiriş', path: '/app/gapiring' }]),
                    ],
                }}
            />
            <GapiringView />
        </>
    );
}
