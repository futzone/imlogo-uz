'use client';

import Link from 'next/link';
import { useState } from 'react';
import clsx from 'clsx';
import { FaApple, FaWindows } from 'react-icons/fa';
import { LuBookOpen, LuDelete, LuDownload, LuLock, LuShieldAlert, LuSparkles } from 'react-icons/lu';

import { KLAVIATURA_VERSION, klaviaturaFaqs, klaviaturaRules } from '@/data/klaviatura';
import DashboardPage from '../DashboardPage';
import { Modal, ModalTitle } from '../Overlay';
import { AppButton, cardClass } from '../ui';

type Platform = 'windows' | 'macos';

const platforms: Record<Platform, { label: string; file: string; hint: string; href: string; icon: React.ReactNode }> = {
    windows: {
        label: 'Windows',
        file: 'ImloKlaviatura-Windows.exe',
        hint: 'Windows 10 va 11 · 1,3 MB · örnatiş shart emas',
        href: '/yuklab-olish/klaviatura-windows',
        icon: <FaWindows size={24} aria-hidden />,
    },
    macos: {
        label: 'macOS',
        file: 'ImloKlaviatura-macOS.dmg',
        hint: 'macOS 12 va undan yangi · Apple Silicon va Intel',
        href: '/yuklab-olish/klaviatura-macos',
        icon: <FaApple size={26} aria-hidden />,
    },
};

const Step: React.FC<React.PropsWithChildren<{ n: number }>> = ({ n, children }) => (
    <li className="flex gap-3">
        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
            {n}
        </span>
        <span className="text-[15px] leading-relaxed">{children}</span>
    </li>
);

/** Tizimdagi tugma yoki menyu nomi (asl yozilişida). */
const Ui: React.FC<React.PropsWithChildren> = ({ children }) => (
    <span className="rounded-md bg-surface px-1.5 py-0.5 font-medium">{children}</span>
);

const Key: React.FC<React.PropsWithChildren> = ({ children }) => (
    <kbd className="inline-flex min-w-[1.75rem] items-center justify-center rounded-md border border-line border-b-2 bg-white px-1.5 py-0.5 font-mono text-[13px] font-semibold">
        {children}
    </kbd>
);

const WindowsInstall = () => (
    <ol className="flex flex-col gap-2">
        <Step n={1}>
            <b>ImloKlaviatura-Windows.exe</b> ni doimiy papkaga (masalan, <Ui>Documents</Ui>) qöying va işga tuşiring. Örnatiş
            shart emas — bu bitta fayl.
        </Step>
        <Step n={2}>
            <Ui>Windows protected your PC</Ui> (<Ui>Система Windows защитила ваш компьютер</Ui>) oynasi çiqsa:{' '}
            <Ui>More info</Ui> → <Ui>Run anyway</Ui>. Ilova hali pullik kod imzosiga ega emas — bu xavfli degani emas.
        </Step>
        <Step n={3}>
            Soat yonidagi tepsida kök <b>ş</b> belgisi paydo böladi — klaviatura yoqildi. Körinmasa, <Ui>^</Ui> strelkasini
            bosing.
        </Step>
        <Step n={4}>
            Kompyuter yoqilganda özi işga tuşsin desangiz: belgiga öng tugma → <Ui>Windows bilan birga işga tuşiş</Ui>.
        </Step>
    </ol>
);

const MacInstall = () => (
    <ol className="flex flex-col gap-2">
        <Step n={1}>
            <b>ImloKlaviatura-macOS.dmg</b> ni oçing va içidagi <b>Imlo Klaviatura</b> ni ikki marta bosing.
        </Step>
        <Step n={2}>
            <Ui>“Imlo Klaviatura” cannot be opened</Ui> yoki <Ui>Apple could not verify…</Ui> çiqsa — <Ui>Done</Ui> ni bosing.
            Ilova Appleʼda pullik imzodan ötmagan, bu xavfli degani emas.
        </Step>
        <Step n={3}>
            Apple menyusi → <Ui>System Settings</Ui> → <Ui>Privacy &amp; Security</Ui> → eng pastdagi <Ui>Open Anyway</Ui>{' '}
            → parol yoki Touch ID.
        </Step>
        <Step n={4}>
            <Ui>Imlo Klaviatura örnatildi ✓</Ui> xabarida <Ui>OK</Ui> — tamom. Menyu satrida <b>öz</b> belgisi paydo böladi,
            tizimdan çiqib-kiriş shart emas.
        </Step>
    </ol>
);

const installGuides: Record<Platform, React.FC> = { windows: WindowsInstall, macos: MacInstall };

