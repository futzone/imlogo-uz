/**
 * Gapiring Edge v2 brauzer runtime'i (onnxruntime-web, WebAssembly): pocket_onnx.py sikli.
 * Manba: huggingface.co/islomov/gapi-uz-gapiring-v2, runtime/web/pocket_tts.js
 * ("Gapiring by Gapi, an adaptation of Kyutai Pocket TTS", CC BY 4.0). Asl fayldan farqi:
 * ort global emas, import qilinadi; model fayllari istalgan manbadan (Cache Storage, disk) olinadi;
 * TypeScript turlari.
 */
import type * as Ort from 'onnxruntime-web';

import { PIECE, pocketText, splitText, tagsFor, UnigramTokenizer } from './pocket-text';

type Tensor = Ort.Tensor;

/**
 * onnxruntime-web moduli tashqaridan beriladi: brauzerda u bundler'dan o'tmasdan /ort/ dan yuklanadi
 * (worker va threadlar shunda barqaror işlaydi), Node testida esa npm paketidan.
 */
let ort: typeof Ort;
export const setOrt = (module: typeof Ort) => {
    ort = module;
};

interface StateEntry {
    input_name: string;
    output_name: string;
    dtype: string;
    shape: number[];
    fill?: string;
}

export interface BundleMeta {
    sample_rate: number;
    frame_rate: number;
    latent_dim: number;
    conditioning_dim: number;
    temperature: number;
    eos_threshold: number;
    min_frames_before_eos: number;
    tokens_per_second_estimate: number;
    gen_seconds_padding: number;
    fade_in_samples: number;
    voice_shapes: Record<string, number[]>;
    flow_lm_state_manifest: StateEntry[];
    mimi_state_manifest: StateEntry[];
}

/** Model fayllarini beruvchi manba (yo'l: "bundle.json", "voices/f1.bin", ...). */
export interface ModelSource {
    json: (path: string) => Promise<unknown>;
    bytes: (path: string) => Promise<Uint8Array>;
}

export interface SayOptions {
    voice?: string;
    role?: string;
    manner?: string | null;
    pace?: string | null;
    serious?: boolean;
    hesitant?: boolean;
    /** Bo'laklar orasidagi sukut, soniya. */
    pause?: number;
    seed?: number;
    chunkFrames?: number;
    shouldStop?: () => boolean;
}

export interface SpeakResult {
    firstMs: number | null;
    seconds: number;
    rtf: number;
}

const GRAPHS = ['text_conditioner', 'flow_lm_main', 'flow_lm_flow', 'mimi_decoder'] as const;

