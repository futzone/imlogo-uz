'use client';

import { useState } from 'react';
import clsx from 'clsx';
import { FaAndroid, FaApple, FaWindows } from 'react-icons/fa';
import { LuCheck, LuCopy, LuDownload, LuShieldAlert } from 'react-icons/lu';

import { Modal, ModalTitle } from '../Overlay';
import { AppButton, cardClass } from '../ui';

export type Platform = 'macos' | 'windows' | 'android';

export const MAC_COMMAND = 'xattr -dr com.apple.quarantine /Applications/Gapiring.app';

export const platforms: Record<
    Platform,
    { label: string; file: string; hint: string; href: string; icon: React.ReactNode }
> = {
    macos: {
        label: 'macOS',
        file: 'Gapiring-macOS.dmg',
        hint: 'macOS 13.3 va undan yangi · Apple Silicon va Intel',
        href: '/yuklab-olish/gapiring-macos',
        icon: <FaApple size={26} aria-hidden />,
    },
    windows: {
        label: 'Windows',
        file: 'Gapiring-Windows-Setup.exe',
        hint: 'Windows 10 va 11 · 64-bit',
        href: '/yuklab-olish/gapiring-windows',
        icon: <FaWindows size={24} aria-hidden />,
    },
    android: {
        label: 'Android',
        file: 'Gapiring-Android.apk',
        hint: 'Android 7 va undan yangi · arm64',
        href: '/yuklab-olish/gapiring-android',
        icon: <FaAndroid size={26} aria-hidden />,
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

const CopyCommand: React.FC<{ command: string }> = ({ command }) => {
    const [copied, setCopied] = useState(false);
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(command);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // Brauzer ruxsat bermadi — matnni qöl bilan belgilab olish mumkin.
        }
    };
    return (
        <div className="mt-2 flex items-center gap-2 rounded-xl border border-line bg-[#14121c] py-2 pl-4 pr-2 text-white">
            <code className="min-w-0 flex-1 select-all overflow-x-auto whitespace-nowrap font-mono text-[13px]">{command}</code>
            <button
                type="button"
                onClick={copy}
                className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] uppercase tracking-[0.1em] text-white/80 hover:bg-white/10 hover:text-white"
            >
                {copied ? <LuCheck size={14} aria-hidden /> : <LuCopy size={14} aria-hidden />}
                {copied ? 'Nusxalandi' : 'Nusxalaş'}
            </button>
        </div>
    );
};

const MacGuide = () => (
    <>
        <p className="text-[15px] text-muted">
            Ilova Appleʼda pullik imzodan ötmagan, şuning uçun birinçi oçişda macOS{' '}
            <Ui>“Gapiring” cannot be opened</Ui> yoki <Ui>Apple could not verify…</Ui> deb bloklaydi. Bu xavfli degani emas —
            quyidagi ikki yöldan biri bilan bir marta ruxsat berasiz.
        </p>
        <h3 className="mt-5 font-heading text-base font-semibold">1-yöl: Tizim sozlamalari orqali</h3>
        <ol className="mt-2 flex flex-col gap-2">
            <Step n={1}>
                DMG faylni oçing va <b>Gapiring</b> ni <b>Applications</b> papkasiga torting.
            </Step>
            <Step n={2}>Gapiringʼni bir marta oçib köring — ogohlantiriş çiqadi, <Ui>Done</Ui> ni bosing.</Step>
            <Step n={3}>
                Apple menyusi → <Ui>System Settings</Ui> → <Ui>Privacy &amp; Security</Ui> bölimining eng pastiga tuşing.
            </Step>
            <Step n={4}>
                <Ui>“Gapiring” was blocked…</Ui> yonidagi <Ui>Open Anyway</Ui> tugmasini bosing, parol yoki Touch ID bilan
                tasdiqlang.
            </Step>
        </ol>
        <p className="mt-2 text-sm text-muted">
            macOS 14 va eskiroq versiyalarda: Finderʼda Gapiring ustiga sichqonçaning öng tugmasi → <Ui>Open</Ui> →{' '}
            <Ui>Open</Ui> ham yetarli.
        </p>
        <h3 className="mt-5 font-heading text-base font-semibold">2-yöl: Terminal orqali (tezroq)</h3>
        <p className="mt-1 text-[15px]">
            Ilovani Applicationsʼga köçirgandan keyin <Ui>Terminal</Ui> ni oçib, şu buyruqni bajaring:
        </p>
        <CopyCommand command={MAC_COMMAND} />
        <p className="mt-2 text-sm text-muted">Buyruq faqat Gapiringʼdan “internetdan yuklangan” belgisini olib taşlaydi.</p>
    </>
);

