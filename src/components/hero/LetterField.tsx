'use client';

import { useEffect, useRef } from 'react';
import clsx from 'clsx';

/**
 * Harflardan iborat 3D "zarralar" maydoni (hero foni).
 *
 * Mayda harflar birgalikda katta bitta harfni hosil qiladi (A, B, D …).
 * Harf almashganda butun shakl bir marta to'liq aylanadi, mayda harflar esa
 * prujina fizikasi bilan yangi harf shakliga oqib o'tadi.
 * Atrofda xuddi shunday, lekin kichikroq "yo'ldosh" harflar qalqib yuradi va
 * vaqti-vaqti bilan o'zlari ham boshqa harfga aylanadi.
 *
 * Kuchsiz qurilmalar uchun:
 *  - mayda harflar bitta atlas-canvasga oldindan chiziladi, kadrda faqat `drawImage`;
 *  - zarralar soni ekran, xotira va yadrolar soniga qarab tanlanadi;
 *  - kadr vaqti uzoq bo'lsa, zarralar soni avtomatik kamayadi;
 *  - kuchsiz telefonda ~30 kadr/s, devicePixelRatio cheklangan;
 *  - hero ekrandan chiqsa yoki tab yashirilsa, animatsiya to'xtaydi;
 *  - sensorli ekranda sichqoncha fizikasi umuman ulanmaydi.
 */

interface Props {
    /** Hosil qilinadigan katta harf */
    letter: string;
    /** Sichqoncha bilan aylantiriş va itariş (faqat sichqonchali qurilmada) */
    interactive?: boolean;
    reducedMotion: boolean;
    className?: string;
}

// Yangi özbek alifbosi
const ALPHABET = 'ABDEFGHIJKLMNOPQRSTUVXYZÖĞŞÇ'.split('');
// Mayda harflar atlasi: avval bosh harflar, keyin kichik harflar
const GLYPHS = [...ALPHABET, ...ALPHABET.map(l => l.toLocaleLowerCase('uz'))];

/** Katta harf o'zining mayda harflaridan tuziladi: "A" — a va A lardan. */
function glyphFor(letter: string) {
    const i = Math.max(0, ALPHABET.indexOf(letter));
    return Math.random() < 0.55 ? i + ALPHABET.length : i;
}
// Imlo Go palitrasi: binafsha, ko'k, to'q binafsha
const TONES = ['#6750A4', '#304fff', '#3107a3'];
const TONE_WEIGHTS = [0.58, 0.27, 0.15];
const CELL = 48; // atlas katagi (px)
const AMBIENT_SHARE = 0.07;
const SATELLITE_SHARE = 0.36;

// Yo'ldoshlar joylashuvi: ekran markaziga nisbatan (-1…1), matndan chetroqda
const ANCHORS_WIDE: [number, number][] = [
    [-0.8, -0.55], [0.78, -0.6], [-0.88, 0.12], [0.88, 0.18], [-0.6, 0.72], [0.62, 0.7],
];
const ANCHORS_TALL: [number, number][] = [
    [-0.66, -0.78], [0.68, -0.62], [-0.7, 0.8], [0.66, 0.68],
];

interface Group {
    u: number; v: number; // markaz (normallashgan)
    ph: number;           // qalqish fazasi
    s: number;            // masshtab (asosiy harf = 1)
    z: number;
    letter: string;
    spinStart: number;
    nextChange: number;
}

// Katta harf "dunyo" birliklarida shu balandlikda bo'ladi
const LETTER_HEIGHT = 820;
const SPIN_SECONDS = 2.8;

interface P {
    x: number; y: number; z: number;
    tx: number; ty: number; tz: number;
    vx: number; vy: number; vz: number;
    size: number;
    alpha: number;
    glyph: number;
    tone: number;
    seed: number;
    ambient: boolean;
    /** Guruh: 0 — asosiy harf, 1… — yo'ldoshlar, -1 — atrofda sochilgan */
    g: number;
}

interface Device {
    count: number;
    dprCap: number;
    lowEnd: boolean;
    finePointer: boolean;
}

