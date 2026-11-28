/// <reference path="../pb_data/types.d.ts" />

/**
 * AI bilan ovozlashtirilgan diktantlar (Gapiring TTS, https://gapi.uz):
 *
 * - `dictations.audio_female` — ayol ovozi (`audio` — erkak ovozi);
 * - `dictations.ai` — kartochkadagi "AI" belgisi.
 * - Import: serverdagi `ai_dictations/manifest.json` (pb_hooks yonida) va
 *   audio fayllar bo'lsa, ulardagi diktantlar qo'shiladi. Shu nomli AI diktant
 *   bor bo'lsa, qayta qo'shilmaydi. Papka bo'lmasa, faqat maydonlar qo'shiladi.
 *   Manifest `sources/` dagi matnlardan `make_audio.py` bilan yasaladi.
 */

const importDir = () => $os.getenv('IMLOGO_AI_DICTATIONS_DIR') || `${__hooks}/../ai_dictations`;

migrate(
    app => {
        const dictations = app.findCollectionByNameOrId('dictations');
        const audio = dictations.fields.getByName('audio');
        dictations.fields.add(
            new FileField({
                name: 'audio_female',
                maxSelect: 1,
                maxSize: Math.max(audio.maxSize || 0, 20 * 1024 * 1024),
                mimeTypes: audio.mimeTypes || [],
            })
        );
        dictations.fields.add(new BoolField({ name: 'ai' }));
        app.save(dictations);

        let manifest;
        try {
            manifest = JSON.parse(toString($os.readFile(`${importDir()}/manifest.json`)));
        } catch (_) {
            return; // Import qilinadigan fayllar yo'q.
        }

        for (const item of manifest) {
            const exists = app.countRecords(
                'dictations',
                $dbx.exp('title = {:title} AND ai = TRUE', { title: item.title })
            );
            if (exists > 0) continue;

            const record = new Record(dictations);
            record.set('title', item.title);
            record.set('text', item.text);
            record.set('class', item.class);
            record.set('age', item.age);
            record.set('time', item.time);
            record.set('ai', true);
            record.set('audio', $filesystem.fileFromPath(`${importDir()}/${item.audio_m1}`));
            record.set('audio_female', $filesystem.fileFromPath(`${importDir()}/${item.audio_f1}`));
            app.save(record);
        }
    },
    app => {
        for (const record of app.findRecordsByFilter('dictations', 'ai = true', '', 0, 0)) {
            app.delete(record);
        }
        const dictations = app.findCollectionByNameOrId('dictations');
        dictations.fields.removeByName('audio_female');
        dictations.fields.removeByName('ai');
        app.save(dictations);
    }
);