const DownloadDialog: React.FC<{ platform: Platform | null; onClose: () => void }> = ({ platform, onClose }) => {
    const info = platform ? platforms[platform] : null;
    const Guide = platform ? installGuides[platform] : null;
    return (
        <Modal open={platform !== null} onClose={onClose} className="max-w-[600px]">
            {info && Guide && (
                <>
                    <div className="flex items-start gap-3">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                            {info.icon}
                        </span>
                        <div className="min-w-0">
                            <ModalTitle className="font-heading text-xl font-bold">{info.label} uçun Imlo Klaviatura</ModalTitle>
                            <p className="text-sm text-muted">
                                Yuklaş boşlandi: <span className="font-mono">{info.file}</span>. Boşlanmagan bölsa,{' '}
                                <a href={info.href} className="text-primary underline underline-offset-2">
                                    bu yerni bosing
                                </a>
                                .
                            </p>
                        </div>
                    </div>
                    <div className="mt-5 flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-primary">
                        <LuShieldAlert size={16} aria-hidden />
                        Örnatiş
                    </div>
                    <div className="mt-2">
                        <Guide />
                    </div>
                    <div className="mt-6 flex justify-end">
                        <AppButton variant="outline" onClick={onClose}>
                            Tuşunarli
                        </AppButton>
                    </div>
                </>
            )}
        </Modal>
    );
};

const Section: React.FC<React.PropsWithChildren<{ id?: string; title: string; subtitle?: React.ReactNode }>> = ({
    id,
    title,
    subtitle,
    children,
}) => (
    <section id={id} className="mt-10 scroll-mt-24">
        <h2 className="font-heading text-xl font-bold sm:text-2xl">{title}</h2>
        {subtitle && <p className="mt-1.5 max-w-2xl text-[15px] text-muted">{subtitle}</p>}
        {children}
    </section>
);

