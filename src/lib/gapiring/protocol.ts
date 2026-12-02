/** Sahifa va Gapiring worker'i orasidagi xabarlar. */
import type { SayOptions } from './engine';

export type SpeakSettings = Omit<SayOptions, 'shouldStop' | 'chunkFrames'>;

export type ToWorker =
    | { type: 'load' }
    | { type: 'speak'; id: number; text: string; options: SpeakSettings }
    | { type: 'stop'; id: number };

export type FromWorker =
    | { type: 'progress'; loaded: number; total: number }
    | { type: 'stage'; stage: string }
    | { type: 'ready'; threads: number; sampleRate: number }
    | { type: 'chunk'; id: number; audio: Float32Array }
    | { type: 'done'; id: number; seconds: number; rtf: number; firstMs: number | null; text: string }
    | { type: 'error'; id?: number; message: string };
