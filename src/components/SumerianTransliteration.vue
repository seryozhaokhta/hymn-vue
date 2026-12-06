<!-- src/components/SumerianTransliteration.vue -->

<template>
    <div class="sumerian-transliteration-container" :class="{ unlinked: !linked }">
        <div class="sumerian-text" ref="tilesEl" lang="sux-Xsux">
            <span v-for="(symbolGroup, index) in symbolGroups" :key="'symbol-' + index" class="tile"
                @mouseenter="setHoveredIndex(index)" @mouseleave="clearHoveredIndex"
                :class="{ 'highlighted-symbol': hoveredIndex === index }">{{ symbolGroup.join('') }}</span>
        </div>
        <div class="transliteration-text">
            <!-- Разделяем рендеринг на 'word' и 'separator' токены -->
            <span v-for="(token, index) in tokens" :key="'token-' + index"
                @mouseenter="isWordToken(token) ? setHoveredIndex(token.groupIndex) : null"
                @mouseleave="isWordToken(token) ? clearHoveredIndex() : null" :class="{
                    'highlighted-translit': isWordToken(token) && hoveredIndex === token.groupIndex,
                    'separator': token.type === 'separator'
                }">
                <template v-if="isWordToken(token)">
                    <template v-for="(part, idx) in splitMorpheme(token.value)" :key="idx">
                        <span v-if="part.style === 'normal'">{{ part.text }}</span>
                        <sub v-else-if="part.style === 'sub'">{{ part.text }}</sub>
                        <sup v-else-if="part.style === 'sup'">{{ part.text }}</sup>
                    </template>
                </template>
                <template v-else>
                    {{ token.value }}
                </template>
            </span>
        </div>
    </div>
</template>

<script lang="ts">
import { defineComponent, ref, computed, watch, nextTick } from 'vue';
import gsap from 'gsap';

// Определение типов
type WordToken = {
    value: string;
    type: 'word';
    groupIndex: number;
};

type SeparatorToken = {
    value: string;
    type: 'separator';
};

type Token = WordToken | SeparatorToken;

interface MorphemePart {
    text: string;
    style: 'normal' | 'sup' | 'sub';
}

