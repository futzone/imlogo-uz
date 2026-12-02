import PocketBase, { ClientResponseError, RecordModel } from 'pocketbase';

import { BASE_URL } from './pocketbase';
import { packSample, StoredSample, unpackSample } from './storage';
import { TypingConfig, parseTypingConfig } from './typing/config';
import { TypingFlag, TypingLogEntry } from './typing/guard';
import { TypingResult } from './typing/result';
import { Work } from './types';

/**
 * Hisob (ixtiyoriy): kirish, tez yozish natijalarini serverda saqlash,
 * umumiy reyting va murojaatlar. Sessiya brauzer xotirasida
 * (`pocketbase_auth`) saqlanadi. Server sxemasi — `pocketbase/` papkasida.
 */

let client: PocketBase | null = null;

export const pb = (): PocketBase => {
    if (!client) {
        client = new PocketBase(BASE_URL);
        // Bir xil so'rovlar (masalan, reyting yorliqlari tez almashtirilganda) bekor qilinmasin.
        client.autoCancellation(false);
    }
    return client;
};

export interface Account {
    id: string;
    email: string;
    name: string;
    avatarUrl: string | null;
    /** Ro'yxatdan o'tgan sana (ISO). */
    createdAt: string;
}

/** PocketBase sanasi ("2026-02-25 05:27:05.102Z") → ISO; bo'sh bo'lsa — `null`. */
const isoDate = (value: unknown): string | null => (typeof value === 'string' && value ? value.replace(' ', 'T') : null);

/**
 * Foydalanuvchi rasmi manzili. Rasm `users` kolleksiyasida saqlanadi — view
 * (reyting, profil) qatorlari uchun ham shu yerdan olinadi.
 */
export const avatarUrl = (userId: string, avatar: unknown, thumb: '100x100' | '256x256' = '100x100'): string | null =>
    typeof avatar === 'string' && avatar
        ? pb().files.getURL({ id: userId, collectionId: '_pb_users_auth_', collectionName: 'users' }, avatar, { thumb })
        : null;

export const toAccount = (record: RecordModel): Account => ({
    id: record.id,
    email: record.email ?? '',
    name: record.name || (record.email ?? '').split('@')[0],
    avatarUrl: avatarUrl(record.id, record.avatar),
    createdAt: isoDate(record.created) ?? '',
});

/** Kirish so'rovi javob bermay qolsa, tugma "Kuting…" holatida qotib qolmasin. */
const AUTH_TIMEOUT_MS = 30_000;
const withTimeout = () => ({ signal: AbortSignal.timeout(AUTH_TIMEOUT_MS) });

/** Server xatosini foydalanuvchiga tushunarli matnga aylantiradi. */
export const accountErrorMessage = (error: unknown): string => {
    if (!(error instanceof ClientResponseError)) return 'Kutilmagan xatolik yuz berdi';
    if (error.originalError instanceof DOMException && error.originalError.name === 'TimeoutError') {
        return 'Server javob bermadi. Birozdan söng qayta urinib köring';
    }
    if (error.isAbort) return 'Sörov bekor qilindi';
    if (error.status === 0) return 'Server bilan aloqa yöq. Internetni tekşiring';
    const fields = (error.response?.data ?? {}) as Record<string, { code?: string }>;
    if (fields.email?.code === 'validation_not_unique') return 'Bu email bilan allaqaçon röyxatdan ötilgan';
    if (fields.email) return 'Email manzili notöğri';
    if (fields.password) return 'Parol kamida 8 ta belgidan iborat bölişi kerak';
    if (fields.name) return 'Ism juda uzun';
    if (fields.avatar) return 'Rasm 2 MB dan kiçik JPG, PNG yoki WEBP bölişi kerak';
    if (error.status === 400 && error.url.includes('auth-with-password')) return 'Email yoki parol notöğri';
    if (error.status === 429) return 'Juda köp uriniş. Birozdan söng qayta urinib köring';
    return error.message || 'Kutilmagan xatolik yuz berdi';
};

export const signIn = (email: string, password: string) =>
    pb().collection('users').authWithPassword(email.trim(), password, withTimeout());

export const signUp = async (name: string, email: string, password: string) => {
    await pb()
        .collection('users')
        .create(
            { name: name.trim(), email: email.trim(), password, passwordConfirm: password, emailVisibility: false },
            withTimeout()
        );
    return signIn(email, password);
};

