/**
 * Gapiring web porti tekshiruvi:  node --import ./scripts/ts-resolve.mjs scripts/gapiring-test.ts [ref.json] [model dir] [out.wav]
 *
 *  1. normalizer.ts + pocket-text.ts natijasi Dart (gapiring_core) chiqargan ref.json bilan solishtiriladi:
 *     normallashgan matn, bo'laklar, model matni va token ID'lari.
 *  2. Model papkasi berilsa, bitta gap onnxruntime-web (WASM, Node'da) orqali sintez qilinib WAV'ga yoziladi.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { normalizeUzbek } from '../src/lib/gapiring/normalizer.ts';
import { pocketText, splitText, tagsFor, UnigramTokenizer } from '../src/lib/gapiring/pocket-text.ts';
import { encodeWav } from '../src/lib/gapiring/wav.ts';
import * as ort from 'onnxruntime-web/wasm';

import { PocketTTS, setOrt } from '../src/lib/gapiring/engine.ts';

const [refPath, modelDir, outWav] = process.argv.slice(2);

type Ref = { input: string; norm: string; pieces: string[]; text: string; ids: number[] };

if (refPath) {
    const ref = JSON.parse(readFileSync(refPath, 'utf8')) as Ref[];
    const tok = modelDir ? new UnigramTokenizer(JSON.parse(readFileSync(join(modelDir, 'tokenizer.json'), 'utf8'))) : null;
    let bad = 0;
    for (const r of ref) {
        const norm = normalizeUzbek(r.input);
        const pieces = splitText(norm);
        const text = pocketText(pieces[0] ?? '', tagsFor('assistant', 'warm'));
        const problems: string[] = [];
        if (norm !== r.norm) problems.push(`norm\n   ts:   ${norm}\n   dart: ${r.norm}`);
        if (JSON.stringify(pieces) !== JSON.stringify(r.pieces)) problems.push('pieces');
        if (text !== r.text) problems.push('text');
        if (tok && tok.encode(text).join(',') !== r.ids.join(',')) problems.push('ids');
        if (problems.length) {
            bad++;
            console.log(`FAIL ${r.input}\n  ${problems.join('\n  ')}`);
        }
    }
    console.log(`${ref.length - bad}/${ref.length} holat Dart bilan bir xil${tok ? ' (token ID bilan)' : ''}`);
    if (bad) process.exitCode = 1;
}

if (modelDir && outWav) {
    const read = (p: string) => readFileSync(join(modelDir, p));
    // Node'da fetch(file://) yo'q: WASM ikkilik fayli to'g'ridan-to'g'ri beriladi (brauzerda /ort/ dan yuklanadi).
    ort.env.wasm.wasmBinary = readFileSync('node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm');
    ort.env.wasm.numThreads = 1;
    setOrt(ort as unknown as Parameters<typeof setOrt>[0]);
    const tts = await new PocketTTS().load({
        json: async p => JSON.parse(read(p).toString('utf8')),
        bytes: async p => new Uint8Array(read(p)),
    }, undefined, (process.env.ORT_OPT as 'all' | 'basic' | 'disabled' | undefined) ?? 'all');
    const chunks: Float32Array[] = [];
    const text = normalizeUzbek("Assalomu alaykum! Bugun 2-dekabr, soat 10:45. Imlo Go saytida Gapiring endi brauzerda ishlaydi.");
    const r = await tts.say(text, c => chunks.push(c), { voice: 'f1', role: 'assistant', manner: 'warm', seed: Number(process.env.SEED ?? 1) });
    writeFileSync(outWav, encodeWav(chunks, tts.sampleRate));
    console.log(`${outWav}: ${r.seconds.toFixed(1)} s audio, RTF ${r.rtf.toFixed(2)}, birinchi tovush ${Math.round(r.firstMs ?? 0)} ms`);
}