const WindowsGuide = () => (
    <>
        <p className="text-[15px] text-muted">
            Örnatuvçi hali pullik kod imzosiga ega emas, şuning uçun Windows SmartScreen kök oyna çiqaradi. Bu xavfli degani
            emas — örnatişni şunday davom ettirasiz:
        </p>
        <ol className="mt-4 flex flex-col gap-2">
            <Step n={1}>
                <b>Gapiring-Windows-Setup.exe</b> ni işga tuşiring.
            </Step>
            <Step n={2}>
                <Ui>Windows protected your PC</Ui> (ruscha: <Ui>Система Windows защитила ваш компьютер</Ui>) oynasida{' '}
                <Ui>More info</Ui> (<Ui>Подробнее</Ui>) — “batafsil” havolasini bosing.
            </Step>
            <Step n={3}>
                Pastda paydo bölgan <Ui>Run anyway</Ui> (<Ui>Выполнить в любом случае</Ui>) — “baribir işga tuşiriş”
                tugmasini bosing.
            </Step>
            <Step n={4}>Örnatuvçining qolgan qadamlari odatdagidek: Next → Install → Finish.</Step>
        </ol>
        <p className="mt-3 text-sm text-muted">
            Brauzer (Edge, Chrome) faylni yuklaşda ham “kam yuklab olinadi” deb ogohlantirsa: yuklamalar röyxatida faylning{' '}
            <Ui>…</Ui> menyusidan <Ui>Keep</Ui> / <Ui>Saqlab qolish</Ui> ni tanlang.
        </p>
    </>
);

const AndroidGuide = () => (
    <>
        <p className="text-[15px] text-muted">
            APK Google Playʼdan emas, töğridan-töğri yuklanadi, şuning uçun Android bir marta ruxsat söraydi.
        </p>
        <ol className="mt-4 flex flex-col gap-2">
            <Step n={1}>
                <b>Gapiring-Android.apk</b> yuklanganda bildirişnomadan yoki <Ui>Fayllar</Ui> ilovasidan oçing.
            </Step>
            <Step n={2}>
                <Ui>Install unknown apps</Ui> — “nomaʼlum ilovalarni örnatiş” sörovida <Ui>Settings</Ui> ni bosib,
                brauzeringiz uçun <Ui>Allow from this source</Ui> ni yoqing va orqaga qayting.
            </Step>
            <Step n={3}>
                <Ui>Install</Ui> ni bosing. Google Play Protect ogohlantirsa: <Ui>More details</Ui> → <Ui>Install anyway</Ui>.
            </Step>
        </ol>
        <p className="mt-3 text-sm text-muted">
            APK zamonaviy 64-bit (arm64) telefonlar uçun. Model ilova ičida, birinçi oçişda yuklanadi (Edge — taxminan 118 MB).
        </p>
    </>
);

const guides: Record<Platform, React.FC> = { macos: MacGuide, windows: WindowsGuide, android: AndroidGuide };

/** Yuklab oliş dialogi: yuklaş boşlanadi va operatsion tizim blokini aylanib ötiş örgatiladi. */
export const DownloadDialog: React.FC<{ platform: Platform | null; onClose: () => void }> = ({ platform, onClose }) => {
    const info = platform ? platforms[platform] : null;
    const Guide = platform ? guides[platform] : null;
    return (
        <Modal open={platform !== null} onClose={onClose} className="max-w-[600px]">
            {info && Guide && (
                <>
                    <div className="flex items-start gap-3">
                        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                            {info.icon}
                        </span>
                        <div className="min-w-0">
                            <ModalTitle className="font-heading text-xl font-bold">{info.label} uçun Gapiring</ModalTitle>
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
                        Tizim bloklasa nima qiliş kerak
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

/** Uç platforma uçun yuklab oliş kartalari; bosilganda fayl yuklanadi va dialog çiqadi. */
export const DownloadCards: React.FC<{ className?: string }> = ({ className }) => {
    const [open, setOpen] = useState<Platform | null>(null);
    const start = (p: Platform) => {
        setOpen(p);
        // Sahifadan ketmasdan yuklaş: yöl /yuklab-olish/... GitHub Releases'ga yönaltiradi.
        const link = document.createElement('a');
        link.href = platforms[p].href;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        link.remove();
    };
    return (
        <>
            <div className={clsx('grid gap-3 sm:grid-cols-3', className)}>
                {(Object.keys(platforms) as Platform[]).map(p => (
                    <div key={p} className={clsx(cardClass, 'flex flex-col items-start gap-3 p-5')}>
                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                            {platforms[p].icon}
                        </span>
                        <div>
                            <p className="font-heading text-lg font-semibold">{platforms[p].label}</p>
                            <p className="text-sm text-muted">{platforms[p].hint}</p>
                        </div>
                        <AppButton variant="outline" expand className="mt-auto" icon={<LuDownload size={16} aria-hidden />} onClick={() => start(p)}>
                            Yuklab oliş
                        </AppButton>
                    </div>
                ))}
            </div>
            <DownloadDialog platform={open} onClose={() => setOpen(null)} />
        </>
    );
};
