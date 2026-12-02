/// <reference path="../pb_data/types.d.ts" />

/**
 * Gapiring ilovasi relizlari ham `app_releases` da: gapiring-windows,
 * gapiring-macos, gapiring-android (CI: .github/workflows/gapiring-release.yml).
 */
const base = ['windows', 'macos'];
const gapiring = ['gapiring-windows', 'gapiring-macos', 'gapiring-android'];

migrate(
    app => {
        const collection = app.findCollectionByNameOrId('app_releases');
        collection.fields.getByName('platform').values = [...base, ...gapiring];
        app.save(collection);
    },
    app => {
        for (const platform of gapiring) {
            try {
                app.delete(app.findFirstRecordByData('app_releases', 'platform', platform));
            } catch {
                // Yozuv yöq.
            }
        }
        const collection = app.findCollectionByNameOrId('app_releases');
        collection.fields.getByName('platform').values = base;
        app.save(collection);
    }
);
