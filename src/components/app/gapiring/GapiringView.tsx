'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import {
    LuBookOpen,
    LuStopCircle,
    LuCpu,
    LuDownload,
    LuHardDriveDownload,
    LuShieldAlert,
    LuSparkles,
    LuTrash2,
    LuWand2,
} from 'react-icons/lu';

import { gapiringFaqs } from '@/data/gapiring';
import { MODEL_BYTES } from '@/lib/gapiring/model';
import { EVENT_TAGS, MANNER_LABELS, PACE_LABELS, ROLE_LABELS, SAMPLES, VOICES } from '@/lib/gapiring/labels';
import { DEFAULT_MANNER, PACE_MANNERS, ROLE_MANNERS } from '@/lib/gapiring/pocket-text';
import DashboardPage from '../DashboardPage';
import { AppButton, cardClass } from '../ui';
import AudioWave from './AudioWave';
import { DownloadCards } from './DownloadDialog';
import { useGapiring, type ModelState } from './useGapiring';

const STORAGE_KEY = 'imlogo:gapiring-text';
const ROLES = Object.keys(ROLE_LABELS);
const mb = (bytes: number) => `${Math.round(bytes / 1e6)} MB`;

const sectionLabel = 'font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted';

/** Bitta tanlanadigan pill: tanlangan — gradient, tanlanmagan — çegarali, öçiq — xira. */
const Pill: React.FC<{ selected: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }> = ({
    selected,
    disabled,
    onClick,
    children,
}) => (
    <button
        type="button"
        aria-pressed={selected}
        disabled={disabled}
        onClick={onClick}
        className={clsx(
            'inline-flex min-h-[38px] items-center rounded-full border px-3.5 text-sm font-medium transition-all duration-200',
            selected
                ? 'border-transparent bg-brand-gradient text-white shadow-glow'
                : 'border-line bg-white text-foreground hover:border-primary hover:text-primary',
            disabled && 'pointer-events-none opacity-40'
        )}
    >
        {children}
    </button>
);

const ModelCard: React.FC<{ state: ModelState; onLoad: () => void; onRemove: () => void }> = ({ state, onLoad, onRemove }) => {
    const pct = state.kind === 'downloading' ? Math.round((state.loaded / state.total) * 100) : 0;
    return (
        <section className={clsx(cardClass, 'mt-6 flex flex-col gap-4 p-5 sm:flex-row sm:items-center')}>
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                <LuCpu size={24} aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
                <p className="font-heading text-lg font-semibold">
                    Gapiring Edge <span className="font-mono text-xs font-medium text-muted">· int8 · {mb(MODEL_BYTES)}</span>
                </p>
                <p className="text-sm text-muted">
                    {state.kind === 'checking' && 'Model tekşirilmoqda…'}
                    {state.kind === 'absent' &&
                        'Model bir marta yuklanadi va brauzerda saqlanadi. Matn hech qayerga yuborilmaydi — ovoz şu qurilmada yaratiladi.'}
                    {state.kind === 'cached' && 'Model brauzerda saqlangan. Işga tuşirişga tayyor.'}
                    {state.kind === 'downloading' && `Yuklanmoqda: ${mb(state.loaded)} / ${mb(state.total)} (${pct}%)`}
                    {state.kind === 'initializing' && 'Model işga tuşirilmoqda…'}
                    {state.kind === 'ready' &&
                        `Tayyor · WebAssembly · ${state.threads > 1 ? `${state.threads} oqim` : 'bir oqim'}`}
                    {state.kind === 'error' && <span className="text-danger">Xato: {state.message}</span>}
                </p>
                {state.kind === 'downloading' && (
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-primary/10">
                        <div className="h-full rounded-full bg-brand-gradient transition-[width] duration-300" style={{ width: `${pct}%` }} />
                    </div>
                )}
            </div>
            <div className="flex shrink-0 gap-2">
                {(state.kind === 'absent' || state.kind === 'cached' || state.kind === 'error') && (
                    <AppButton onClick={onLoad} icon={<LuHardDriveDownload size={18} aria-hidden />}>
                        {state.kind === 'cached' ? 'Işga tuşiriş' : state.kind === 'error' ? 'Qayta urinish' : 'Modelni yuklaş'}
                    </AppButton>
                )}
                {(state.kind === 'cached' || state.kind === 'ready') && (
                    <AppButton variant="ghost" onClick={onRemove} icon={<LuTrash2 size={16} aria-hidden />}>
                        Öçiriş
                    </AppButton>
                )}
            </div>
        </section>
    );
};

