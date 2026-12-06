<!-- src/components/HymnLine.vue -->

<template>
    <div class="line" :id="'line-' + line.number" :class="{ active: isActive, dimmed: activeLineNumber && !isActive }">
        <div class="line-row">
            <span class="line-num">{{ line.number }}</span>
            <button class="line-text" :aria-expanded="isActive"
                :aria-label="$t(isActive ? 'closeLine' : 'openLine', { n: line.number }) + ': ' + line.translation"
                @click="toggleDetails">
                <template v-for="(part, i) in translationParts" :key="i">
                    <sup v-if="part.uncertain" class="uncertain">?</sup>
                    <template v-else>{{ part.text }}</template>
                </template>
            </button>
        </div>

        <div class="details" ref="detailsElement">
            <div class="details-inner">
                <SumerianTransliteration :sumerianText="line.sumerian_text"
                    :transliterationText="line.transliterations.transliteration"
                    :morphemeToSymbolIndices="line.morpheme_to_symbol_indices" :active="isActive" />

                <dl class="readings">
                    <dt class="micro">{{ $t('gloss') }}</dt>
                    <dd>{{ line.transliterations.word_by_word }}</dd>
                    <dt class="micro">{{ $t('reading') }}</dt>
                    <dd class="reading">{{ line.transliterations.simplified }}</dd>
                </dl>

                <div class="commentary">
                    <span class="micro">{{ $t('explanation') }}</span>
                    <p>
                        <template v-for="(part, i) in explanationParts" :key="i">
                            <RouterLink v-if="part.line" class="ref" :to="{ name: 'text', params: { line: part.line } }">{{
                                part.text }}</RouterLink>
                            <template v-else>{{ part.text }}</template>
                        </template>
                    </p>
                </div>
            </div>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, PropType, ref, watch, onMounted, computed } from 'vue';
import gsap from 'gsap';
import SumerianTransliteration from './SumerianTransliteration.vue';
import { splitUncertain, linkLineRefs } from '@/utils/structure';
import dataEn from '@/assets/data/data-en.json';

const LINE_NUMBERS = new Set(dataEn.sections.flatMap(s => s.lines.map(l => l.number)));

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

export default defineComponent({
    name: 'HymnLine',
    components: { SumerianTransliteration },
    props: {
        line: { type: Object as PropType<HymnLineData>, required: true },
        activeLineNumber: { type: String as PropType<string | null>, default: null },
    },
    emits: ['setActiveLine'],
    setup(props, { emit }) {
        const detailsElement = ref<HTMLElement | null>(null);
        const isActive = computed(() => props.activeLineNumber === props.line.number);
        const translationParts = computed(() => splitUncertain(props.line.translation));
        const explanationParts = computed(() => linkLineRefs(props.line.explanation, n => LINE_NUMBERS.has(n)));

        watch(isActive, (open) => {
            const el = detailsElement.value;
            if (!el) return;
            gsap.killTweensOf(el);
            if (open) {
                gsap.set(el, { display: 'block' });
                gsap.fromTo(el, { height: 0, opacity: 0 }, {
                    height: 'auto', opacity: 1, duration: 0.45, ease: 'power3.out',
                    onComplete: () => { el.style.height = 'auto'; },
                });
            } else {
                gsap.to(el, {
                    height: 0, opacity: 0, duration: 0.3, ease: 'power2.in',
                    onComplete: () => { el.style.display = 'none'; },
                });
            }
        });

        const toggleDetails = () => emit('setActiveLine', isActive.value ? null : props.line.number);

        onMounted(() => {
            if (detailsElement.value) gsap.set(detailsElement.value, { height: 0, opacity: 0, display: 'none' });
        });

        return { detailsElement, isActive, toggleDetails, translationParts, explanationParts };
    },
});
</script>

<style scoped>
.line-row {
    display: grid;
    grid-template-columns: var(--num-col) 1fr;
    align-items: baseline;
}

.line-num {
    font-family: var(--font-mono);
    font-size: var(--fs-micro);
    font-variant-numeric: tabular-nums;
    color: var(--ink-3);
    text-align: right;
    padding-right: 14px;
    transition: color 0.25s ease;
}

/* Строка поэмы: мелкий капс */
.line-text {
    display: block;
    width: 100%;
    margin: 0;
    padding: 1px 0;
    border: 0;
    background: none;
    text-align: left;
    cursor: pointer;
    font-family: var(--font-family);
    font-size: var(--fs-line);
    font-weight: 500;
    line-height: 1.35;
    letter-spacing: var(--tracking-caps);
    text-transform: uppercase;
    color: var(--ink-2);
    transition: color 0.25s ease;
}

.uncertain {
    color: var(--clay);
    text-transform: none;
}

.line-text:hover {
    color: var(--ink);
}

.dimmed .line-text {
    color: var(--ink-3);
}

.active .line-text,
.active .line-num {
    color: var(--clay);
}

/* Разбор строки стоит на той же оси, что и текст */
.details {
    overflow: hidden;
    margin-left: var(--num-col);
}

.details-inner {
    padding: 18px 0 28px;
    max-width: 68ch;
}

.readings {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: 6px 18px;
    margin: 18px 0;
    font-size: 13px;
}

.readings dt {
    padding-top: 2px;
}

.readings dd {
    margin: 0;
    color: var(--ink);
}

.reading {
    font-family: var(--font-mono);
    font-size: 12px;
}

.ref {
    color: inherit;
    text-decoration: underline;
    text-decoration-color: var(--rule);
    text-underline-offset: 3px;
    transition: color 0.2s ease, text-decoration-color 0.2s ease;
}

.ref:hover {
    color: var(--clay);
    text-decoration-color: currentColor;
}

.commentary p {
    margin: 6px 0 0;
    font-size: var(--fs-body);
    line-height: 1.55;
    color: var(--ink);
}

@media (max-width: 760px) {
    .line-row {
        grid-template-columns: var(--num-col) 1fr;
    }

    .line-num {
        padding-right: 10px;
    }

    .details {
        margin-left: var(--num-col);
    }
}
</style>
