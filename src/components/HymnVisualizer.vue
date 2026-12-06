<!-- src/components/HymnVisualizer.vue -->

<template>
    <main id="hymn-container">
        <section v-for="(section, sectionIndex) in data.sections" :key="sectionIndex" class="hymn-section hymn-grid"
            :ref="el => registerSection(el as HTMLElement | null, sectionIndex)">
            <aside class="section-meta micro">
                <span class="numeral">{{ roman(sectionIndex + 1) }}</span>
                <span class="range">{{ section.lines[0].number }}–{{ section.lines[section.lines.length - 1].number }}</span>
            </aside>
            <div class="section-lines">
                <HymnLine v-for="line in section.lines" :key="line.number" :line="line"
                    :activeLineNumber="activeLineNumber" @setActiveLine="setActiveLine" />
            </div>
        </section>

        <!-- Оглавление по разделам и номер строки посреди экрана -->
        <nav class="toc micro" :class="{ away: atEnd }" :aria-label="$t('contents')">
            <button v-for="(section, i) in data.sections" :key="i" class="toc-item"
                :class="{ on: i === currentSection }" :aria-current="i === currentSection ? 'true' : undefined"
                :title="section.name" @click="toSection(i)">{{ roman(i + 1) }}</button>
            <span class="where" aria-hidden="true">{{ currentLine ?? '—' }}<span class="of">/{{ lineCount }}</span></span>
        </nav>
    </main>
</template>

