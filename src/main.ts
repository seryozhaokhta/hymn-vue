// src/main.ts
import { createApp, watch } from 'vue';
import App from './App.vue';

import i18n, { LOCALE_STORAGE_KEY } from './i18n';
import router from './router';

import './assets/styles/variables.css';
import './assets/styles/styles.css';

// Запоминаем выбранный язык и держим <html lang> и <title> в актуальном состоянии
watch(
    i18n.global.locale,
    (locale) => {
        localStorage.setItem(LOCALE_STORAGE_KEY, locale);
        document.documentElement.lang = locale;
        document.title = i18n.global.t('title');
    },
    { immediate: true }
);

createApp(App)
    .use(i18n)
    .use(router)
    .mount('#app');
