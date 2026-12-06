// composables/useTheme.ts

import { ref, watch } from 'vue';

const STORAGE_KEY = 'hymn-theme';

function initialDarkMode(): boolean {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

// Одно состояние на всё приложение
const isDarkMode = ref(initialDarkMode());

watch(
    isDarkMode,
    (dark) => {
        document.body.classList.toggle('dark', dark);
    },
    { immediate: true }
);

export function useTheme() {
    const toggleTheme = () => {
        isDarkMode.value = !isDarkMode.value;
        localStorage.setItem(STORAGE_KEY, isDarkMode.value ? 'dark' : 'light');
    };

    return {
        isDarkMode,
        toggleTheme,
    };
}
