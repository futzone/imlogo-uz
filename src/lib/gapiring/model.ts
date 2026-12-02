/**
 * Gapiring Edge (int8) modeli: Hugging Face'dan bir marta yuklanadi va brauzerning Cache Storage'ida saqlanadi.
 * Fayllar va hajmlar Imlo Go repo'sidagi gapiring/core/lib/src/catalog.dart (edge) bilan bir xil.
 */
import type { ModelSource } from './engine';

export const HF_REPO = 'islomov/gapi-uz-gapiring-v2';
const BASE = `https://huggingface.co/${HF_REPO}/resolve/main/edge/`;
const CACHE = 'gapiring-edge-v2';

export const MODEL_FILES: { path: string; size: number }[] = [
    { path: 'bundle.json', size: 10703 },
    { path: 'tokenizer.json', size: 130097 },
    { path: 'voices/f1.bin', size: 266240 },
    { path: 'voices/m1.bin', size: 266240 },
    { path: 'text_conditioner_int8.onnx', size: 8274203 },
    { path: 'flow_lm_main_int8.onnx', size: 76290641 },
    { path: 'flow_lm_flow_int8.onnx', size: 10048804 },
    { path: 'mimi_decoder_int8.onnx', size: 22599552 },
];

export const MODEL_BYTES = MODEL_FILES.reduce((a, f) => a + f.size, 0);

const url = (path: string) => BASE + path;

/** Model to'liq keşda bormi. */
export const isModelCached = async (): Promise<boolean> => {
    if (typeof caches === 'undefined') return false;
    const cache = await caches.open(CACHE);
    for (const f of MODEL_FILES) if (!(await cache.match(url(f.path)))) return false;
    return true;
};

export const deleteModel = async (): Promise<void> => {
    if (typeof caches !== 'undefined') await caches.delete(CACHE);
};

/** Yetişmagan fayllarni yuklaydi (yuklanganlari qayta yuklanmaydi). onProgress(baytlar, jami). */
export const downloadModel = async (onProgress: (loaded: number, total: number) => void, signal?: AbortSignal) => {
    const cache = await caches.open(CACHE);
    let done = 0;
    for (const f of MODEL_FILES) {
        if (await cache.match(url(f.path))) {
            done += f.size;
            onProgress(done, MODEL_BYTES);
            continue;
        }
        const response = await fetch(url(f.path), { signal });
        if (!response.ok || !response.body) throw new Error(`${f.path}: HTTP ${response.status}`);
        const reader = response.body.getReader();
        const parts: Uint8Array[] = [];
        let got = 0;
        for (;;) {
            const { done: end, value } = await reader.read();
            if (end) break;
            parts.push(value);
            got += value.length;
            onProgress(done + Math.min(got, f.size), MODEL_BYTES);
        }
        const blob = new Blob(parts as BlobPart[]);
        await cache.put(url(f.path), new Response(blob, { headers: { 'Content-Length': String(blob.size) } }));
        done += f.size;
        onProgress(done, MODEL_BYTES);
    }
};

/** Keşdagi modelni engine uchun manba sifatida beradi. */
export const cachedSource = async (): Promise<ModelSource> => {
    const cache = await caches.open(CACHE);
    const get = async (path: string) => {
        const r = await cache.match(url(path));
        if (!r) throw new Error(`model keşda yöq: ${path}`);
        return r;
    };
    return {
        json: async path => (await get(path)).json(),
        bytes: async path => new Uint8Array(await (await get(path)).arrayBuffer()),
    };
};
