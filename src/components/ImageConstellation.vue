<!-- src/components/ImageConstellation.vue -->
<!--
    Первый экран. Под картинками — выдержки из гимна мелким капсом.

    Движение снято с рефа покадрово, но им управляет читатель:
    — сначала видна одна карточка, остальные спрятаны точно за ней;
    — через миг стопка раскрывается сама — один раз;
    — дальше раскрытием правит читатель: колесо, перетаскивание, пробел,
      кнопка «Собрать / Разложить» или щелчок по собранной стопке.
      Раскрытие обратимо с любого места: можно остановить его на полпути;
    — раскрытые карточки «дышат»: каждая медленно плывёт по своей траектории;
    — карточка под курсором слегка кренится к нему и приподнимается.

    Разлёт: сцена делает пол-оборота вокруг вертикальной оси, как камера,
    облетающая карточки. Первую половину они выглядывают из-за первой
    и встают ребром, вторую — раскрываются лицом и разлетаются по местам.
    Текст под карточками отъезжает влево, пока они разлетаются.
-->

<template>
    <section ref="stage" class="constellation" :class="{ dragging }" :aria-label="$t('constellationLabel')"
        @pointerleave="clearHover" @pointerdown="dragStart" @pointermove="dragMove" @pointerup="dragEnd"
        @pointercancel="dragEnd" @wheel="onWheel">
        <p class="label micro">{{ $t('excerptsLabel', { n: excerpts.length, total: lineCount }) }}</p>

        <!-- Выдержки: каждая строка начинается с колонки сетки, как список в рефе -->
        <div ref="textLayer" class="text-layer" :class="{ hushed: cardHover }">
            <div v-for="(ex, i) in excerpts" :key="ex.line" class="row">
                <button class="excerpt" :class="{ lit: hoveredLine === ex.line }"
                    :style="{ marginLeft: `calc(${cols[i]} * var(--colw))` }"
                    :aria-label="$t('openLine', { n: ex.line })" @click="openLine(ex.line)"
                    @pointerenter="hoveredLine = ex.line" @pointerleave="hoveredLine = null">
                    <template v-for="(part, i) in split(ex[lang])" :key="i">
                        <mark v-if="part.key">{{ part.text }}</mark>
                        <template v-else>{{ part.text }}</template>
                    </template>
                </button>
            </div>
        </div>

        <div ref="scene" class="scene">
            <button v-for="(card, i) in cards" :key="card.line" class="card" :class="{ lit: hoveredLine === card.line }"
                :aria-label="$t('openLine', { n: card.line }) + ': ' + card.image.title[lang]"
                @click="clickCard(card.line)" @pointerenter="enterCard(card.line)"
                @pointermove="aim($event, i)" @pointerleave="leaveCard(i)"
                @focus="focusCard($event, card.line)" @blur="leaveCard(i)">
                <span class="face">
                    <img :src="card.image.src" :width="card.image.width" :height="card.image.height" alt=""
                        decoding="async" draggable="false" />
                    <span class="caption micro">{{ card.line }} · {{ card.image.short[lang] }}<span class="credit">{{
                        card.image.credit }} · {{ card.image.license }}</span></span>
                </span>
            </button>
        </div>

        <div class="foot">
            <span class="logo" aria-hidden="true">{{ incipit }}</span>
            <span class="actions micro">
                <button class="toggle" :aria-pressed="open" @click="toggle">{{ open ? $t('gather') : $t('scatter')
                }}</button>
                <button class="read" @click="$emit('read')">{{ $t('read') }} <span aria-hidden="true">→</span></button>
            </span>
        </div>
    </section>
</template>