function mulberry32(seed: number) {
    return () => {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export class PocketTTS {
    meta!: BundleMeta;
    tok!: UnigramTokenizer;
    s = {} as Record<(typeof GRAPHS)[number], Ort.InferenceSession>;
    voices: Record<string, { emb: Tensor; state: Tensor[] | null }> = {};
    ldim = 0;
    dim = 0;

    get sampleRate() {
        return this.meta.sample_rate;
    }

    async load(
        source: ModelSource,
        onProgress: (graph: string) => void = () => undefined,
        graphOptimizationLevel: 'disabled' | 'basic' | 'extended' | 'all' = 'all'
    ): Promise<this> {
        this.meta = (await source.json('bundle.json')) as BundleMeta;
        this.tok = new UnigramTokenizer((await source.json('tokenizer.json')) as ConstructorParameters<typeof UnigramTokenizer>[0]);
        const opts: Ort.InferenceSession.SessionOptions = { executionProviders: ['wasm'], graphOptimizationLevel };
        for (const n of GRAPHS) {
            onProgress(n);
            this.s[n] = await ort.InferenceSession.create(await source.bytes(`${n}_int8.onnx`), opts);
        }
        for (const [v, shape] of Object.entries(this.meta.voice_shapes)) {
            const raw = await source.bytes(`voices/${v}.bin`);
            const data = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength));
            this.voices[v] = { emb: new ort.Tensor('float32', data, shape), state: null };
        }
        this.ldim = this.meta.latent_dim;
        this.dim = this.meta.conditioning_dim;
        return this;
    }

    initState(manifest: StateEntry[]): Tensor[] {
        return manifest.map(m => {
            const size = m.shape.reduce((a, b) => a * b, 1);
            if (m.dtype === 'int64') return new ort.Tensor('int64', new BigInt64Array(size), m.shape);
            if (m.dtype === 'bool') return new ort.Tensor('bool', new Uint8Array(size).fill(m.fill === 'ones' ? 1 : 0), m.shape);
            return new ort.Tensor('float32', new Float32Array(size), m.shape);
        });
    }

    async main(sequence: Tensor, textEmb: Tensor, states: Tensor[]): Promise<[Tensor, number, Tensor[]]> {
        const feed: Record<string, Tensor> = { sequence, text_embeddings: textEmb };
        this.meta.flow_lm_state_manifest.forEach((m, i) => {
            feed[m.input_name] = states[i];
        });
        const out = await this.s.flow_lm_main.run(feed);
        return [
            out.conditioning,
            (out.eos_logit.data as Float32Array)[0],
            this.meta.flow_lm_state_manifest.map(m => out[m.output_name]),
        ];
    }

    async voiceState(v: string): Promise<Tensor[]> {
        const voice = this.voices[v];
        if (!voice) throw new Error(`ovoz topilmadi: ${v}`);
        if (!voice.state) {
            const empty = new ort.Tensor('float32', new Float32Array(0), [1, 0, this.ldim]);
            voice.state = (await this.main(empty, voice.emb, this.initState(this.meta.flow_lm_state_manifest)))[2];
        }
        return voice.state;
    }

    /** Istalgan uzunlikdagi matn: bo'laklab aytiladi, orasida `pause` soniya sukut. onChunk — 24 kHz Float32 audio. */
    async say(text: string, onChunk: (audio: Float32Array) => void, options: SayOptions = {}) {
        const { voice = 'f1', role = 'assistant', manner, pace, serious, hesitant, pause = 0.25, ...opts } = options;
        const tags = tagsFor(role, manner, { pace, serious, hesitant });
        const [limit, hard] = (PIECE as Record<string, number[]>)[role] ?? [];
        const pieces = splitText(text, limit, hard);
        const t0 = performance.now(),
            rate = this.meta.sample_rate;
        let firstMs: number | null = null,
            seconds = 0;
        for (let i = 0; i < pieces.length && !opts.shouldStop?.(); i++) {
            if (i && pause > 0) {
                onChunk(new Float32Array(Math.round(pause * rate)));
                seconds += pause;
            }
            const r = await this.speak(pieces[i], tags, voice, onChunk, opts);
            firstMs ??= r.firstMs;
            seconds += r.seconds;
        }
        return { firstMs, seconds, rtf: seconds ? (performance.now() - t0) / 1000 / seconds : 0, pieces: pieces.length };
    }

    async speak(
        text: string,
        tags: string,
        voice: string,
        onChunk: (audio: Float32Array) => void,
        { seed = 1, chunkFrames = 3, shouldStop = () => false }: SayOptions = {}
    ): Promise<SpeakResult> {
        const m = this.meta,
            rand = mulberry32(seed),
            std = Math.sqrt(m.temperature);
        const t0 = performance.now();
        let t = pocketText(text, tags);
        if (!'.!?…'.includes(t[t.length - 1])) t += '.';
        const ids = this.tok.encode(t);
        const emb = (
            await this.s.text_conditioner.run({
                token_ids: new ort.Tensor('int64', BigInt64Array.from(ids.map(BigInt)), [1, ids.length]),
            })
        ).text_embeddings;
        const emptySeq = new ort.Tensor('float32', new Float32Array(0), [1, 0, this.ldim]);
        let st = (await this.main(emptySeq, emb, await this.voiceState(voice)))[2];
        const maxGen = Math.floor((ids.length / m.tokens_per_second_estimate + m.gen_seconds_padding) * m.frame_rate);
        const after = (text.split(/\s+/).filter(Boolean).length <= 4 ? 3 : 1) + 2;
        let dstate = this.initState(m.mimi_state_manifest);
        let seq = new ort.Tensor('float32', new Float32Array(this.ldim).fill(NaN), [1, 1, this.ldim]);
        const emptyTxt = new ort.Tensor('float32', new Float32Array(0), [1, 0, this.dim]);
        const s0 = new ort.Tensor('float32', new Float32Array([0]), [1, 1]),
            s1 = new ort.Tensor('float32', new Float32Array([1]), [1, 1]);
        let pending: Float32Array[] = [],
            eosStep: number | null = null,
            first = true,
            firstMs: number | null = null,
            samples = 0;
        const decode = async (lat: Float32Array[]) => {
            const data = new Float32Array(lat.length * this.ldim);
            lat.forEach((l, i) => data.set(l, i * this.ldim));
            const feed: Record<string, Tensor> = { latent: new ort.Tensor('float32', data, [1, lat.length, this.ldim]) };
            m.mimi_state_manifest.forEach((x, i) => {
                feed[x.input_name] = dstate[i];
            });
            const out = await this.s.mimi_decoder.run(feed);
            dstate = m.mimi_state_manifest.map(x => out[x.output_name]);
            return new Float32Array(out.audio.data as Float32Array);
        };
        const emit = (audio: Float32Array) => {
            if (first) {
                const n = Math.min(m.fade_in_samples, audio.length);
                for (let i = 0; i < n; i++) audio[i] *= i / m.fade_in_samples;
                first = false;
                firstMs = performance.now() - t0;
            }
            samples += audio.length;
            onChunk(audio);
        };
        for (let step = 0; step < maxGen && !shouldStop(); step++) {
            const [cond, eos, ns] = await this.main(seq, emptyTxt, st);
            st = ns;
            if (eos > m.eos_threshold && eosStep === null && step >= m.min_frames_before_eos) eosStep = step;
            if (eosStep !== null && step >= eosStep + after) break;
            const noise = new Float32Array(this.ldim);
            for (let i = 0; i < this.ldim; i += 2) {
                const u = Math.max(rand(), 1e-12),
                    v = rand(),
                    r = Math.sqrt(-2 * Math.log(u)) * std;
                noise[i] = r * Math.cos(2 * Math.PI * v);
                if (i + 1 < this.ldim) noise[i + 1] = r * Math.sin(2 * Math.PI * v);
            }
            const flow = (
                await this.s.flow_lm_flow.run({ c: cond, s: s0, t: s1, x: new ort.Tensor('float32', noise, [1, this.ldim]) })
            ).flow_dir.data as Float32Array;
            const latent = new Float32Array(this.ldim);
            for (let i = 0; i < this.ldim; i++) latent[i] = noise[i] + flow[i];
            seq = new ort.Tensor('float32', latent, [1, 1, this.ldim]);
            pending.push(latent);
            if (first || pending.length >= chunkFrames) {
                emit(await decode(pending));
                pending = [];
            }
        }
        if (pending.length) emit(await decode(pending));
        const seconds = samples / m.sample_rate;
        return { firstMs, seconds, rtf: (performance.now() - t0) / 1000 / Math.max(seconds, 1e-6) };
    }
}