/** /app/gapiring: brauzerdagi Gapiring (WASM), ilovalarni yuklab oliş va qöllanma. */
const GapiringView: React.FC = () => {
    const g = useGapiring();
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const [text, setText] = useState('');
    const [voice, setVoice] = useState('f1');
    const [role, setRole] = useState('assistant');
    const [manner, setManner] = useState('warm');
    const [pace, setPace] = useState<'' | 'slow' | 'fast'>('');

    useEffect(() => {
        try {
            setText(window.localStorage.getItem(STORAGE_KEY) ?? SAMPLES[0]);
        } catch {
            setText(SAMPLES[0]);
        }
    }, []);
    useEffect(() => {
        try {
            window.localStorage.setItem(STORAGE_KEY, text);
        } catch {
            // Xotira yopiq.
        }
    }, [text]);

    const manners = (ROLE_MANNERS as Record<string, string[]>)[role];
    const paceAllowed = (p: string) =>
        !p || ((PACE_MANNERS as Record<string, Record<string, string[]>>)[role]?.[p]?.includes(manner) ?? false);

    const pickRole = (r: string) => {
        setRole(r);
        const list = (ROLE_MANNERS as Record<string, string[]>)[r];
        if (!list.includes(manner)) setManner((DEFAULT_MANNER as Record<string, string>)[r] ?? (list.includes('warm') ? 'warm' : list[0]));
    };
    useEffect(() => {
        if (!paceAllowed(pace)) setPace('');
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [role, manner]);

    const insert = (tag: string) => {
        const input = inputRef.current;
        if (!input) return;
        const { selectionStart: a, selectionEnd: b } = input;
        const before = text.slice(0, a),
            after = text.slice(b);
        const piece = `${before && !/\s$/.test(before) ? ' ' : ''}${tag}${after && !/^\s/.test(after) ? ' ' : ''}`;
        setText(before + piece + after);
        requestAnimationFrame(() => {
            input.focus();
            input.setSelectionRange(a + piece.length, a + piece.length);
        });
    };

    const ready = g.model.kind === 'ready';
    const settings = { voice, role, manner, pace: pace || null };
    // Model yuklanmagan bölsa: avval yuklanadi, tayyor bölişi bilan sintez avtomatik boşlanadi.
    const [pending, setPending] = useState(false);
    const generate = () => {
        if (ready) return g.speak(text, settings);
        setPending(true);
        g.loadModel();
    };
    useEffect(() => {
        if (!pending) return;
        if (g.model.kind === 'ready') {
            setPending(false);
            g.speak(text, settings);
        } else if (g.model.kind === 'error' || g.model.kind === 'absent') setPending(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pending, g.model.kind]);

    const player = g.player.current;
    const hasAudio = !!player && player.samples.length > 0;
    const chars = useMemo(() => Array.from(text).length, [text]);

    return (
        <DashboardPage
            title="Gapiring — matnni ovozga aylantiriş"
            subtitle="Özbekça matndan nutqqa: matnni tabiiy ovozga aylantiring (text to speech) — töğridan-töğri brauzerda, bepul. Matn hech qayerga yuborilmaydi."
            actions={
                <AppButton variant="outline" href="/qollanma/gapiring" icon={<LuBookOpen size={18} aria-hidden />}>
                    Qöllanma
                </AppButton>
            }
        >
            <div className="mt-5 flex gap-3 rounded-2xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
                <LuShieldAlert size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                <p className="leading-relaxed">
                    <b>Kompyuter va telefon ilovalari hali imzolanmagan.</b> Birinçi örnatişda Windows SmartScreen kök oyna
                    çiqaradi, macOS esa ilovani bloklaydi — bu xavfli degani emas.{' '}
                    <a href="#yuklab-olish" className="font-medium text-primary underline underline-offset-2">
                        Yuklab oliş
                    </a>{' '}
                    tugmasini bosganingizda qanday aylanib ötiş qadamma-qadam körsatiladi.
                </p>
            </div>

            <ModelCard state={g.model} onLoad={g.loadModel} onRemove={g.removeModel} />

            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
                <section className={clsx(cardClass, 'flex flex-col overflow-hidden')}>
                    <div className="flex items-center justify-between border-b border-line px-4 py-2">
                        <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-primary">Özbekça matn</h2>
                        <div className="flex gap-1">
                            {SAMPLES.map((s, i) => (
                                <button
                                    key={i}
                                    type="button"
                                    onClick={() => setText(s)}
                                    className="inline-flex h-8 items-center rounded-full px-2.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted hover:bg-primary/10 hover:text-primary"
                                >
                                    Namuna {i + 1}
                                </button>
                            ))}
                        </div>
                    </div>
                    <textarea
                        ref={inputRef}
                        value={text}
                        onChange={e => setText(e.target.value)}
                        placeholder="Matnni kiriting… Lotin, kirill yoki yangi alifboda. Raqam va sanalar avtomatik sözga aylanadi."
                        spellCheck={false}
                        aria-label="Ovozga aylantiriladigan matn"
                        className="min-h-[220px] flex-1 resize-y bg-transparent p-4 text-base leading-relaxed caret-primary !outline-none placeholder:text-muted/60"
                    />
                    <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-3 py-2">
                        {EVENT_TAGS.map(t => (
                            <button
                                key={t.tag}
                                type="button"
                                onClick={() => insert(t.tag)}
                                title={`${t.tag} qöşadi`}
                                className="inline-flex h-8 items-center rounded-full border border-line bg-white px-3 text-sm hover:border-primary hover:text-primary"
                            >
                                {t.label}
                            </button>
                        ))}
                        <span className="ml-auto font-mono text-[11px] text-muted">{chars} belgi</span>
                    </div>
                    <div className="border-t border-line p-4">
                        {g.busy ? (
                            <AppButton variant="danger" expand onClick={g.stop} icon={<LuStopCircle size={18} aria-hidden />}>
                                Töxtatiş
                            </AppButton>
                        ) : (
                            <AppButton
                                expand
                                onClick={generate}
                                icon={<LuWand2 size={18} aria-hidden />}
                                className={clsx(
                                    (!text.trim() || g.model.kind === 'downloading' || g.model.kind === 'initializing') &&
                                        'pointer-events-none opacity-50'
                                )}
                            >
                                {ready ? 'Ovozga aylantiriş' : 'Modelni yuklab, ovozga aylantiriş'}
                            </AppButton>
                        )}
                        {g.error && <p className="mt-2 text-sm text-danger">Xato: {g.error}</p>}
                    </div>
                </section>

                <section className={clsx(cardClass, 'flex flex-col gap-5 p-4')}>
                    <div>
                        <p className={sectionLabel}>Ovoz</p>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                            {VOICES.map(v => (
                                <button
                                    key={v.id}
                                    type="button"
                                    aria-pressed={voice === v.id}
                                    onClick={() => setVoice(v.id)}
                                    className={clsx(
                                        'rounded-xl border p-3 text-left transition-all',
                                        voice === v.id ? 'border-primary bg-primary/10' : 'border-line bg-white hover:border-primary/50'
                                    )}
                                >
                                    <span className={clsx('block font-semibold', voice === v.id && 'text-primary')}>{v.label}</span>
                                    <span className="block text-xs text-muted">{v.hint}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <p className={sectionLabel}>Rol</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {ROLES.map(r => (
                                <Pill key={r} selected={role === r} onClick={() => pickRole(r)}>
                                    {ROLE_LABELS[r]}
                                </Pill>
                            ))}
                        </div>
                    </div>
                    <div>
                        <p className={sectionLabel}>{role === 'narrator' ? 'Janr' : 'Uslub'}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {manners.map(m => (
                                <Pill key={m} selected={manner === m} onClick={() => setManner(m)}>
                                    {MANNER_LABELS[m] ?? m}
                                </Pill>
                            ))}
                        </div>
                    </div>
                    <div>
                        <p className={sectionLabel}>Temp</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                            {PACE_LABELS.map(p => (
                                <Pill key={p.id} selected={pace === p.id} disabled={!paceAllowed(p.id)} onClick={() => setPace(p.id)}>
                                    {p.label}
                                </Pill>
                            ))}
                        </div>
                        <p className="mt-1.5 text-xs text-muted">Sekin/tez faqat ayrim uslublarda işlaydi.</p>
                    </div>
                </section>
            </div>

            {(hasAudio || g.busy) && player && (
                <section className={clsx(cardClass, 'mt-4 p-4')}>
                    <AudioWave player={player} version={g.tick} onChange={g.bump} />
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 pl-14">
                        <span className="font-mono text-xs text-muted">
                            {g.busy
                                ? 'Yaratilmoqda…'
                                : g.result &&
                                  [
                                      g.result.firstMs !== null && `birinçi tovuş ${Math.round(g.result.firstMs)} ms`,
                                      g.result.rtf > 0 && `real vaqtdan ${(1 / g.result.rtf).toFixed(1)}× tez`,
                                  ]
                                      .filter(Boolean)
                                      .join(' · ')}
                        </span>
                        {!g.busy && hasAudio && (
                            <button
                                type="button"
                                onClick={() => g.downloadWav(`gapiring-${Date.now()}.wav`)}
                                className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted hover:bg-primary/10 hover:text-primary"
                            >
                                <LuDownload size={14} aria-hidden />
                                WAV yuklab oliş
                            </button>
                        )}
                    </div>
                    {g.result && g.result.text && (
                        <details className="mt-2 pl-14 text-sm text-muted">
                            <summary className="cursor-pointer select-none">Model öqigan matn</summary>
                            <p className="mt-1 leading-relaxed">{g.result.text}</p>
                        </details>
                    )}
                </section>
            )}

            <section id="yuklab-olish" className="mt-10 scroll-mt-24">
                <h2 className="font-heading text-xl font-bold sm:text-2xl">Gapiring ilovasi: macOS, Windows va Android</h2>
                <p className="mt-1.5 max-w-2xl text-[15px] text-muted">
                    Ilovada kattaroq va sifatliroq modellar (Large, Large Pro), audiolar tarixi, internetsiz işlaş va AI agentlar
                    uçun MCP server bor. Qurilmangizga mos model avtomatik tavsiya qilinadi.
                </p>
                <DownloadCards className="mt-4" />
            </section>

            <section className={clsx(cardClass, 'mt-4 flex flex-col gap-3 p-5')}>
                <div className="flex items-center gap-2">
                    <LuSparkles size={18} className="text-primary" aria-hidden />
                    <h2 className="font-heading text-lg font-semibold">AI agentlar uçun (MCP)</h2>
                </div>
                <p className="text-[15px] text-muted">
                    Kompyuter ilovasi oçiq turganda Claude, Cursor, Codex kabi agentlar Gapiring orqali özbekça gapira oladi. Masalan,
                    Claude Code uçun:
                </p>
                <code className="block overflow-x-auto whitespace-nowrap rounded-xl bg-[#14121c] px-4 py-3 font-mono text-[13px] text-white">
                    claude mcp add --transport http gapiring http://127.0.0.1:8765/mcp
                </code>
                <p className="text-sm text-muted">
                    Claude Desktop, Cursor, VS Code, Codex va REST API haqida —{' '}
                    <Link href="/qollanma/gapiring" className="text-primary underline underline-offset-2">
                        Gapiring qöllanmasida
                    </Link>
                    .
                </p>
            </section>

            <section id="savollar" className="mt-10 scroll-mt-24">
                <h2 className="font-heading text-xl font-bold sm:text-2xl">Özbekça TTS haqida savol-javoblar</h2>
                <div className="mt-4 flex flex-col gap-2">
                    {gapiringFaqs.map(faq => (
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
                    <Link href="/qollanma/gapiring" className="text-primary underline underline-offset-2">
                        Gapiring qöllanmasi
                    </Link>{' '}
                    va{' '}
                    <Link href="/qollanma/matndan-nutqqa" className="text-primary underline underline-offset-2">
                        matndan nutqqa va nutqdan matnga: TTS va STT nima
                    </Link>
                    .
                </p>
            </section>

            <p className="mt-6 text-xs leading-relaxed text-muted">
                Gapiring by Gapi, an adaptation of Kyutai Pocket TTS (CC BY 4.0) —{' '}
                <a
                    href="https://huggingface.co/islomov/gapi-uz-gapiring-v2"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2"
                >
                    huggingface.co/islomov/gapi-uz-gapiring-v2
                </a>
                . Bu Gapi jamoasi ruxsati bilan qilingan mustaqil, notijorat ilova; Gapiʼning rasmiy mahsuloti emas.
            </p>
        </DashboardPage>
    );
};

export default GapiringView;