<script lang="ts">
import { defineComponent, ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import { lineImages, type LineImage } from '@/assets/data/images';
import { excerpts, LIST_START, GRID } from '@/assets/data/home';
import { flight } from '@/composables/cardFlight';

// Итоговое созвездие снято с рефа: центр карточки относительно середины сцены
// (доли ширины и высоты) и ширина в долях ширины. Первая — верхняя карточка
// стопки: в рефе она почти не сдвигается. dz — насколько карточка уходит
// в глубину в середине пути (доли ширины): от этого зависит, где встанет полоса.
const LAYOUT: { line: string; x: number; y: number; w: number; dz: number }[] = [
    { line: '67', x: -0.03, y: 0.13, w: 0.14, dz: 0.02 }, // в рефе — профиль в центре
    { line: '1', x: -0.41, y: -0.17, w: 0.13, dz: -0.13 }, // крупный портрет слева вверху
    { line: '14', x: 0.12, y: -0.1, w: 0.18, dz: 0.06 }, // горизонтальная, правее центра
    { line: '120', x: 0.33, y: -0.05, w: 0.13, dz: 0.15 }, // справа
    { line: '33', x: 0.24, y: -0.27, w: 0.045, dz: 0.11 }, // крошечная справа вверху
    { line: '86', x: 0.23, y: 0.17, w: 0.07, dz: -0.05 }, // маленькая справа внизу
    { line: '9', x: -0.29, y: 0.16, w: 0.1, dz: -0.09 }, // маленькая слева внизу
    { line: '58', x: -0.18, y: 0.35, w: 0.15, dz: 0.08 }, // горизонтальная внизу
    { line: '127', x: -0.16, y: -0.33, w: 0.08, dz: -0.02 }, // наверху, над текстом
];

// «[слово]» в выдержке — то, что подсвечивается при наведении на карточку
const split = (text: string) =>
    text.split(/(\[[^\]]+\])/).filter(Boolean).map(t =>
        t.startsWith('[') ? { text: t.slice(1, -1), key: true } : { text: t, key: false }
    );

// Разлёт длится 34 кадра рефа по 30 мс. Кадр разлёта f — вся «позиция» сцены:
// 0 — стопка, 34 — созвездие. Читатель двигает цель, f догоняет её.
const FRAME = 0.03;
const LAST = 34;
const SPEED = 0.8 / FRAME; // кадров в секунду: чуть медленнее рефа, чтобы успеть рассмотреть
const PEEK = 4; // наведение на стопку: карточки чуть выглядывают
const TILT = 9; // наибольший крен под курсором, градусы
const LIFT = 26; // насколько карточка под курсором подаётся вперёд, px

// Первое раскрытие — только при первом заходе; потом сразу быстрее
let visited = false;