/** Google oynasi yopilgani yoki ochilmagani haqidagi xato. */
export class OAuthPopupError extends Error {}

/**
 * Google orqali kirish. Oyna bosish paytida (sinxron) ochiladi — aks holda
 * brauzer uni bloklaydi. SDK oyna yopilganini sezmaydi va va'da abadiy
 * kutib qoladi, shuning uchun oyna kuzatiladi: yopilsa, `OAuthPopupError`.
 */
export const signInWithGoogle = () => {
    const width = Math.min(1024, window.innerWidth);
    const height = Math.min(768, window.innerHeight);
    const popup = window.open(
        '',
        'imlogo_oauth',
        `width=${width},height=${height},left=${(window.innerWidth - width) / 2},top=${(window.innerHeight - height) / 2},resizable,menubar=no`
    );
    if (!popup) return Promise.reject(new OAuthPopupError('Brauzer Google oynasini blokladi. Qalqib çiquvçi oynalarga ruxsat bering'));

    let timer: ReturnType<typeof setInterval> | undefined;
    const closed = new Promise<never>((_, reject) => {
        // Cross-origin isolated sahifada (/app/gapiring, COOP same-origin) oyna Google'ga ötişi bilan
        // aloqa uziladi va `popup.closed` doim true bölib qoladi — u yerda faqat vaqt çegarasi işlatiladi.
        if (window.crossOriginIsolated) {
            timer = setTimeout(() => reject(new OAuthPopupError('Google oynasi javob bermadi')), 180_000);
            return;
        }
        timer = setInterval(() => {
            if (popup.closed) reject(new OAuthPopupError('Google oynasi yopildi'));
        }, 500);
    });
    const auth = pb()
        .collection('users')
        .authWithOAuth2({
            provider: 'google',
            urlCallback: url => {
                popup.location.href = url;
            },
        });
    return Promise.race([auth, closed]).finally(() => {
        clearInterval(timer);
        clearTimeout(timer);
        if (!popup.closed) popup.close();
    });
};

/** Oxirgi faollik vaqtini yangilash (`pocketbase/pb_hooks/profiles.pb.js`). */
export const pingOnline = () => pb().send('/api/imlogo/ping', { method: 'POST', requestKey: null });

/**
 * Profil rasmini o'rnatish (`null` — o'chirish). Rasm brauzerda 256×256
 * JPEG ga kichraytiriladi: tez yuklanadi va EXIF (joylashuv va h.k.) ketadi.
 */
export const updateAvatar = async (id: string, file: File | null) =>
    pb()
        .collection('users')
        .update(id, { avatar: file ? await squareJpeg(file, 256) : null });

const squareJpeg = async (file: File, size: number): Promise<File> => {
    const bitmap = await createImageBitmap(file).catch(() => {
        throw new Error('Rasmni öqib bölmadi');
    });
    const side = Math.min(bitmap.width, bitmap.height);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.min(size, side);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Rasmni öqib bölmadi');
    // Markazdan kvadrat qirqiladi.
    context.drawImage(
        bitmap,
        (bitmap.width - side) / 2,
        (bitmap.height - side) / 2,
        side,
        side,
        0,
        0,
        canvas.width,
        canvas.height
    );
    bitmap.close();
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.88));
    if (!blob) throw new Error('Rasmni öqib bölmadi');
    return new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
};

export const updateName = (id: string, name: string) => pb().collection('users').update(id, { name: name.trim() });

/** Parolni almashtirish. Muvaffaqiyatdan so'ng PocketBase sessiyani bekor qiladi — qayta kiriladi. */
export const changePassword = async (account: Account, oldPassword: string, password: string) => {
    await pb().collection('users').update(account.id, { oldPassword, password, passwordConfirm: password });
    return signIn(account.email, password);
};

/** Parolni tiklash havolasini emailga yuboradi (serverda SMTP sozlangan bo'lishi kerak). */
export const requestPasswordReset = (email: string) =>
    pb().collection('users').requestPasswordReset(email.trim(), withTimeout());

// --- Tez yozish natijalari ---