<script lang="ts">
import { defineComponent, ref, computed, nextTick, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { flight } from '@/composables/cardFlight';
import gsap from 'gsap';
import { useI18n } from 'vue-i18n';
import HymnLine from './HymnLine.vue';
import dataEn from '@/assets/data/data-en.json';
import dataRu from '@/assets/data/data-ru.json';
import { roman } from '@/utils/structure';

interface Transliterations {
    transliteration: string;
    word_by_word: string;
    simplified: string;
}

interface HymnLineData {
    number: string;
    sumerian_text: string;
    transliterations: Transliterations;
    morpheme_to_symbol_indices?: number[][];
    translation: string;
    explanation: string;
}

interface Section {
    name: string;
    lines: HymnLineData[];
}

export default defineComponent({
    name: 'HymnVisualizer',
    components: { HymnLine },
    setup() {
        const { locale } = useI18n();

        const data = computed<{ sections: Section[] }>(() => (locale.value === 'ru' ? dataRu : dataEn));
        const route = useRoute();
        const router = useRouter();

        // Открытая строка живёт в адресе: #/text/67 можно отправить другу,
        // а «назад» в браузере возвращает к предыдущей строке
        const activeLineNumber = ref<string | null>(null);
        const setActiveLine = (n: string | null) => {
            activeLineNumber.value = n;
            if (routeLine() !== n) router.replace({ name: 'text', params: { line: n ?? '' } });
        };

        // Открываем строку и ставим её посреди экрана.
        // Сразу после перехода — без плавной прокрутки, чтобы не пролистывать весь текст.
        const openLine = (n: string, smooth: boolean) => {
            setActiveLine(n);
            nextTick(() => {
                const el = document.getElementById(`line-${n}`);
                el?.closest('.hymn-section')?.classList.remove('pending');
                el?.scrollIntoView({ behavior: smooth && !reduceMotion ? 'smooth' : 'auto', block: 'center' });
                // карточка с главного экрана долетает до своей строки
                if (flight.line === n && el) {
                    requestAnimationFrame(() => {
                        const row = el.querySelector('.line-row') ?? el;
                        flight.target = row.getBoundingClientRect();
                    });
                }
            });
        };
        const routeLine = () => (typeof route.params.line === 'string' && route.params.line) || null;
        // ссылка из комментария или «назад» в браузере
        watch(routeLine, n => {
            if (n === activeLineNumber.value) return;
            if (n) openLine(n, true);
            else activeLineNumber.value = null;
        });

        // --- Клавиатура: ↑/↓ — соседняя строка, Esc — закрыть ---
        const order = computed(() => data.value.sections.flatMap(s => s.lines.map(l => l.number)));
        const onKey = (e: KeyboardEvent) => {
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            const t = e.target as HTMLElement;
            if (t.closest('input, textarea, select, [contenteditable]')) return;
            if (e.key === 'Escape' && activeLineNumber.value) {
                setActiveLine(null);
                return;
            }
            const step = e.key === 'ArrowDown' || e.key === 'j' ? 1 : e.key === 'ArrowUp' || e.key === 'k' ? -1 : 0;
            if (!step) return;
            e.preventDefault();
            const list = order.value;
            // ничего не открыто — начинаем со строки посреди экрана
            const from = activeLineNumber.value ?? currentLine.value;
            const i = from ? list.indexOf(from) : -1;
            const next = activeLineNumber.value || i < 0 ? list[Math.min(list.length - 1, Math.max(0, i + step))] : from;
            if (next) openLine(next, true);
        };

        // --- Где мы: строка посреди экрана и её раздел (для оглавления) ---
        const currentLine = ref<string | null>(null);
        const atEnd = ref(false); // внизу выходные данные — оглавление уступает им место
        const currentSection = computed(() => {
            const n = currentLine.value;
            return n ? data.value.sections.findIndex(s => s.lines.some(l => l.number === n)) : 0;
        });
        let lineObserver: IntersectionObserver | null = null;
        let endObserver: IntersectionObserver | null = null;
        const toSection = (i: number) => {
            sectionEls[i]?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        };

        // --- Появление раздела на экране ---
        // Строки проступают снизу вверх одна за другой, без лишнего движения.
        const sectionEls: HTMLElement[] = [];
        const registerSection = (el: HTMLElement | null, i: number) => {
            if (el) sectionEls[i] = el;
        };

        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        let observer: IntersectionObserver | null = null;

        const unfold = (section: HTMLElement) => {
            const rows = section.querySelectorAll<HTMLElement>('.line-row');
            gsap.fromTo(
                rows,
                { y: 10, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, ease: 'power3.out', stagger: 0.025, clearProps: 'transform,opacity' }
            );
            section.classList.remove('pending');
        };


        onMounted(() => {
            window.addEventListener('keydown', onKey);
            const n = routeLine();
            if (n) openLine(n, false);

            if ('IntersectionObserver' in window) {
                // узкая полоса посреди экрана: строка, которая её пересекает, — текущая
                lineObserver = new IntersectionObserver(
                    entries => {
                        for (const entry of entries)
                            if (entry.isIntersecting) currentLine.value = entry.target.id.slice(5);
                    },
                    { rootMargin: '-50% 0px -50% 0px' }
                );
                document.querySelectorAll('.line').forEach(el => lineObserver!.observe(el));
                nextTick(() => {
                    const foot = document.querySelector('.colophon');
                    if (!foot) return;
                    endObserver = new IntersectionObserver(([e]) => (atEnd.value = e.isIntersecting));
                    endObserver.observe(foot);
                });
            }

            if (reduceMotion || !('IntersectionObserver' in window)) return;
            sectionEls.forEach(el => el.classList.add('pending'));
            observer = new IntersectionObserver(
                entries => {
                    for (const entry of entries) {
                        if (!entry.isIntersecting) continue;
                        observer?.unobserve(entry.target);
                        unfold(entry.target as HTMLElement);
                    }
                },
                { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
            );
            sectionEls.forEach(el => observer!.observe(el));
        });

        onBeforeUnmount(() => {
            observer?.disconnect();
            lineObserver?.disconnect();
            endObserver?.disconnect();
            window.removeEventListener('keydown', onKey);
        });

        return {
            data,
            activeLineNumber,
            setActiveLine,
            registerSection,
            roman,
            currentLine,
            atEnd,
            currentSection,
            toSection,
            lineCount: order.value.length,
        };
    },
});
</script>

<style scoped>
#hymn-container {
    padding: 10vh var(--gutter) 0;
}

.hymn-grid {
    display: grid;
    grid-template-columns: var(--meta-col) 1fr;
    column-gap: var(--gutter);
}

.section-meta {
    display: flex;
    flex-direction: column;
    gap: 2px;
    align-self: start;
    position: sticky;
    top: 56px;
    padding-top: 2px;
}

.numeral {
    color: var(--ink);
}

.range {
    font-family: var(--font-mono);
    letter-spacing: 0;
}

.hymn-section {
    padding: 28px 0 56px;
    border-top: 1px solid var(--rule);
}

/* До появления на экране строки скрыты, чтобы раздел развернулся при прокрутке */
.hymn-section.pending :deep(.line-row) {
    opacity: 0;
}

/* Оглавление: внизу левой колонки, где стоят метки разделов */
.toc {
    position: fixed;
    left: calc(max(0px, (100vw - 1280px) / 2) + var(--gutter));
    bottom: 24px;
    width: var(--meta-col);
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 10px;
    z-index: 5;
    transition: opacity 0.3s ease;
}

.toc.away {
    opacity: 0;
    pointer-events: none;
}

.toc-item {
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    font: inherit;
    letter-spacing: inherit;
    color: var(--ink-3);
    transition: color 0.2s ease;
}

.toc-item:hover,
.toc-item.on {
    color: var(--ink);
}

.where {
    flex-basis: 100%;
    font-family: var(--font-mono);
    letter-spacing: 0;
    font-variant-numeric: tabular-nums;
    color: var(--clay);
}

.of {
    color: var(--ink-3);
}

@media (max-width: 760px) {
    .toc {
        display: none;
    }

    .hymn-grid {
        grid-template-columns: 1fr;
    }

    .section-meta {
        position: static;
        flex-direction: row;
        gap: 12px;
        margin-bottom: 12px;
    }

}
</style>
