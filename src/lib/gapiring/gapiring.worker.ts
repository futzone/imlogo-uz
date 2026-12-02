/// <reference lib="webworker" />
/**
 * Gapiring Web Worker: modelni yuklaydi va sintez qiladi — sahifa hech qaçon qotmaydi.
 * onnxruntime-web /ort/ dan bundler'siz olinadi (scripts/copy-ort.mjs).
 */
import type * as Ort from 'onnxruntime-web';

import { PocketTTS, setOrt } from './engine';
import { cachedSource, downloadModel } from './model';
import { normalizeUzbek } from './normalizer';
import type { FromWorker, ToWorker } from './protocol';

declare const self: DedicatedWorkerGlobalScope;

const post = (message: FromWorker, transfer: Transferable[] = []) => self.postMessage(message, transfer);

let tts: Promise<PocketTTS> | null = null;
let threads = 1;
const stopped = new Set<number>();

const load = async (): Promise<PocketTTS> => {
    const ortUrl = new URL('/ort/ort.wasm.min.mjs', self.location.origin).href;
    const ort = (await import(/* webpackIgnore: true */ ortUrl)) as typeof Ort;
    ort.env.wasm.wasmPaths = new URL('/ort/', self.location.origin).href;
    // Ko'p oqim faqat cross-origin isolated sahifada (SharedArrayBuffer) mumkin.
    threads = self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1;
    ort.env.wasm.numThreads = threads;
    ort.env.wasm.simd = true;
    setOrt(ort);
    await downloadModel((loaded, total) => post({ type: 'progress', loaded, total }));
    post({ type: 'stage', stage: 'init' });
    return new PocketTTS().load(await cachedSource());
};

self.onmessage = async (event: MessageEvent<ToWorker>) => {
    const msg = event.data;
    if (msg.type === 'stop') {
        stopped.add(msg.id);
        return;
    }
    if (msg.type === 'load') {
        try {
            tts ??= load();
            const engine = await tts;
            post({ type: 'ready', threads, sampleRate: engine.sampleRate });
        } catch (error) {
            tts = null;
            post({ type: 'error', message: error instanceof Error ? error.message : String(error) });
        }
        return;
    }
    const { id, text, options } = msg;
    try {
        if (!tts) throw new Error('model yuklanmagan');
        const engine = await tts;
        const normalized = normalizeUzbek(text);
        const result = await engine.say(
            normalized,
            audio => post({ type: 'chunk', id, audio }, [audio.buffer]),
            { ...options, shouldStop: () => stopped.has(id) }
        );
        post({ type: 'done', id, seconds: result.seconds, rtf: result.rtf, firstMs: result.firstMs, text: normalized });
    } catch (error) {
        post({ type: 'error', id, message: error instanceof Error ? error.message : String(error) });
    } finally {
        stopped.delete(id);
    }
};