interface TypingRecord extends RecordModel {
    local_id: string;
    mode: string;
    amount: number;
    punctuation: boolean;
    numbers: boolean;
    wpm: number;
    raw: number;
    accuracy: number;
    consistency: number;
    correct_chars: number;
    incorrect_chars: number;
    extra_chars: number;
    missed_chars: number;
    seconds: number;
    samples: StoredSample[] | null;
    flag_reasons: TypingFlag[] | null;
    created: string;
}

const fromTypingRecord = (record: TypingRecord): TypingResult => ({
    id: record.local_id || record.id,
    // PocketBase sanani "2026-02-25 05:27:05.102Z" ko'rinishida beradi.
    createdAt: record.created.replace(' ', 'T'),
    config: parseTypingConfig(record),
    wpm: record.wpm,
    raw: record.raw,
    accuracy: record.accuracy,
    consistency: record.consistency,
    correctChars: record.correct_chars,
    incorrectChars: record.incorrect_chars,
    extraChars: record.extra_chars,
    missedChars: record.missed_chars,
    seconds: record.seconds,
    samples: (record.samples ?? []).map(unpackSample),
    flags: record.flag_reasons?.length ? record.flag_reasons : undefined,
});

export const uploadTypingResult = (userId: string, result: TypingResult) =>
    pb()
        .collection('typing_results')
        .create(
            {
                user: userId,
                local_id: result.id,
                mode: result.config.mode,
                amount: result.config.amount,
                punctuation: result.config.punctuation,
                numbers: result.config.numbers,
                alphabet: result.config.alphabet,
                wpm: result.wpm,
                raw: result.raw,
                accuracy: result.accuracy,
                consistency: result.consistency,
                correct_chars: result.correctChars,
                incorrect_chars: result.incorrectChars,
                extra_chars: result.extraChars,
                missed_chars: result.missedChars,
                seconds: result.seconds,
                samples: result.samples.map(packSample),
            },
            { requestKey: null }
        );

/**
 * Server tekshiradigan mashq: so'zlarni server beradi, natijani esa bosishlar
 * logidan o'zi hisoblaydi (`pocketbase/pb_hooks/typing_api.pb.js`). Faqat
 * shunday natijalar reytingga kiradi; `uploadTypingResult` orqali yuklangani
 * (kirishdan oldingi yoki yuborilmay qolgan natijalar) faqat tarixda saqlanadi.
 */
export interface TypingTest {
    id: string;
    words: string[];
}

export const startTypingTest = (config: TypingConfig): Promise<TypingTest> =>
    pb().send<TypingTest>('/api/imlogo/typing/start', { method: 'POST', body: config, requestKey: null });

export interface TypingVerdict {
    result: TypingResult;
    /** Natija reytingga kirdimi. */
    ranked: boolean;
    flags: TypingFlag[];
}

export const submitTypingTest = async (testId: string, localId: string, log: TypingLogEntry[]): Promise<TypingVerdict> => {
    const response = await pb().send<{ record: TypingRecord; ranked: boolean; flags: TypingFlag[] }>(
        '/api/imlogo/typing/submit',
        { method: 'POST', body: { testId, localId, log }, requestKey: null }
    );
    return { result: fromTypingRecord(response.record), ranked: response.ranked, flags: response.flags };
};

/** Foydalanuvchining serverdagi natijalari, eng yangisi birinchi. */
export const fetchMyTypingResults = async (userId: string): Promise<TypingResult[]> => {
    const list = await pb()
        .collection('typing_results')
        .getList<TypingRecord>(1, 500, { filter: pb().filter('user = {:id}', { id: userId }), sort: '-created' });
    return list.items.map(fromTypingRecord);
};

// --- Diktantlar ---

interface WorkRecord extends RecordModel {
    work: Work;
}

/** Har bir diktant uchun oxirgi natija saqlanadi (qurilmadagi kabi). */
export const uploadWork = async (userId: string, work: Work) => {
    const data = { user: userId, dictation_id: work.id, ball: work.ball, baho: work.baho, worktime: work.worktime, work };
    const works = pb().collection('dictation_works');
    try {
        const existing = await works.getFirstListItem(
            pb().filter('user = {:user} && dictation_id = {:id}', { user: userId, id: work.id }),
            { fields: 'id', requestKey: null }
        );
        return works.update(existing.id, data, { requestKey: null });
    } catch (error) {
        if (error instanceof ClientResponseError && error.status === 404) return works.create(data, { requestKey: null });
        throw error;
    }
};