export default function KlaviaturaView() {
    const [open, setOpen] = useState<Platform | null>(null);
    const start = (p: Platform) => {
        setOpen(p);
        // Sahifadan ketmasdan yuklaş: /yuklab-olish/... GitHub Releases'dagi faylga yönaltiradi.
        const link = document.createElement('a');
        link.href = platforms[p].href;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();
    };

    return (
        <DashboardPage
            title="Yangi alifbo klaviatura"
            subtitle="Eski lotinça yozing — yangi alifboda çiqadi: sh → ş, ch → ç, o‘ → ö, g‘ → ğ. Telegram, brauzer, Word va istalgan dasturda. Bepul."
            actions={
                <AppButton variant="outline" href="/qollanma/klaviatura" icon={<LuBookOpen size={18} aria-hidden />}>
                    Qöllanma
                </AppButton>
            }
        >
            {/* Qanday körinadi: yozilgan → çiqqan */}
            <div className={clsx(cardClass, 'mt-5 grid gap-px overflow-hidden bg-line sm:grid-cols-2')}>
                <div className="bg-white p-5">
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">Siz yozasiz</p>
                    <p className="mt-2 font-mono text-lg leading-relaxed">O‘zbekiston shahri, choy ichdi, tog‘ {"ma'nosi"}</p>
                </div>
                <div className="bg-white p-5">
                    <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-primary">Ekranda çiqadi</p>
                    <p className="mt-2 font-mono text-lg leading-relaxed">Özbekiston şahri, çoy içdi, toğ maʼnosi</p>
                </div>
            </div>

            <Section
                id="yuklab-olish"
                title="Yuklab oliş"
                subtitle={`Versiya ${KLAVIATURA_VERSION}. Ilova kiçik, internetsiz işlaydi va yozganlaringizni heç qayerga yubormaydi.`}
            >
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {(Object.keys(platforms) as Platform[]).map(p => (
                        <div key={p} className={clsx(cardClass, 'flex flex-col items-start gap-3 p-5')}>
                            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                                {platforms[p].icon}
                            </span>
                            <div>
                                <p className="font-heading text-lg font-semibold">{platforms[p].label}</p>
                                <p className="text-sm text-muted">{platforms[p].hint}</p>
                            </div>
                            <AppButton
                                expand
                                className="mt-auto"
                                icon={<LuDownload size={16} aria-hidden />}
                                onClick={() => start(p)}
                            >
                                Yuklab oliş
                            </AppButton>
                        </div>
                    ))}
                </div>
                <p className="mt-3 text-sm text-muted">Android va iOS klaviaturalari tayyorlanmoqda.</p>
            </Section>

            <Section id="ornatish" title="Örnatiş">
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                    {(Object.keys(platforms) as Platform[]).map(p => {
                        const Guide = installGuides[p];
                        return (
                            <div key={p} className={clsx(cardClass, 'p-5')}>
                                <div className="mb-3 flex items-center gap-2 text-primary">
                                    {platforms[p].icon}
                                    <h3 className="font-heading text-lg font-semibold text-foreground">{platforms[p].label}</h3>
                                </div>
                                <Guide />
                            </div>
                        );
                    })}
                </div>
            </Section>

            <Section
                id="islatish"
                title="Işlatiş"
                subtitle="Heç narsa örganiş shart emas: odatdagidek yozasiz, ögiriş söz yozilayotganda özi bajariladi."
            >
                <div className={clsx(cardClass, 'mt-4 overflow-hidden')}>
                    <table className="w-full text-left text-[15px]">
                        <thead className="bg-surface font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                            <tr>
                                <th className="px-4 py-2.5 font-medium">Yozasiz</th>
                                <th className="px-4 py-2.5 font-medium">Çiqadi</th>
                                <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Misol</th>
                            </tr>
                        </thead>
                        <tbody>
                            {klaviaturaRules.map(rule => (
                                <tr key={rule.type} className="border-t border-line">
                                    <td className="px-4 py-3 font-mono">{rule.type}</td>
                                    <td className="px-4 py-3 font-mono text-lg font-semibold text-primary">{rule.get}</td>
                                    <td className="hidden px-4 py-3 text-muted sm:table-cell">{rule.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className={clsx(cardClass, 'p-5')}>
                        <div className="flex items-center gap-2">
                            <LuDelete size={18} className="text-primary" aria-hidden />
                            <h3 className="font-heading text-base font-semibold">Ögirişni bekor qiliş</h3>
                        </div>
                        <p className="mt-2 text-[15px] leading-relaxed text-muted">
                            Ögirişdan keyin <b>darhol</b> <Key>⌫</Key> bosing: <span className="font-mono">ş</span> yana{' '}
                            <span className="font-mono">sh</span> ga qaytadi. <span className="font-mono">sh</span> ni majburan
                            qoldiriş uçun <span className="font-mono">{"s'h"}</span> deb yozing.
                        </p>
                    </div>
                    <div className={clsx(cardClass, 'p-5')}>
                        <div className="flex items-center gap-2">
                            <LuSparkles size={18} className="text-primary" aria-hidden />
                            <h3 className="font-heading text-base font-semibold">Istisnolarni biladi</h3>
                        </div>
                        <p className="mt-2 text-[15px] leading-relaxed text-muted">
                            Is-hoq, as-hob, mus-haf kabi s va h alohida tovuş bölgan sözlar ögirilmaydi:{' '}
                            <span className="font-mono">ishoq, ashob, mushaf</span>. Qoştirnoq içidagi{' '}
                            <span className="font-mono">{'"yo"'}</span> ham tegilmaydi.
                        </p>
                    </div>
                    <div className={clsx(cardClass, 'p-5')}>
                        <div className="flex items-center gap-2 text-primary">
                            <FaWindows size={16} aria-hidden />
                            <h3 className="font-heading text-base font-semibold text-foreground">Windowsʼda</h3>
                        </div>
                        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-[15px] leading-relaxed text-muted">
                            <li>Tepsidagi belgiga ikki marta bosiş — yoqiş/öçiriş (öçirilganda kulrang).</li>
                            <li>Öng tugma menyusi: tutuq belgisi, Windows bilan birga işga tuşiş, çiqiş.</li>
                            <li>Öçiriş: avtomatik işga tuşişni öçiring, «Çiqiş» va faylni öçiring.</li>
                        </ul>
                    </div>
                    <div className={clsx(cardClass, 'p-5')}>
                        <div className="flex items-center gap-2 text-primary">
                            <FaApple size={17} aria-hidden />
                            <h3 className="font-heading text-base font-semibold text-foreground">macOSʼda</h3>
                        </div>
                        <ul className="mt-2 flex list-disc flex-col gap-1 pl-5 text-[15px] leading-relaxed text-muted">
                            <li>
                                Klaviaturalar orasida ötiş: menyu satridagi <b>öz</b> belgisi, <Key>⌃</Key> + <Key>Probel</Key> yoki{' '}
                                <Key>🌐</Key>.
                            </li>
                            <li>Terminalda yozilayotgan söz tagida qisqa çiziq turadi — probel bosilganda yakunlanadi.</li>
                            <li>
                                Öçiriş: <Ui>System Settings</Ui> → <Ui>Keyboard</Ui> → <Ui>Text Input</Ui> → <Ui>Edit…</Ui> → <Ui>−</Ui>.
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-4 flex gap-3 rounded-2xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
                    <LuLock size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                    <p className="leading-relaxed">
                        <b>Maxfiylik.</b> Ögiriş butunlay kompyuteringizda bajariladi: ilova internetga ulanmaydi, yozganlaringizni
                        saqlamaydi va heç qayerga yubormaydi.
                    </p>
                </div>
            </Section>

            <Section id="savollar" title="Savol-javoblar">
                <div className="mt-4 flex flex-col gap-2">
                    {klaviaturaFaqs.map(faq => (
                        <details key={faq.question} className={clsx(cardClass, 'group px-5 py-4')}>
                            <summary className="cursor-pointer list-none font-semibold marker:hidden group-open:text-primary">
                                {faq.question}
                            </summary>
                            <p className="mt-2 text-[15px] leading-relaxed text-muted">{faq.answer}</p>
                        </details>
                    ))}
                </div>
                <p className="mt-4 text-sm text-muted">
                    Batafsil:{' '}
                    <Link href="/qollanma/klaviatura" className="text-primary underline underline-offset-2">
                        Imlo Klaviatura qöllanmasi
                    </Link>
                    . Matnni bir yöla yangi alifboga ögiriş uçun —{' '}
                    <Link href="/app/translator" className="text-primary underline underline-offset-2">
                        Translator
                    </Link>
                    .
                </p>
            </Section>

            <DownloadDialog platform={open} onClose={() => setOpen(null)} />
        </DashboardPage>
    );
}