function detectDevice(): Device {
    const nav = navigator as Navigator & {
        deviceMemory?: number;
        connection?: { saveData?: boolean };
    };
    const w = window.innerWidth;
    const mem = nav.deviceMemory ?? 8;
    const cores = nav.hardwareConcurrency ?? 8;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const lowEnd = mem <= 4 || cores <= 4 || !!nav.connection?.saveData;
    const veryLow = mem <= 2 || cores <= 2;

    let count = w < 640 ? 850 : w < 1024 ? 1200 : 2000;
    if (lowEnd) count *= 0.65;
    if (veryLow) count *= 0.65;

    return {
        count: Math.round(count),
        dprCap: lowEnd ? 1.25 : finePointer ? 2 : 1.5,
        lowEnd: lowEnd || (!finePointer && w < 640 && cores <= 6),
        finePointer,
    };
}

function pickTone() {
    const r = Math.random();
    let acc = 0;
    for (let i = 0; i < TONE_WEIGHTS.length; i++) {
        acc += TONE_WEIGHTS[i];
        if (r < acc) return i;
    }
    return 0;
}

function headingFont() {
    return getComputedStyle(document.body).getPropertyValue('--font-heading').trim() || 'system-ui';
}

/**
 * Harfni yashirin canvasga chizib, uning ichidagi nuqtalarni oladi.
 * Natija markazlashtirilgan va LETTER_HEIGHT ga masshtablangan (dunyo birliklari).
 */