export const fetchMyWorks = async (userId: string): Promise<Work[]> => {
    const list = await pb()
        .collection('dictation_works')
        .getList<WorkRecord>(1, 500, { filter: pb().filter('user = {:id}', { id: userId }), sort: '-updated' });
    return list.items.map(record => record.work);
};

export const fetchMyWork = async (userId: string, dictationId: string): Promise<Work | null> => {
    try {
        const record = await pb()
            .collection('dictation_works')
            .getFirstListItem<WorkRecord>(pb().filter('user = {:user} && dictation_id = {:id}', { user: userId, id: dictationId }));
        return record.work;
    } catch (error) {
        if (error instanceof ClientResponseError && error.status === 404) return null;
        throw error;
    }
};

// --- Reyting ---

export type Board = 'typing' | 'dictation';
/** `week` — joriy hafta (dushanbadan, Toshkent vaqti), `prev_week` — o'tgan hafta. */
export type LeaderboardPeriod = 'all' | 'week' | 'prev_week';

/** View kolleksiyalardagi qator: ism, rasm (fayl nomi) va son ko'rsatkichlar. */
export type LeaderRow = { id: string; name: string; avatar?: string } & Record<string, number>;

const periodSuffix: Record<LeaderboardPeriod, string> = { all: '', week: '_week', prev_week: '_prev_week' };

const leaderboardCollection = (board: Board, period: LeaderboardPeriod) =>
    pb().collection(`${board}_leaderboard${periodSuffix[period]}`);

/**
 * Reyting: `metric` bo'yicha kamayish tartibida. `filter` — qatnashish sharti
 * (masalan, "games >= 10").
 */
export const fetchLeaderboard = async (
    board: Board,
    period: LeaderboardPeriod,
    metric: string,
    filter: string,
    limit = 50
): Promise<LeaderRow[]> => {
    const list = await leaderboardCollection(board, period).getList<LeaderRow & RecordModel>(1, limit, {
        filter,
        sort: `-${metric}`,
        skipTotal: true,
    });
    return list.items;
};

/** Foydalanuvchining shu reytingdagi o'rni (qatnashmagan bo'lsa — `null`). */
export const fetchMyRank = async (
    board: Board,
    period: LeaderboardPeriod,
    metric: string,
    filter: string,
    userId: string
): Promise<{ rank: number; row: LeaderRow } | null> => {
    const collection = leaderboardCollection(board, period);
    const mine = await collection.getList<LeaderRow & RecordModel>(1, 1, {
        filter: `(${filter}) && ${pb().filter('id = {:id}', { id: userId })}`,
        skipTotal: true,
    });
    const row = mine.items[0];
    if (!row) return null;
    const ahead = await collection.getList(1, 1, { filter: `(${filter}) && ${metric} > ${row[metric]}` });
    return { rank: ahead.totalItems + 1, row };
};

// --- Murojaatlar ---

export type FeedbackKind = 'xatolik' | 'taklif' | 'savol' | 'boshqa';

export const sendFeedback = (userId: string, kind: FeedbackKind, message: string, page: string) =>
    pb().collection('feedback').create({ user: userId, kind, message: message.trim(), page });

// --- Ochiq profil ---

export interface PublicProfile {
    id: string;
    name: string;
    avatarUrl: string | null;
    /** Ro'yxatdan o'tgan sana (ISO). */
    createdAt: string | null;
    /** Oxirgi faollik (ISO); hali belgilanmagan bo'lsa — `null`. */
    lastSeen: string | null;
}

export interface PublicTypingResult {
    id: string;
    mode: string;
    amount: number;
    wpm: number;
    accuracy: number;
    createdAt: string;
}

export interface PublicDictationResult {
    id: string;
    dictationId: string;
    title: string;
    ball: number;
    baho: number;
    updatedAt: string;
}

export interface ProfileDetails {
    profile: PublicProfile;
    /** Hamma vaqt reytingidagi qatorlar (qatnashmagan bo'lsa — `null`). */
    typing: LeaderRow | null;
    dictation: LeaderRow | null;
    /** Reytingdagi o'rni: eng tez (WPM) va eng ko'p ball. */
    typingRank: number | null;
    dictationRank: number | null;
    bestTyping: PublicTypingResult[];
    recentDictations: PublicDictationResult[];
}

