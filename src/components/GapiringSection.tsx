import { LuArrowRight, LuPlay } from 'react-icons/lu';

import Button from './ui/Button';
import Reveal from './ui/Reveal';
import SectionHeading from './ui/SectionHeading';

/** To'lqin bezagi uçun barqaror balandliklar (tasodifiy emas — server va brauzerda bir xil). */
const BARS = Array.from({ length: 44 }, (_, i) => 22 + Math.round(70 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.37))));

const points = [
    'Bepul va töğridan-töğri brauzerda — matn hech qayerga yuborilmaydi',
    'Lotin, kirill va yangi alifbo; raqam va sanalar özi sözga aylanadi',
    'Ayol va erkak ovozi, rol, uslub, temp; WAV yuklab oliş',
    'macOS, Windows va Android ilovalari',
];

/** Landingdagi "Matnni ovozga aylantiriş" bölimi: Gapiring (özbekça TTS) ga yönaltiradi. */
const GapiringSection: React.FC = () => (
    <section id="matnni-ovozga-aylantirish" className="relative bg-background py-20 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
            <Reveal>
                <SectionHeading
                    align="left"
                    eyebrow="Gapiring · özbekça TTS"
                    title="Matnni ovozga"
                    accent="aylantiring"
                    description="Gapiring özbekça matnni tabiiy ovozda öqib beradi — matndan nutqqa (text to speech). Maqola, kitob yoki xabarni tinglang, video uçun ovoz tayyorlang."
                />
                <ul className="mt-8 flex flex-col gap-2.5 text-[15px]">
                    {points.map(point => (
                        <li key={point} className="flex gap-3">
                            <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                            {point}
                        </li>
                    ))}
                </ul>
                <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
                    <Button href="/app/gapiring" size="lg">
                        Gapiringʼni oçiş
                        <LuArrowRight size={18} aria-hidden />
                    </Button>
                    <Button href="/qollanma/gapiring" variant="outline" size="lg">
                        Qöllanma
                    </Button>
                </div>
                <p className="mt-5 text-center text-sm text-muted lg:text-left">
                    TTS va STT farqi nima?{' '}
                    <a href="/qollanma/matndan-nutqqa" className="text-primary underline underline-offset-2">
                        Matndan nutqqa va nutqdan matnga
                    </a>
                </p>
            </Reveal>

            <Reveal delay={0.1}>
                <a
                    href="/app/gapiring"
                    aria-label="Gapiring: matnni ovozga aylantirişni sinab köriş"
                    className="group relative block overflow-hidden rounded-3xl border border-line bg-[#14101f] p-6 text-white shadow-glow-card md:p-8"
                >
                    <div aria-hidden className="absolute -right-20 -top-20 h-64 w-64 rounded-full soft-glow scale-150 text-primary opacity-50" />
                    <div aria-hidden className="absolute -bottom-24 left-1/4 h-56 w-56 rounded-full soft-glow scale-150 text-secondary opacity-30" />
                    <p className="relative font-mono text-[11px] uppercase tracking-[0.14em] text-white/60">Matn</p>
                    <p className="relative mt-2 text-lg leading-relaxed md:text-xl">
                        Assalomu alaykum! Bugun 2-dekabr, soat 10:45. Kitobingizni men öqib beraman.
                    </p>
                    <div className="relative mt-8 flex items-center gap-3">
                        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-gradient shadow-glow transition-transform group-hover:scale-105">
                            <LuPlay size={20} className="ml-0.5" aria-hidden />
                        </span>
                        <span aria-hidden className="flex h-12 flex-1 items-center gap-[3px]">
                            {BARS.map((h, i) => (
                                <span key={i} className={i < 17 ? 'flex-1 rounded-full bg-white' : 'flex-1 rounded-full bg-white/25'} style={{ height: `${h}%` }} />
                            ))}
                        </span>
                        <span className="font-mono text-xs text-white/70">0:06</span>
                    </div>
                    <p className="relative mt-6 flex flex-wrap gap-2 font-mono text-xs">
                        {['Malika · ayol', 'Jasur · erkak', '[pause]', '[laugh]', 'WAV'].map(tag => (
                            <span key={tag} className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5">
                                {tag}
                            </span>
                        ))}
                    </p>
                </a>
            </Reveal>
        </div>
    </section>
);

export default GapiringSection;
