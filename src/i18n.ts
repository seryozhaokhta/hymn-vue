// src/i18n.ts
import { createI18n } from 'vue-i18n';
import en from './locales/en.json';
import ru from './locales/ru.json';

export const LOCALE_STORAGE_KEY = 'hymn-locale';
const supported = ['en', 'ru'] as const;

function initialLocale(): string {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved && (supported as readonly string[]).includes(saved)) return saved;
    return navigator.language?.toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

const i18n = createI18n({
    legacy: false,
    locale: initialLocale(),
    fallbackLocale: 'en',
    messages: {
        en,
        ru,
    },
});

export default i18n;