const orNull = <T>(promise: Promise<T>) =>
    promise.catch(error => {
        if (error instanceof ClientResponseError && error.status === 404) return null;
        throw error;
    });

const rankBy = async (collection: string, metric: string, value: number) => {
    const ahead = await pb()
        .collection(collection)
        .getList(1, 1, { filter: pb().filter(`${metric} > {:value}`, { value }) });
    return ahead.totalItems + 1;
};

/** Foydalanuvchi profili: ochiq ma'lumotlar, reytingdagi o'rni va natijalari. */
export const fetchProfile = async (userId: string): Promise<ProfileDetails | null> => {
    const byUser = pb().filter('user = {:id}', { id: userId });
    const [record, typing, dictation, bestTyping, recentDictations] = await Promise.all([
        orNull(pb().collection('profiles').getOne(userId)),
        orNull(pb().collection('typing_leaderboard').getOne<LeaderRow & RecordModel>(userId)),
        orNull(pb().collection('dictation_leaderboard').getOne<LeaderRow & RecordModel>(userId)),
        pb().collection('typing_public').getList(1, 5, { filter: `${byUser} && accuracy >= 75`, sort: '-wpm', skipTotal: true }),
        pb().collection('dictation_public').getList(1, 5, { filter: byUser, sort: '-updated', skipTotal: true }),
    ]);
    if (!record) return null;

    const [typingRank, dictationRank] = await Promise.all([
        typing && typing.best_wpm > 0 ? rankBy('typing_leaderboard', 'best_wpm', typing.best_wpm) : null,
        dictation && dictation.total_ball > 0 ? rankBy('dictation_leaderboard', 'total_ball', dictation.total_ball) : null,
    ]);

    return {
        profile: {
            id: record.id,
            name: (record.name ?? '').trim() || 'Foydalanuvçi',
            avatarUrl: avatarUrl(record.id, record.avatar, '256x256'),
            createdAt: isoDate(record.created),
            lastSeen: isoDate(record.last_seen),
        },
        typing,
        dictation,
        typingRank,
        dictationRank,
        bestTyping: bestTyping.items.map(item => ({
            id: item.id,
            mode: item.mode,
            amount: item.amount,
            wpm: item.wpm,
            accuracy: item.accuracy,
            createdAt: isoDate(item.created) ?? '',
        })),
        recentDictations: recentDictations.items.map(item => ({
            id: item.id,
            dictationId: item.dictation_id,
            title: item.title || 'Diktant',
            ball: item.ball,
            baho: item.baho,
            updatedAt: isoDate(item.updated) ?? '',
        })),
    };
};

// --- Qiyin so'zlar ---

export interface HardWord {
    word: string;
    /** Shu so'zda kamida bir marta xato qilgan foydalanuvchilar. */
    users: number;
    /** Shu so'zni tergan foydalanuvchilar. */
    typists: number;
    attempts: number;
    mistakes: number;
    /** Xato ulushi, foizda. */
    errorRate: number;
}

export type HardWordsSort = 'users' | 'rate';

/** Kamida shuncha marta terilgan so'zlar "Eng qiyin" ro'yxatiga kiradi (tasodifiy 1/1 = 100% chiqmasin). */
export const HARD_WORDS_MIN_ATTEMPTS = 10;

/**
 * Tez yozishda eng ko'p xato qilinadigan so'zlar (`typing_hard_words` view):
 * `users` — eng ko'p odam xato qilgani, `rate` — xato ulushi eng yuqorisi.
 */
export const fetchHardWords = async (sort: HardWordsSort, limit = 50): Promise<HardWord[]> => {
    const list = await pb()
        .collection('typing_hard_words')
        .getList(1, limit, {
            sort: sort === 'users' ? '-users,-error_rate' : '-error_rate,-users',
            filter: sort === 'rate' ? `attempts >= ${HARD_WORDS_MIN_ATTEMPTS}` : '',
            skipTotal: true,
        });
    return list.items.map(item => ({
        word: item.word,
        users: item.users,
        typists: item.typists,
        attempts: item.attempts,
        mistakes: item.mistakes,
        errorRate: item.error_rate,
    }));
};
