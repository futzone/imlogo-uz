// Node'da src/ fayllarini import qilish uchun: kengaytmasiz nisbiy importlarga ".ts" qo'shadi
// (Next.js bundler'i bunga muhtoj emas, Node'ning type stripping'i esa aniq yo'l talab qiladi).
import { registerHooks } from 'node:module';

registerHooks({
    resolve(specifier, context, next) {
        try {
            return next(specifier, context);
        } catch (error) {
            if (specifier.startsWith('.') && !/\.[cm]?[jt]s$/.test(specifier)) return next(`${specifier}.ts`, context);
            throw error;
        }
    },
});
