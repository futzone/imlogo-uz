'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { deleteModel, isModelCached, MODEL_BYTES } from '@/lib/gapiring/model';
import { GapiringPlayer } from '@/lib/gapiring/player';
import type { FromWorker, SpeakSettings, ToWorker } from '@/lib/gapiring/protocol';
import { encodeWav } from '@/lib/gapiring/wav';

export type ModelState =
    | { kind: 'checking' }
    | { kind: 'absent' }
    | { kind: 'cached' }
    | { kind: 'downloading'; loaded: number; total: number }
    | { kind: 'initializing' }
    | { kind: 'ready'; threads: number }
    | { kind: 'error'; message: string };

export interface SynthResult {
    id: number;
    text: string;
    seconds: number;
    rtf: number;
    firstMs: number | null;
}

/** Gapiring worker'i, model holati va pleyer: sahifadagi barça mantiq. */
export const useGapiring = () => {
    const worker = useRef<Worker | null>(null);
    const player = useRef<GapiringPlayer | null>(null);
    const nextId = useRef(1);
    const activeId = useRef<number | null>(null);
    const [model, setModel] = useState<ModelState>({ kind: 'checking' });
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<SynthResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    // To'lqin va pleyer holatini qayta çiziş uçun.
    const [tick, setTick] = useState(0);
    const bump = useCallback(() => setTick(t => t + 1), []);

    useEffect(() => {
        isModelCached().then(
            cached => setModel(m => (m.kind === 'checking' ? { kind: cached ? 'cached' : 'absent' } : m)),
            () => setModel({ kind: 'absent' })
        );
        player.current = new GapiringPlayer(24000, bump);
        return () => {
            worker.current?.terminate();
            player.current?.stop();
        };
    }, [bump]);

    const ensureWorker = useCallback((): Worker => {
        if (worker.current) return worker.current;
        const w = new Worker(new URL('../../../lib/gapiring/gapiring.worker.ts', import.meta.url), { type: 'module' });
        w.onmessage = (event: MessageEvent<FromWorker>) => {
            const msg = event.data;
            switch (msg.type) {
                case 'progress':
                    setModel({ kind: 'downloading', loaded: msg.loaded, total: msg.total });
                    break;
                case 'stage':
                    setModel({ kind: 'initializing' });
                    break;
                case 'ready':
                    setModel({ kind: 'ready', threads: msg.threads });
                    break;
                case 'chunk':
                    if (msg.id === activeId.current) {
                        player.current?.push(msg.audio);
                        bump();
                    }
                    break;
                case 'done':
                    if (msg.id === activeId.current) {
                        activeId.current = null;
                        player.current?.endStream();
                        setBusy(false);
                        setResult({ id: msg.id, text: msg.text, seconds: msg.seconds, rtf: msg.rtf, firstMs: msg.firstMs });
                        bump();
                    }
                    break;
                case 'error':
                    if (msg.id === undefined) {
                        setModel({ kind: 'error', message: msg.message });
                        worker.current?.terminate();
                        worker.current = null;
                    } else if (msg.id === activeId.current) {
                        activeId.current = null;
                        player.current?.stop();
                        setBusy(false);
                        setError(msg.message);
                    }
                    break;
            }
        };
        // Worker umuman yuklanmasa (tarmoq, brauzer siyosati) — xabar kelmaydi, şuning uçun alohida ushlanadi.
        w.onerror = event => {
            event.preventDefault();
            setModel({ kind: 'error', message: event.message || 'Gapiring işga tuşmadi. Sahifani yangilab köring.' });
            activeId.current = null;
            setBusy(false);
            w.terminate();
            if (worker.current === w) worker.current = null;
        };
        worker.current = w;
        return w;
    }, [bump]);

    const send = (w: Worker, msg: ToWorker) => w.postMessage(msg);

    /** Modelni yuklaydi (keşda bölsa — faqat işga tuşiradi). */
    const loadModel = useCallback(() => {
        setError(null);
        setModel(m => (m.kind === 'cached' ? { kind: 'initializing' } : { kind: 'downloading', loaded: 0, total: MODEL_BYTES }));
        send(ensureWorker(), { type: 'load' });
    }, [ensureWorker]);

    const removeModel = useCallback(async () => {
        worker.current?.terminate();
        worker.current = null;
        player.current?.stop();
        activeId.current = null;
        setBusy(false);
        await deleteModel();
        setModel({ kind: 'absent' });
    }, []);

    const speak = useCallback(
        (text: string, options: SpeakSettings) => {
            if (model.kind !== 'ready' || !text.trim()) return;
            const id = nextId.current++;
            if (activeId.current !== null) send(ensureWorker(), { type: 'stop', id: activeId.current });
            activeId.current = id;
            setError(null);
            setResult(null);
            setBusy(true);
            player.current?.beginStream();
            send(ensureWorker(), { type: 'speak', id, text, options });
            bump();
        },
        [model.kind, ensureWorker, bump]
    );

    const stop = useCallback(() => {
        if (activeId.current === null) return;
        send(ensureWorker(), { type: 'stop', id: activeId.current });
    }, [ensureWorker]);

    const downloadWav = useCallback((name = 'gapiring.wav') => {
        const p = player.current;
        if (!p || !p.samples.length) return;
        const url = URL.createObjectURL(new Blob([encodeWav(p.samples, 24000) as BlobPart], { type: 'audio/wav' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, []);

    return { model, busy, result, error, tick, bump, player, loadModel, removeModel, speak, stop, downloadWav };
};
