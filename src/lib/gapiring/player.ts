/**
 * WebAudio pleyeri: sintez paytida bölaklar kelişi bilan uzluksiz çalinadi, tugagach esa
 * töliq audioni istalgan joydan (seek) qayta çaliş mumkin.
 */
export class GapiringPlayer {
    private ctx: AudioContext | null = null;
    private sources: AudioBufferSourceNode[] = [];
    private chunks: Float32Array[] = [];
    private full: AudioBuffer | null = null;
    /** ctx.currentTime ning audio boşiga mos qiymati (çalinayotgan paytda). */
    private origin = 0;
    private scheduledUntil = 0;
    private pausedAt = 0;
    playing = false;
    streaming = false;

    constructor(private sampleRate = 24000, private onEnd: () => void = () => undefined) {}

    private context(): AudioContext {
        this.ctx ??= new AudioContext({ sampleRate: this.sampleRate });
        if (this.ctx.state === 'suspended') void this.ctx.resume();
        return this.ctx;
    }

    /** Hozirgacha yig'ilgan audio davomiyligi, soniya. */
    get duration(): number {
        return this.chunks.reduce((a, c) => a + c.length, 0) / this.sampleRate;
    }

    /** Joriy pozitsiya, soniya. */
    get position(): number {
        if (!this.playing || !this.ctx) return this.pausedAt;
        return Math.min(this.duration, Math.max(0, this.ctx.currentTime - this.origin));
    }

    get samples(): Float32Array[] {
        return this.chunks;
    }

    private stopSources() {
        for (const s of this.sources) {
            s.onended = null;
            try {
                s.stop();
            } catch {
                // allaqaçon töxtagan
            }
        }
        this.sources = [];
    }

    /** Yangi sintez: avvalgisi töxtatiladi, keyingi bölaklar kelişi bilan çalinadi. */
    beginStream() {
        this.stopSources();
        this.chunks = [];
        this.full = null;
        this.pausedAt = 0;
        this.streaming = true;
        const ctx = this.context();
        this.origin = ctx.currentTime + 0.08;
        this.scheduledUntil = this.origin;
        this.playing = true;
    }

    push(audio: Float32Array) {
        this.chunks.push(audio);
        if (!this.streaming || !this.playing || !this.ctx) return;
        const ctx = this.ctx;
        const buffer = ctx.createBuffer(1, audio.length, this.sampleRate);
        buffer.copyToChannel(audio, 0);
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        // Generatsiya ortda qolsa, kelgan bölak darhol çalinadi (pozitsiya ham surildi).
        const at = Math.max(this.scheduledUntil, ctx.currentTime + 0.02);
        if (at > this.scheduledUntil) this.origin += at - this.scheduledUntil;
        source.start(at);
        this.scheduledUntil = at + buffer.duration;
        this.sources.push(source);
    }

    /** Sintez tugadi: töliq bufer tayyorlanadi, oxirgi bölak tugagach "tugadi" holati. */
    endStream() {
        this.streaming = false;
        this.full = null;
        const last = this.sources[this.sources.length - 1];
        if (this.playing && last) {
            last.onended = () => {
                if (!this.streaming && this.sources[this.sources.length - 1] === last) this.finish();
            };
        } else if (this.playing) this.finish();
    }

    private finish() {
        this.stopSources();
        this.playing = false;
        this.pausedAt = 0;
        this.onEnd();
    }

    private buffer(): AudioBuffer {
        if (!this.full) {
            const ctx = this.context();
            const n = this.chunks.reduce((a, c) => a + c.length, 0);
            const buffer = ctx.createBuffer(1, Math.max(1, n), this.sampleRate);
            let o = 0;
            for (const c of this.chunks) {
                buffer.copyToChannel(c, 0, o);
                o += c.length;
            }
            this.full = buffer;
        }
        return this.full;
    }

    /** Töliq audioni `from` soniyadan çaladi. */
    play(from = this.pausedAt) {
        if (this.streaming || !this.chunks.length) return;
        this.stopSources();
        const ctx = this.context();
        const start = Math.min(Math.max(0, from), Math.max(0, this.duration - 0.01));
        const source = ctx.createBufferSource();
        source.buffer = this.buffer();
        source.connect(ctx.destination);
        source.onended = () => {
            if (this.sources[0] === source) this.finish();
        };
        this.origin = ctx.currentTime + 0.02 - start;
        source.start(ctx.currentTime + 0.02, start);
        this.sources = [source];
        this.playing = true;
    }

    pause() {
        if (this.streaming) return;
        this.pausedAt = this.position;
        this.stopSources();
        this.playing = false;
    }

    seek(to: number) {
        if (this.streaming) return;
        if (this.playing) this.play(to);
        else this.pausedAt = Math.min(Math.max(0, to), this.duration);
    }

    stop() {
        this.streaming = false;
        this.stopSources();
        this.playing = false;
        this.pausedAt = 0;
    }
}

/** To'lqin uçun normallangan çöqqilar (0..1). */
export const peaksOf = (chunks: Float32Array[], bins: number): number[] => {
    const n = chunks.reduce((a, c) => a + c.length, 0);
    const out = new Array<number>(bins).fill(0);
    if (!n) return out;
    const per = n / bins;
    let i = 0;
    let bin = 0,
        sum = 0,
        count = 0;
    for (const c of chunks) {
        for (let k = 0; k < c.length; k++, i++) {
            const b = Math.min(bins - 1, Math.floor(i / per));
            if (b !== bin) {
                out[bin] = count ? Math.sqrt(sum / count) : 0;
                bin = b;
                sum = 0;
                count = 0;
            }
            sum += c[k] * c[k];
            count++;
        }
    }
    out[bin] = count ? Math.sqrt(sum / count) : 0;
    const max = Math.max(...out);
    return max ? out.map(v => v / max) : out;
};