export default defineComponent({
    name: 'SumerianTransliteration',
    props: {
        sumerianText: {
            type: String,
            required: true,
        },
        transliterationText: {
            type: String,
            required: true,
        },
        morphemeToSymbolIndices: {
            type: Array as () => number[][],
            required: false,
            default: () => [],
        },
        // Строка открыта: знаки раскрываются веером, как карточки
        active: {
            type: Boolean,
            default: false,
        },
    },
    setup(props) {
        const tilesEl = ref<HTMLElement | null>(null);
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        watch(
            () => props.active,
            async (open) => {
                if (!open || reduceMotion) return;
                await nextTick();
                const tiles = tilesEl.value?.querySelectorAll('.tile');
                if (!tiles?.length) return;
                gsap.fromTo(
                    tiles,
                    { y: 6, opacity: 0 },
                    { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', stagger: 0.025, delay: 0.1, clearProps: 'transform' }
                );
            }
        );

        // Разбиваем sumerianText на символы
        const symbols = computed(() => props.sumerianText.trim().split(/\s+/));

        // Разбиваем transliterationText на токены, включая слова и разделители
        const tokens = computed<Token[]>(() => {
            // Регулярное выражение захватывает:
            // 1. Слова, возможно содержащие скобки
            // 2. Разделители: дефисы и подчёркивания
            // 3. Пробелы между словами — тоже разделители, иначе слова слипаются
            const regex = /([^\s-_]+)|([-_])|(\s+)/g;
            const result: Token[] = [];
            let match;
            let groupIndex = 0;

            while ((match = regex.exec(props.transliterationText.trim())) !== null) {
                const [, word, separator, space] = match;
                if (word) {
                    result.push({ value: word, type: 'word', groupIndex });
                    groupIndex++;
                } else if (separator) {
                    result.push({ value: separator, type: 'separator' });
                } else if (space) {
                    result.push({ value: ' ', type: 'separator' });
                }
            }
            return result;
        });

        // Сколько клинописных знаков занимает морфема: сама морфема плюс по одному
        // знаку на каждый детерминатив в скобках, например (d)inana → 𒀭 𒈹.
        // «(?)» — пометка неуверенности, а не знак.
        const signCount = (morpheme: string): number =>
            1 + (morpheme.match(/\(([^)]*)\)/g) ?? []).filter(d => d !== '(?)').length;

        // Группы знаков по морфемам. Если сопоставление не сходится,
        // показываем все знаки без привязки к транслитерации (linked = false).
        const mapping = computed<{ groups: string[][]; linked: boolean }>(() => {
            const all = symbols.value;
            const words = tokens.value.filter(isWordToken);

            if (props.morphemeToSymbolIndices.length > 0) {
                const groups = props.morphemeToSymbolIndices.map(indices =>
                    indices.map(index => all[index]).filter(Boolean)
                );
                const used = props.morphemeToSymbolIndices.flat().length;
                if (groups.length === words.length && used === all.length) {
                    return { groups, linked: true };
                }
            } else {
                const groups: string[][] = [];
                let cursor = 0;
                for (const word of words) {
                    const n = signCount(word.value);
                    groups.push(all.slice(cursor, cursor + n));
                    cursor += n;
                }
                if (cursor === all.length) {
                    return { groups, linked: true };
                }
            }

            if (import.meta.env.DEV) {
                console.warn(
                    'Знаки и морфемы не сопоставляются, подсветка для строки отключена:',
                    props.transliterationText
                );
            }
            return { groups: all.map(symbol => [symbol]), linked: false };
        });

        const symbolGroups = computed(() => mapping.value.groups);
        const linked = computed(() => mapping.value.linked);

        const hoveredIndex = ref<number | null>(null);

        const setHoveredIndex = (index: number) => {
            if (linked.value) hoveredIndex.value = index;
        };

        const clearHoveredIndex = () => {
            hoveredIndex.value = null;
        };

        // Функция-защитник типа
        function isWordToken(token: Token): token is WordToken {
            return token.type === 'word';
        }

        /**
         * Функция для разделения морфемы на части с учётом скобок.
         * Символы внутри круглых скобок считаются надстрочными (sup).
         * Цифры вне скобок считаются подстрочными (sub).
         * @param morpheme
         * @returns Array of MorphemePart
         */
        const splitMorpheme = (morpheme: string): MorphemePart[] => {
            const parts: MorphemePart[] = [];
            let i = 0;

            while (i < morpheme.length) {
                const char = morpheme[i];

                if (char === '(') {
                    // Начало надстрочного сегмента
                    i++; // Пропускаем '('
                    let supText = '';
                    while (i < morpheme.length && morpheme[i] !== ')') {
                        supText += morpheme[i];
                        i++;
                    }
                    i++; // Пропускаем ')'
                    if (supText.length > 0) {
                        parts.push({ text: supText, style: 'sup' });
                    }
                } else if (/\d/.test(char)) {
                    // Начало подстрочного сегмента (цифра)
                    let num = char;
                    i++;
                    while (i < morpheme.length && /\d/.test(morpheme[i])) {
                        num += morpheme[i];
                        i++;
                    }
                    parts.push({ text: num, style: 'sub' });
                } else {
                    // Начало обычного сегмента
                    let normalText = char;
                    i++;
                    while (
                        i < morpheme.length &&
                        morpheme[i] !== '(' &&
                        !/\d/.test(morpheme[i])
                    ) {
                        normalText += morpheme[i];
                        i++;
                    }
                    if (normalText.length > 0) {
                        parts.push({ text: normalText, style: 'normal' });
                    }
                }
            }

            return parts;
        };

        return {
            tilesEl,
            symbols,
            tokens,
            symbolGroups,
            linked,
            hoveredIndex,
            setHoveredIndex,
            clearHoveredIndex,
            isWordToken,
            splitMorpheme,
        };
    },
});
</script>

<style scoped>
.sumerian-transliteration-container {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

/* Знаки стоят свободно, без рамок; группа знаков одной морфемы — одно слово */
.sumerian-text {
    display: flex;
    flex-wrap: wrap;
    gap: 0.1em 0.42em;
    font-family: var(--font-cuneiform);
    font-size: var(--fs-cuneiform);
    line-height: 1.25;
    color: var(--ink);
}

.tile {
    cursor: pointer;
    transition: color 0.2s ease;
}

.highlighted-symbol {
    color: var(--clay);
}

.transliteration-text {
    font-family: var(--font-mono);
    font-size: 15px;
    line-height: 1.6;
    color: var(--ink);
}

.transliteration-text span {
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;
}

.highlighted-translit {
    color: var(--clay);
}

.highlighted-translit sub,
.highlighted-translit sup {
    color: inherit;
}

sub,
sup {
    color: var(--clay);
}

.transliteration-text span.separator {
    cursor: default;
    background-color: transparent;
    color: var(--ink-3);
}

/* Строки, где знаки не сопоставлены с морфемами: без интерактива */
.unlinked .tile,
.unlinked .transliteration-text span {
    cursor: default;
}
</style>