const pointCache = new Map<string, Float32Array>();
/** `outline` — faqat harf cheti (kichik harflar kam nuqta bilan ham aniq o'qilishi uchun). */
function letterPoints(letter: string, outline = false): Float32Array {
    const key = outline ? letter + ':o' : letter;
    const cached = pointCache.get(key);
    if (cached) return cached;

    const S = 260;
    const c = document.createElement('canvas');
    c.width = S;
    c.height = S;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return new Float32Array(0);
    ctx.font = `700 ${Math.round(S * 0.62)}px ${headingFont()}, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000';
    ctx.fillText(letter, S / 2, S / 2);
    // Qalinroq bo'lishi uchun harf chetidan qo'shimcha chiziladi
    ctx.strokeStyle = '#000';
    ctx.lineWidth = S * 0.045;
    ctx.lineJoin = 'round';
    ctx.strokeText(letter, S / 2, S / 2);

    const data = ctx.getImageData(0, 0, S, S).data;
    const raw: number[] = [];
    let minX = S, maxX = 0, minY = S, maxY = 0;
    const on = (x: number, y: number) =>
        x >= 0 && y >= 0 && x < S && y < S && data[(y * S + x) * 4 + 3] > 128;
    for (let y = 0; y < S; y += 2) {
        for (let x = 0; x < S; x += 2) {
            if (on(x, y) && (!outline || !on(x - 3, y) || !on(x + 3, y) || !on(x, y - 3) || !on(x, y + 3))) {
                raw.push(x, y);
                if (x < minX) minX = x;
                if (x > maxX) maxX = x;
                if (y < minY) minY = y;
                if (y > maxY) maxY = y;
            }
        }
    }
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const k = LETTER_HEIGHT / Math.max(1, maxY - minY);
    const pts = new Float32Array(raw.length);
    for (let i = 0; i < raw.length; i += 2) {
        pts[i] = (raw[i] - cx) * k;
        pts[i + 1] = (raw[i + 1] - cy) * k;
    }
    pointCache.set(key, pts);
    return pts;
}

function letterTarget(pts: Float32Array, k = 1) {
    if (!pts.length) return { x: 0, y: 0, z: 0 };
    const j = Math.floor(Math.random() * (pts.length / 2)) * 2;
    const jitter = (LETTER_HEIGHT / 130) * 2;
    return {
        x: (pts[j] + (Math.random() - 0.5) * jitter) * k,
        y: (pts[j + 1] + (Math.random() - 0.5) * jitter) * k,
        z: (Math.random() - 0.5) * 90 * k,
    };
}

function randomLetter(...avoid: string[]) {
    let l = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    while (avoid.includes(l)) l = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    return l;
}

/** Guruh zarralarini yangi harfga yo'naltiradi (yengil sochilish bilan). */
function retarget(list: P[], g: number, letter: string, k: number, snap: boolean, force: number) {
    const pts = letterPoints(letter, g > 0);
    for (const p of list) {
        if (p.g !== g) continue;
        const t = letterTarget(pts, k);
        p.tx = t.x; p.ty = t.y; p.tz = t.z;
        p.glyph = glyphFor(letter);
        if (snap) {
            p.x = t.x; p.y = t.y; p.z = t.z;
            p.vx = p.vy = p.vz = 0;
        } else if (force > 0) {
            const a = Math.random() * Math.PI * 2;
            const f = (Math.random() * 3 + 1) * force;
            p.vx += Math.cos(a) * f;
            p.vy += Math.sin(a) * f;
            p.vz += (Math.random() - 0.5) * f * 4;
        }
    }
}

function ambientTarget() {
    const a = Math.random() * Math.PI * 2;
    const d = 380 + Math.random() * 480;
    return {
        x: Math.cos(a) * d * 1.2,
        y: Math.sin(a) * d * 0.75,
        z: (Math.random() - 0.5) * 300,
    };
}

/** Barcha mayda harflarni barcha ranglarda bitta canvasga chizadi (GPU uchun bitta tekstura). */
function buildAtlas(): HTMLCanvasElement {
    const atlas = document.createElement('canvas');
    atlas.width = GLYPHS.length * CELL;
    atlas.height = TONES.length * CELL;
    const ctx = atlas.getContext('2d');
    if (!ctx) return atlas;
    ctx.font = `600 ${Math.round(CELL * 0.72)}px ${headingFont()}, system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    TONES.forEach((tone, row) => {
        ctx.fillStyle = tone;
        GLYPHS.forEach((g, col) => {
            ctx.fillText(g, col * CELL + CELL / 2, row * CELL + CELL / 2 + CELL * 0.04);
        });
    });
    return atlas;
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function LetterField({ letter, interactive = true, reducedMotion, className }: Props) {
    const wrapRef = useRef<HTMLDivElement | null>(null);
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<P[]>([]);
    const letterRef = useRef(letter);
    const spinRequestRef = useRef(false);
    const redrawRef = useRef<() => void>(() => {});
    const firstRef = useRef(true);

    // Harf o'zgarganda: yangi nishonlar, yengil sochilish va bir marta aylanish
    useEffect(() => {
        letterRef.current = letter;
        if (firstRef.current) {
            firstRef.current = false;
            return;
        }
        const list = particlesRef.current;
        if (!list.length) return;
        retarget(list, 0, letter, 1, reducedMotion, 1);
        if (reducedMotion) redrawRef.current();
        else spinRequestRef.current = true;
    }, [letter, reducedMotion]);

    useEffect(() => {
        const wrap = wrapRef.current;
        const canvas = canvasRef.current;
        if (!wrap || !canvas) return;
        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        const device = detectDevice();
        const usePointer = interactive && device.finePointer && !reducedMotion;

        // --- zarralar ---
        const total = device.count;
        const tall = wrap.clientHeight > wrap.clientWidth * 1.2;
        const anchors = tall ? ANCHORS_TALL : ANCHORS_WIDE;
        const satScale = tall ? 0.36 : 0.34;

        // Guruhlar: 0 — asosiy harf, keyin yo'ldoshlar
        const groups: Group[] = [
            { u: 0, v: 0, ph: 0, s: 1, z: 0, letter: letterRef.current, spinStart: -1, nextChange: Infinity },
        ];
        const used = [letterRef.current];
        anchors.forEach(([u, v], i) => {
            const l = randomLetter(...used);
            used.push(l);
            groups.push({
                u, v,
                ph: Math.random() * Math.PI * 2,
                s: satScale * (0.85 + Math.random() * 0.3),
                z: (Math.random() - 0.5) * 200,
                letter: l,
                spinStart: -1,
                nextChange: 4 + i * 2 + Math.random() * 3,
            });
        });
        const satCount = groups.length - 1;
        const gCos = new Float32Array(groups.length);
        const gSin = new Float32Array(groups.length);
        const gX = new Float32Array(groups.length);
        const gY = new Float32Array(groups.length);
        const gZ = new Float32Array(groups.length);

        const mainCount = Math.floor(total * (1 - AMBIENT_SHARE - SATELLITE_SHARE));
        const perSat = Math.floor((total * SATELLITE_SHARE) / satCount);
        const list: P[] = [];
        for (let i = 0; i < total; i++) {
            let g = -1;
            if (i < mainCount) g = 0;
            else if (i < mainCount + perSat * satCount) g = 1 + Math.floor((i - mainCount) / perSat);
            const ambient = g === -1;
            const grp = groups[g];
            const t = ambient ? ambientTarget() : letterTarget(letterPoints(grp.letter, g > 0), grp.s);
            // Boshida harflar atrofdan "uchib kelib" yig'iladi
            const st = reducedMotion || ambient ? null : ambientTarget();
            list.push({
                x: st ? st.x * 1.4 : t.x, y: st ? st.y * 1.4 : t.y, z: st ? st.z : t.z,
                tx: t.x, ty: t.y, tz: t.z,
                vx: 0, vy: 0, vz: 0,
                size: ambient ? 11 + Math.random() * 6 : g === 0 ? 19 + Math.random() * 11 : 10 + Math.random() * 5,
                alpha: ambient ? 0.25 + Math.random() * 0.25 : g === 0 ? 0.85 + Math.random() * 0.15 : 0.75 + Math.random() * 0.25,
                glyph: ambient ? Math.floor(Math.random() * GLYPHS.length) : glyphFor(grp.letter),
                tone: pickTone(),
                seed: Math.random(),
                ambient,
                g,
            });
        }
        particlesRef.current = list;
        // Kadr vaqti uzoq bo'lsa shu son kamayadi (atrofdagi harflar birinchi bo'lib ketadi)
        let active = total;

        let atlas = buildAtlas();
        let cancelled = false;
        document.fonts?.ready.then(() => {
            if (cancelled) return;
            // Shrift yuklangach: atlas va katta harf shaklini qayta hisoblaymiz
            atlas = buildAtlas();
            pointCache.clear();
            groups[0].letter = letterRef.current;
            groups.forEach((grp, g) => retarget(list, g, grp.letter, grp.s, reducedMotion, 0));
            if (reducedMotion) draw(0, false);
        });

        // --- o'lcham ---
        let width = 0;
        let height = 0;
        let dpr = 1;
        const resize = () => {
            width = wrap.clientWidth;
            height = wrap.clientHeight;
            dpr = Math.min(window.devicePixelRatio || 1, device.dprCap);
            canvas.width = Math.max(1, Math.round(width * dpr));
            canvas.height = Math.max(1, Math.round(height * dpr));
        };
        resize();

        // --- sichqoncha ---
        const pointer = { x: -9999, y: -9999, active: false };
        const angles = { rotX: 0, rotY: 0, targetX: 0, targetY: 0 };
        const resetPointer = () => {
            pointer.active = false;
            angles.targetX = 0;
            angles.targetY = 0;
        };
        const onMove = (e: MouseEvent) => {
            const rect = wrap.getBoundingClientRect();
            const px = e.clientX - rect.left;
            const py = e.clientY - rect.top;
            if (px >= 0 && px <= rect.width && py >= 0 && py <= rect.height) {
                pointer.x = px;
                pointer.y = py;
                pointer.active = true;
                angles.targetY = (px / rect.width - 0.5) * 0.5;
                angles.targetX = -(py / rect.height - 0.5) * 0.35;
            } else {
                resetPointer();
            }
        };

        // --- chizish ---
        const FOCAL = 680;
        const PERSP = FOCAL / (FOCAL + 340);
        const HOVER_R = 170;
        const HOVER_R2 = HOVER_R * HOVER_R;

        function draw(time: number, physics: boolean, step = 1) {
            if (!width || !height || !ctx) return;

            if (physics) {
                if (spinRequestRef.current) {
                    spinRequestRef.current = false;
                    groups[0].spinStart = time;
                }
                // Yo'ldoshlar o'z vaqtida boshqa harfga aylanadi
                for (let g = 1; g < groups.length; g++) {
                    const grp = groups[g];
                    if (time < grp.nextChange) continue;
                    grp.letter = randomLetter(letterRef.current, ...groups.map(x => x.letter));
                    grp.spinStart = time;
                    grp.nextChange = time + 8 + Math.random() * 6;
                    retarget(list, g, grp.letter, grp.s, false, 0.5);
                }
                const ease = 1 - Math.pow(0.95, step);
                angles.rotX += (angles.targetX - angles.rotX) * ease;
                angles.rotY += (angles.targetY - angles.rotY) * ease;
            }

            // Katta harf maydon balandligining ~80% ini egallaydi, eniga sig'adi
            const fit = Math.max(0.35, Math.min(1.5, (height * 0.8) / (LETTER_HEIGHT * PERSP), (width * 0.9) / (720 * PERSP)));
            // Ekran chetlari dunyo birliklarida (yo'ldoshlarni joylash uchun)
            const halfW = width / 2 / (fit * PERSP);
            const halfH = height / 2 / (fit * PERSP);

            // Har guruh uchun: markaz va o'z aylanishi (sin/cos oldindan)
            for (let g = 0; g < groups.length; g++) {
                const grp = groups[g];
                let spin = 0;
                if (physics && grp.spinStart >= 0) {
                    const t = (time - grp.spinStart) / SPIN_SECONDS;
                    if (t >= 1) grp.spinStart = -1;
                    else spin = easeInOut(t) * Math.PI * 2;
                }
                // Harf o'qilishi uchun asosan old tomoni bilan turadi, ozgina tebranadi
                const sway = physics ? Math.sin(time * 0.4 + grp.ph) * (g ? 0.35 : 0.22) : 0.12;
                const a = sway + spin;
                gCos[g] = Math.cos(a);
                gSin[g] = Math.sin(a);
                // Qalqib yurish: sekin suzish + yengil tebranish
                const fx = physics ? Math.sin(time * 0.23 + grp.ph) * 0.07 + Math.sin(time * 0.9 + grp.ph * 2) * 0.012 : 0;
                const fy = physics ? Math.cos(time * 0.31 + grp.ph) * 0.08 + Math.sin(time * 1.3 + grp.ph) * 0.015 : 0;
                gX[g] = (grp.u + fx) * halfW;
                gY[g] = (grp.v + fy) * halfH;
                gZ[g] = grp.z;
            }

            const rotY = physics ? angles.rotY : 0;
            const rotX = (physics ? angles.rotX : 0) + 0.06;
            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);
            const cx = width / 2;
            const cy = height / 2;
            const springK = 0.028 * step;
            const damping = Math.pow(0.88, step);
            const usePtr = physics && pointer.active;
            const sizeK = Math.min(Math.max(fit, 0.75), 1.1);

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < active; i++) {
                const p = list[i];

                if (physics) {
                    const amp = p.ambient ? 4 : 2;
                    p.vx += (p.tx + Math.sin(time * 2 + p.seed * 11) * amp - p.x) * springK;
                    p.vy += (p.ty + Math.cos(time * 1.8 + p.seed * 8) * amp - p.y) * springK;
                    p.vz += (p.tz + Math.sin(time * 2.2 + p.seed * 14) * amp * 1.2 - p.z) * springK;
                }

                // Guruh ichidagi aylanish + guruh markazi, so'ng umumiy burilish va proyeksiya
                let wx = p.x;
                let wy = p.y;
                let wz = p.z;
                if (p.g >= 0) {
                    const c = gCos[p.g];
                    const sn = gSin[p.g];
                    wx = p.x * c - p.z * sn + gX[p.g];
                    wz = p.x * sn + p.z * c + gZ[p.g];
                    wy = p.y + gY[p.g];
                }
                const x1 = wx * cosY - wz * sinY;
                const z1 = wx * sinY + wz * cosY;
                const y2 = wy * cosX - z1 * sinX;
                const z2 = wy * sinX + z1 * cosX;
                const persp = FOCAL / (FOCAL + z2 + 340);
                if (persp <= 0) continue;
                const scale = persp * fit;
                const sx = cx + x1 * scale;
                const sy = cy + y2 * scale;

                let hover = 0;
                if (usePtr) {
                    const dx = sx - pointer.x;
                    const dy = sy - pointer.y;
                    const d2 = dx * dx + dy * dy;
                    if (d2 < HOVER_R2) {
                        const d = Math.sqrt(d2) || 1;
                        hover = Math.pow(1 - d / HOVER_R, 1.7);
                        const push = 16 * hover * step;
                        const rx = (dx / d) * push;
                        const ry = (dy / d) * push;
                        p.vx += (rx - ry * 0.28) * 1.35;
                        p.vy += (ry + rx * 0.28) * 1.35;
                        p.vz += (Math.random() - 0.5) * push * 1.6;
                    }
                }

                if (physics) {
                    p.vx *= damping; p.vy *= damping; p.vz *= damping;
                    p.x += p.vx * step; p.y += p.vy * step; p.z += p.vz * step;
                }

                const depth = Math.max(0.6, Math.min(1, (z2 + 500) / 700));
                const twinkle = physics ? Math.sin(time * 2.4 + p.seed * 40) * 0.15 + 0.85 : 0.9;
                const alpha = Math.min(1, (p.alpha * depth * twinkle + hover * 0.5) * 1.1) * (p.ambient ? 0.5 : 1);
                const s = p.size * persp * sizeK * (1 + hover * 0.6);
                if (s < 2 || alpha < 0.03) continue;

                ctx.globalAlpha = alpha;
                ctx.drawImage(atlas, p.glyph * CELL, p.tone * CELL, CELL, CELL, sx - s / 2, sy - s / 2, s, s);
            }
            ctx.globalAlpha = 1;
        }

        redrawRef.current = () => draw(0, false);

        const ro = new ResizeObserver(() => {
            resize();
            if (reducedMotion) draw(0, false);
        });
        ro.observe(wrap);

        // Harakatni kamaytiriş yoqilgan: bitta statik kadr
        if (reducedMotion) {
            draw(0, false);
            return () => {
                cancelled = true;
                ro.disconnect();
            };
        }

        // --- animatsiya sikli ---
        let raf = 0;
        let running = false;
        let visible = true;
        let last = 0;
        let time = 0;
        let ema = 16.7;
        let frames = 0;
        const minInterval = device.lowEnd ? 30 : 0; // kuchsiz telefonda ~30 kadr/s

        const loop = (now: number) => {
            raf = requestAnimationFrame(loop);
            const dt = last ? now - last : 16.7;
            if (dt < minInterval) return;
            last = now;
            const clamped = Math.min(dt, 50);
            time += clamped / 1000;
            draw(time, true, clamped / 16.7);

            // Moslashuvchan sifat: kadr sekin bo'lsa harflarni kamaytiramiz
            ema = ema * 0.92 + dt * 0.08;
            frames++;
            if (frames > 45 && ema > (minInterval ? 45 : 24) && active > 200) {
                active = Math.max(200, Math.floor(active * 0.8));
                frames = 0;
            }
        };
        const start = () => {
            if (running || !visible || document.hidden) return;
            running = true;
            last = 0;
            raf = requestAnimationFrame(loop);
        };
        const stop = () => {
            running = false;
            cancelAnimationFrame(raf);
        };

        const io = new IntersectionObserver(
            entries => {
                visible = entries[0].isIntersecting;
                if (visible) start();
                else stop();
            },
            { threshold: 0 }
        );
        io.observe(wrap);
        const onVisibility = () => (document.hidden ? stop() : start());
        document.addEventListener('visibilitychange', onVisibility);

        if (usePointer) {
            window.addEventListener('mousemove', onMove, { passive: true });
            document.addEventListener('mouseleave', resetPointer);
        }
        start();

        return () => {
            cancelled = true;
            stop();
            io.disconnect();
            ro.disconnect();
            document.removeEventListener('visibilitychange', onVisibility);
            window.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseleave', resetPointer);
        };
    }, [interactive, reducedMotion]);

    return (
        <div
            ref={wrapRef}
            aria-hidden
            className={clsx('pointer-events-none absolute inset-0 overflow-hidden', className)}
        >
            <canvas ref={canvasRef} className="block h-full w-full" />
        </div>
    );
}
