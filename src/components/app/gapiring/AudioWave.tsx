'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { LuPause, LuPlay } from 'react-icons/lu';

import { GapiringPlayer, peaksOf } from '@/lib/gapiring/player';

const BARS = 90;

const fmt = (s: number) => {
    const t = Math.round(s);
    return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

interface Props {
    player: GapiringPlayer;
    /** Audio özgarganda (yangi bölak, tugadi) qayta hisoblaş uçun. */
    version: number;
    onChange: () => void;
}

/**
 * Telegramdagidek ovozli xabar pleyeri: to'lqin çalinişi bilan töladi,
 * ustiga bosilsa yoki surilsa (sichqonça, barmoq) audio öşa joydan davom etadi.
 */
const AudioWave: React.FC<Props> = ({ player, version, onChange }) => {
    const ref = useRef<HTMLDivElement>(null);
    const [drag, setDrag] = useState<number | null>(null);
    const [, setFrame] = useState(0);

    // Çalinayotganda har kadrda pozitsiya yangilanadi.
    useEffect(() => {
        if (!player.playing) return;
        let raf = 0;
        const loop = () => {
            setFrame(f => f + 1);
            if (player.playing) raf = requestAnimationFrame(loop);
            else onChange();
        };
        raf = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(raf);
    }, [player, player.playing, version, onChange]);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const peaks = useMemo(() => peaksOf(player.samples, BARS), [player, version]);
    const duration = player.duration;
    const progress = drag ?? (duration ? player.position / duration : 0);
    const seekable = !player.streaming && duration > 0;

    const frac = (clientX: number) => {
        const r = ref.current!.getBoundingClientRect();
        return Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    };

    const onPointerDown = (e: React.PointerEvent) => {
        if (!seekable) return;
        (e.target as Element).setPointerCapture(e.pointerId);
        setDrag(frac(e.clientX));
    };
    const onPointerMove = (e: React.PointerEvent) => {
        if (drag !== null) setDrag(frac(e.clientX));
    };
    const onPointerUp = (e: React.PointerEvent) => {
        if (drag === null) return;
        const f = frac(e.clientX);
        setDrag(null);
        player.seek(f * duration);
        if (!player.playing) player.play(f * duration);
        onChange();
    };

    const toggle = () => {
        if (player.streaming) return;
        if (player.playing) player.pause();
        else player.play();
        onChange();
    };

    const keyboard = (e: React.KeyboardEvent) => {
        if (!seekable) return;
        const step = e.key === 'ArrowRight' ? 2 : e.key === 'ArrowLeft' ? -2 : 0;
        if (!step) return;
        e.preventDefault();
        player.seek(player.position + step);
        onChange();
    };

    return (
        <div className="flex items-center gap-3">
            <button
                type="button"
                onClick={toggle}
                disabled={player.streaming || !duration}
                aria-label={player.playing ? 'Pauza' : 'Tinglaş'}
                className={clsx(
                    'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-white transition-shadow disabled:opacity-50',
                    player.playing && 'shadow-glow'
                )}
            >
                {player.playing ? <LuPause size={20} aria-hidden /> : <LuPlay size={20} className="ml-0.5" aria-hidden />}
            </button>
            <div
                ref={ref}
                role="slider"
                tabIndex={seekable ? 0 : -1}
                aria-label="Audio pozitsiyasi"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(progress * duration)}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={() => setDrag(null)}
                onKeyDown={keyboard}
                className={clsx('relative flex h-10 flex-1 touch-none select-none items-center gap-[2px]', seekable && 'cursor-pointer')}
            >
                {peaks.map((v, i) => (
                    <span
                        key={i}
                        className={clsx(
                            'flex-1 rounded-full transition-colors duration-100',
                            (i + 0.5) / BARS <= progress ? 'bg-primary' : 'bg-primary/20'
                        )}
                        style={{ height: `${Math.max(10, Math.pow(v, 0.8) * 100)}%` }}
                    />
                ))}
                {drag !== null && (
                    <span aria-hidden className="absolute inset-y-0 w-0.5 rounded bg-primary" style={{ left: `${drag * 100}%` }} />
                )}
            </div>
            <span className={clsx('w-11 shrink-0 text-right font-mono text-xs', player.playing || drag !== null ? 'text-primary' : 'text-muted')}>
                {fmt(player.playing || drag !== null || player.position > 0 ? progress * duration : duration)}
            </span>
        </div>
    );
};

export default AudioWave;