// Кривые сняты с рефа по кадрам от начала разлёта: [кадр, значение].
// p — путь карточек из стопки в созвездие: до того как встать ребром (кадр 15)
// они держатся тесной кучкой, а разлетаются уже раскрываясь.
const P_KEYS: [number, number][] = [
    [0, 0], [4, 0.02], [8, 0.06], [11, 0.12], [13, 0.18], [15, 0.25], [17, 0.4],
    [20, 0.62], [22, 0.75], [26, 0.9], [30, 0.97], [34, 1],
];
// θ — поворот сцены: разгон до ребра к 15-му кадру, раскрытие к 26-му
const THETA_KEYS: [number, number][] = [
    [0, 0], [4, -12], [8, -30], [11, -48], [13, -68], [15, -90], [16, -105], [17, -120],
    [18, -135], [20, -155], [22, -168], [26, -178], [30, -180], [34, -180],
];

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const clamp01 = (v: number) => clamp(v, 0, 1);
const smooth = (v: number) => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Гладкая кривая через ключи (Катмулл — Ром), аргумент в кадрах
const curve = (keys: [number, number][], f: number) => {
    if (f <= keys[0][0]) return keys[0][1];
    const n = keys.length - 1;
    if (f >= keys[n][0]) return keys[n][1];
    let i = 0;
    while (keys[i + 1][0] < f) i++;
    const [x1, y1] = keys[i];
    const [x2, y2] = keys[i + 1];
    const y0 = keys[Math.max(0, i - 1)][1];
    const y3 = keys[Math.min(n, i + 2)][1];
    const t = (f - x1) / (x2 - x1);
    const t2 = t * t;
    const t3 = t2 * t;
    return 0.5 * (2 * y1 + (-y0 + y2) * t + (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 + (-y0 + 3 * y1 - 3 * y2 + y3) * t3);
};

export default defineComponent({
    name: 'ImageConstellation',
    props: {
        incipit: { type: String, required: true },
        lineCount: { type: Number, required: true },
    },
    emits: ['open', 'read'],
    setup(_props, { emit }) {
        const { locale } = useI18n();
        const lang = computed(() => (locale.value === 'ru' ? 'ru' : 'en'));

        const cards = LAYOUT.map((l, order) => ({ ...l, order, image: lineImages[l.line] as LineImage }));

        const stage = ref<HTMLElement | null>(null);
        const scene = ref<HTMLElement | null>(null);
        const textLayer = ref<HTMLElement | null>(null);
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        // --- Геометрия, пересчитывается при изменении размера ---
        let W = 0;
        type Geo = {
            el: HTMLElement;
            face: HTMLElement;
            sx: number; // в стопке (экран = сцена, поворота ещё нет)
            sy: number;
            sz: number;
            ss: number; // масштаб в стопке
            fx: number; // итог на экране
            fy: number;
            dz: number;
            phase: number; // своя фаза дыхания
            // крен под курсором: цель и текущее значение
            aimX: number;
            aimY: number;
            aimLift: number;
            caption: HTMLElement;
            shown: number; // видимость подписи, 0–1
            tx: number;
            ty: number;
            lift: number;
        };
        let geo: Geo[] = [];

        const measure = () => {
            const root = stage.value;
            const sceneEl = scene.value;
            if (!root || !sceneEl) return;
            W = root.clientWidth;
            const H = root.clientHeight;
            const narrow = W < 700;
            const k = narrow ? 1.8 : 1;

            const nodes = Array.from(sceneEl.querySelectorAll<HTMLElement>('.card'));
            const top = cards[0];
            const topW = W * top.w * k;
            const topH = (topW * top.image.height) / top.image.width;
            const stackY = (narrow ? 0.06 : 0.1) * H; // стопка чуть ниже центра, как в рефе
            const prev = geo;

            geo = cards.map((c, i) => {
                const w = W * c.w * k;
                const h = (w * c.image.height) / c.image.width;
                const el = nodes[i];
                el.style.width = `${w}px`;
                el.style.height = `${h}px`;
                const maxX = W / 2 - w / 2 - 12;
                const maxY = H / 2 - h / 2 - 12;
                const old = prev[i];
                return {
                    el,
                    face: el.firstElementChild as HTMLElement,
                    caption: el.querySelector('.caption') as HTMLElement,
                    shown: old?.shown ?? 0,
                    sx: top.x * W,
                    sy: stackY,
                    sz: -i * topW * 0.22,
                    // карточка в стопке вписана в первую и не выглядывает из-за неё
                    ss: i === 0 ? 1 : Math.min(topW / w, topH / h) * 0.96,
                    fx: Math.max(-maxX, Math.min(maxX, c.x * W)),
                    fy: Math.max(-maxY, Math.min(maxY, c.y * H)),
                    dz: c.dz * W * k,
                    phase: i * 1.7 + 0.4,
                    aimX: 0,
                    aimY: 0,
                    aimLift: 0,
                    tx: old?.tx ?? 0,
                    ty: old?.ty ?? 0,
                    lift: old?.lift ?? 0,
                };
            });
        };

        // --- Состояние ---
        // f — где сцена сейчас (кадр разлёта), goal — куда её ведёт читатель.
        let f = 0;
        let goal = 0;
        const open = ref(false); // чего хочет читатель: созвездие или стопка
        const hoveredLine = ref<string | null>(null);
        let peeking = false;
        let clock = 0; // секунды с монтирования: часы дыхания

        const setOpen = (on: boolean) => {
            open.value = on;
            goal = on ? LAST : peeking ? PEEK : 0;
        };
        const toggle = () => setOpen(!open.value);

        // --- Кадр ---
        const render = () => {
            const sceneEl = scene.value;
            const text = textLayer.value;
            if (!sceneEl || !text || !geo.length) return;
            const theta = curve(THETA_KEYS, f);
            const p = clamp01(curve(P_KEYS, f));
            const flipped = theta <= -90;
            // дыхание набирает силу, когда карточки почти встали на места
            const b = reduceMotion ? 0 : smooth(clamp01((p - 0.85) / 0.15));
            const t = clock;

            // сцена едва покачивается, как камера в руках
            sceneEl.style.transform =
                `rotateX(${Math.sin(t * 0.21) * 1.2 * b}deg) rotateY(${theta + Math.sin(t * 0.27 + 1) * 2.2 * b}deg)`;

            // Настоящий облёт: после пол-оборота сцена смотрит на нас обратной стороной,
            // поэтому в координатах сцены итоговый x зеркальный. Лицо карточки
            // доворачиваем, когда она стоит ребром, — этого не видно.
            const bump = Math.sin(Math.PI * p);
            geo.forEach((g, i) => {
                // каждая карточка плывёт по своей медленной петле
                const ph = g.phase;
                const bx = Math.sin(t * 0.43 + ph) * 7 * b;
                const by = Math.cos(t * 0.37 + ph * 1.3) * 6 * b;
                const bz = Math.sin(t * 0.29 + ph * 0.7) * 22 * b;
                const x = lerp(g.sx, -g.fx, p) + bx;
                const y = lerp(g.sy, g.fy, p) + by;
                // в итоге первая карточка впереди остальных
                const z = lerp(g.sz, 0, p) + bump * g.dz + (flipped ? i * 0.5 : 0) + bz;
                const s = lerp(g.ss, 1, p);
                g.el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -50%) scale(${s})`;
                // Крен считаем в осях экрана: после пол-оборота сцены и доворота лица
                // оси лица снова совпадают с экранными.
                g.face.style.transform = `${flipped ? 'rotateY(180deg) ' : ''}translateZ(${g.lift}px) rotateX(${g.tx}deg) rotateY(${g.ty}deg)`;
            });

            const shift = W < 700 ? 0.05 : 0.11; // на узком экране список и так у края
            text.style.transform = `translateX(${-(0.03 + shift * p + Math.sin(t * 0.19) * 0.004 * b) * W}px)`;
        };

        // --- Часы ---
        let raf = 0;
        let last = 0;
        const tick = (now: number) => {
            const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
            last = now;
            clock += dt;

            // f догоняет цель с постоянной скоростью рефа — и в обратную сторону тоже
            const step = SPEED * dt * (dragging.value ? 2.5 : 1);
            f += Math.max(-step, Math.min(step, goal - f));

            // крен плавно догоняет курсор
            const k = 1 - Math.exp(-dt * 9);
            for (const g of geo) {
                g.tx += (g.aimX - g.tx) * k;
                g.ty += (g.aimY - g.ty) * k;
                g.lift += (g.aimLift - g.lift) * k;
            }
            // Подписи гасим здесь же, а не CSS-переходом: внутри 3D-сцены, которая
            // меняется каждый кадр, браузер не всегда перерисовывает переход
            // прозрачности, и погашенная подпись оставалась на экране.
            const kc = 1 - Math.exp(-dt * 14);
            geo.forEach((g, i) => {
                const want = hoveredLine.value === cards[i].line ? 1 : 0;
                g.shown += (want - g.shown) * kc;
                if (Math.abs(want - g.shown) < 0.01) g.shown = want;
                g.caption.style.opacity = String(g.shown);
                g.caption.style.visibility = g.shown ? 'visible' : 'hidden';
            });
            render();

            raf = requestAnimationFrame(tick);
        };

        // --- Наведение: подпись, подсветка слова в выдержке, крен ---
        // Наведена именно карточка (а не выдержка): тогда остальной текст уходит в фон,
        // чтобы подпись и подсвеченная строка читались
        const cardHover = ref(false);
        const enterCard = (line: string) => {
            hoveredLine.value = line;
            cardHover.value = true;
            // над собранной стопкой карточки чуть выглядывают — приглашение раскрыть
            if (!open.value) {
                peeking = true;
                goal = PEEK;
            }
        };
        const aim = (e: PointerEvent, i: number) => {
            if (e.pointerType !== 'mouse' || reduceMotion || dragging.value) return;
            const g = geo[i];
            if (!g) return;
            const r = g.el.getBoundingClientRect();
            const nx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
            const ny = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
            // край под курсором уходит вглубь, будто карточку слегка нажали
            g.aimY = nx * TILT;
            g.aimX = -ny * TILT;
            g.aimLift = LIFT;
        };
        const leaveCard = (i: number) => {
            hoveredLine.value = null;
            cardHover.value = false;
            const g = geo[i];
            if (g) g.aimX = g.aimY = g.aimLift = 0;
            if (peeking) {
                peeking = false;
                if (!open.value) goal = 0;
            }
        };
        // Фокус учитываем только с клавиатуры: после клика кнопка остаётся
        // в фокусе, и иначе подпись залипала бы
        const focusCard = (e: FocusEvent, line: string) => {
            if (!(e.target as HTMLElement).matches(':focus-visible')) return;
            hoveredLine.value = line;
            cardHover.value = true;
        };
        const clearHover = () => {
            hoveredLine.value = null;
            cardHover.value = false;
            geo.forEach(g => (g.aimX = g.aimY = g.aimLift = 0));
        };

        // Щелчок по собранной стопке раскрывает её, по раскрытой карточке — открывает строку
        let suppressClick = false;
        const clickCard = (line: string) => {
            if (suppressClick) return;
            if (!open.value || f < LAST - 2) setOpen(true);
            else openLine(line);
        };

        // Переход к строке. Если у строки есть карточка и созвездие раскрыто,
        // карточка полетит за читателем к своей строке.
        const openLine = (line: string) => {
            const i = cards.findIndex(c => c.line === line);
            const g = geo[i];
            if (g && !reduceMotion && f > LAST - 2) {
                const r = g.face.querySelector('img')!.getBoundingClientRect();
                flight.line = line;
                flight.src = cards[i].image.src;
                flight.target = null;
                flight.from = { left: r.left, top: r.top, width: r.width, height: r.height, right: r.right };
            }
            emit('open', line);
        };

        // --- Управление: колесо и перетаскивание крутят сцену ---
        // Отпущенная сцена доезжает до ближайшего состояния.
        let settleTimer = 0;
        const settle = () => {
            clearTimeout(settleTimer);
            setOpen(goal > LAST / 2);
        };
        const onWheel = (e: WheelEvent) => {
            if (reduceMotion) return;
            e.preventDefault();
            const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
            goal = clamp(goal + d * 0.05, 0, LAST);
            open.value = goal > LAST / 2;
            clearTimeout(settleTimer);
            settleTimer = window.setTimeout(settle, 260);
        };

        const dragging = ref(false);
        let down: { x: number; goal: number; id: number } | null = null;
        const dragStart = (e: PointerEvent) => {
            if (e.button !== 0 || reduceMotion) return;
            down = { x: e.clientX, goal: f, id: e.pointerId };
            suppressClick = false;
        };
        const dragMove = (e: PointerEvent) => {
            if (!down || e.pointerId !== down.id) return;
            const dx = e.clientX - down.x;
            if (!dragging.value) {
                if (Math.abs(dx) < 8) return;
                dragging.value = true;
                suppressClick = true;
                stage.value?.setPointerCapture(e.pointerId);
                clearHover();
            }
            // влево — раскрыть (сцена поворачивается влево), вправо — собрать
            goal = clamp(down.goal - (dx / W) * LAST * 2.2, 0, LAST);
        };
        const dragEnd = (e: PointerEvent) => {
            if (!down || e.pointerId !== down.id) return;
            down = null;
            if (dragging.value) {
                dragging.value = false;
                settle();
                // щелчок, который придёт следом за отпусканием, — не щелчок
                setTimeout(() => (suppressClick = false), 0);
            }
        };

        // Пробел раскрывает и собирает
        const onKey = (e: KeyboardEvent) => {
            if (e.code !== 'Space' || e.repeat) return;
            const el = e.target as HTMLElement;
            if (el.closest('input, textarea, button, a, [contenteditable]')) return;
            e.preventDefault();
            toggle();
        };

        // Длинная выдержка не должна вылезать за правый край: сдвигаем её влево по колонкам.
        // Колонки — в состоянии, а не в style: иначе перерисовка вернула бы исходные.
        const cols = ref(excerpts.map(ex => LIST_START + ex.col));
        const fitRows = () => {
            const root = stage.value;
            const text = textLayer.value;
            if (!root || !text) return;
            const colw = root.clientWidth / GRID;
            cols.value = Array.from(text.querySelectorAll<HTMLElement>('.excerpt')).map((el, i) => {
                let col = LIST_START + excerpts[i].col;
                const width = el.offsetWidth;
                while (col > 0 && col * colw + width > root.clientWidth - 16) col--;
                return col;
            });
        };

        const rebuild = () => {
            measure();
            fitRows();
            render();
        };

        let resizeTimer = 0;
        const onResize = () => {
            clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(rebuild, 120);
        };

        let openTimer = 0;

        onMounted(() => {
            rebuild();
            window.addEventListener('resize', onResize);
            window.addEventListener('keydown', onKey);
            document.fonts?.ready.then(fitRows);

            if (reduceMotion) {
                // без анимации — сразу созвездие, переключение мгновенное
                setOpen(true);
                f = LAST;
                render();
                watch(open, () => {
                    f = goal;
                    render();
                });
                return;
            }
            raf = requestAnimationFrame(tick);
            // сама раскрывается один раз: в первый заход дадим разглядеть стопку
            openTimer = window.setTimeout(() => setOpen(true), visited ? 350 : 1400);
            visited = true;

            if (import.meta.env.DEV) {
                (window as unknown as { __constellation: unknown }).__constellation = {
                    set: (v: number) => {
                        clearTimeout(openTimer);
                        f = goal = v;
                        open.value = v > LAST / 2;
                    },
                    open: () => setOpen(true),
                    close: () => setOpen(false),
                    state: () => ({ f, goal, open: open.value }),
                };
            }
        });

        watch(locale, () => nextTick(rebuild));

        onBeforeUnmount(() => {
            cancelAnimationFrame(raf);
            clearTimeout(openTimer);
            clearTimeout(settleTimer);
            clearTimeout(resizeTimer);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('keydown', onKey);
        });

        return {
            stage, scene, textLayer, cards, lang, excerpts, cols, split, hoveredLine, cardHover, open, dragging,
            toggle, openLine, enterCard, aim, leaveCard, focusCard, clearHover, clickCard, onWheel, dragStart, dragMove, dragEnd,
        };
    },
});
</script>

<style scoped>
/* Главный экран: ровно на высоту окна под шапкой. Сетка — 19,5 колонок, как в рефе */
.constellation {
    --colw: calc(100cqw / 19.5);
    container-type: inline-size;
    position: relative;
    height: max(540px, calc(100svh - 41px));
    margin: 0 calc(-1 * var(--gutter));
    overflow: hidden;
    perspective: 1400px;
    /* вертикальные жесты остаются странице, горизонтальные крутят сцену */
    touch-action: pan-y;
    user-select: none;
}

.constellation.dragging,
.constellation.dragging .card {
    cursor: grabbing;
}

.label {
    position: absolute;
    top: 3%;
    font-size: var(--fs-micro);
    line-height: 1.25;
    left: var(--gutter);
    margin: 0;
    color: var(--ink-3);
}

/* Выдержки: мелкий серый капс, плотный интерлиньяж, по одной на строку */
.text-layer {
    position: absolute;
    top: 3%;
    left: 0;
    right: 0;
    will-change: transform;
}

.row {
    display: block;
    height: 1.25em;
    font-size: var(--fs-micro);
}

.excerpt {
    display: inline-block;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    font: inherit;
    font-weight: 500;
    line-height: 1.25;
    letter-spacing: var(--tracking-caps);
    text-transform: uppercase;
    white-space: nowrap;
    color: var(--ink-3);
    transition: color 0.2s ease, opacity 0.3s ease;
}

/* наведена карточка: остальные выдержки уходят в фон */
.text-layer.hushed .excerpt:not(.lit) {
    opacity: 0.3;
}

.excerpt:hover,
.excerpt.lit {
    color: var(--ink);
}

.excerpt mark {
    background: none;
    color: inherit;
    transition: color 0.2s ease;
}

.excerpt.lit mark {
    color: var(--clay);
}

.foot {
    position: absolute;
    left: var(--gutter);
    right: var(--gutter);
    bottom: 20px;
    display: flex;
    justify-content: space-between;
    align-items: baseline;
}

.logo {
    font-family: var(--font-cuneiform);
    font-size: 18px;
    letter-spacing: 0.06em;
    color: var(--ink);
}

.actions {
    display: flex;
    flex-shrink: 0;
    gap: 20px;
    white-space: nowrap;
}

.toggle,
.read {
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    font: inherit;
    letter-spacing: inherit;
    text-transform: inherit;
    color: var(--ink);
    transition: color 0.2s ease;
}

.toggle {
    color: var(--ink-3);
}

.toggle:hover,
.read:hover {
    color: var(--clay);
}

/* Сцена в центре; карточки в общем 3D-пространстве */
.scene {
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    transform-style: preserve-3d;
    will-change: transform;
}

.card {
    position: absolute;
    top: 0;
    left: 0;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    transform-style: preserve-3d;
    will-change: transform;
}

.face {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    background: var(--rule);
}

.face img {
    display: block;
    width: 100%;
    height: 100%;
}

/* Подпись под карточкой — пока на неё наведены */
/* Подпись лежит на подложке цвета бумаги, чтобы не путаться с выдержками под ней */
.caption {
    position: absolute;
    top: calc(100% + 4px);
    left: -6px;
    padding: 4px 6px 5px;
    background: var(--paper);
    white-space: nowrap;
    text-align: left;
    color: var(--ink);
    opacity: 0;
    visibility: hidden;
    pointer-events: none;
}

.credit {
    display: block;
    margin-top: 2px;
    color: var(--ink-3);
}

/* без анимации подписи переключает CSS; с анимацией — кадровый цикл */
.card.lit .caption {
    opacity: 1;
    visibility: visible;
}

.card:focus-visible {
    outline: 1px solid var(--ink);
    outline-offset: 4px;
}

@media (max-width: 760px) {
    .row {
        font-size: 8.5px;
    }

    /* подпись над списком, а не поверх него */
    .text-layer {
        top: calc(3% + 20px);
    }

    .foot {
        gap: 16px;
    }

    .logo {
        min-width: 0;
        overflow: hidden;
        font-size: 14px;
        white-space: nowrap;
        text-overflow: clip;
    }
}
</style>
