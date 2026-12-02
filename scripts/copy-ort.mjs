// onnxruntime-web fayllarini public/ort/ ga ko'chiradi: Gapiring worker'i ularni bundler'siz yuklaydi.
// `npm run dev` va `npm run build` dan oldin avtomatik işlaydi (public/ort git'ga kirmaydi).
import { copyFileSync, mkdirSync } from 'node:fs';

const files = ['ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm'];
mkdirSync('public/ort', { recursive: true });
for (const f of files) copyFileSync(`node_modules/onnxruntime-web/dist/${f}`, `public/ort/${f}`);
console.log(`onnxruntime-web -> public/ort (${files.length} fayl)`);
