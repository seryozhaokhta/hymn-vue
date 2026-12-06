// src/router.ts
// Две страницы: главный экран с картинками и текст гимна.
// Хеш-история — сайт статический, серверу не нужно знать о маршрутах.
import { createRouter, createWebHashHistory } from 'vue-router';
import HomeView from './views/HomeView.vue';

const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: '/', name: 'home', component: HomeView },
        // /text/67 — текст, открытый на строке 67
        { path: '/text/:line?', name: 'text', component: () => import('./components/HymnVisualizer.vue') },
        { path: '/:rest(.*)*', redirect: '/' },
    ],
    scrollBehavior(to, from, saved) {
        if (saved) return saved;
        // открыли или закрыли строку внутри текста — страницу не трогаем
        if (to.name === 'text' && from.name === 'text') return false;
        // к строке прокручивает сама страница текста, когда она отрисуется
        if (to.name === 'text' && to.params.line) return false;
        return { top: 0 };
    },
});

export default router;
