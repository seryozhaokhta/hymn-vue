<!-- src/components/CardFlight.vue -->
<!--
    Перелёт карточки: картинка, на которую нажали на главном экране, переживает
    смену страниц, долетает до своей строки, ненадолго встаёт рядом с ней
    и растворяется. Так главная и текст читаются как одно пространство.
-->

<template>
    <img v-show="visible" ref="img" class="card-flight" :src="flight.src" alt="" aria-hidden="true" />
</template>

<script lang="ts">
import { defineComponent, ref, watch, onBeforeUnmount } from 'vue';
import gsap from 'gsap';
import { flight, clearFlight, type Box } from '@/composables/cardFlight';

export default defineComponent({
    name: 'CardFlight',
    setup() {
        const img = ref<HTMLImageElement | null>(null);
        const visible = ref(false);
        let ratio = 1; // высота / ширина
        let giveUp = 0;

        const place = (b: Pick<Box, 'left' | 'top' | 'width' | 'height'>) =>
            gsap.set(img.value, { x: b.left, y: b.top, width: b.width, height: b.height, opacity: 1 });

        const finish = () => {
            clearTimeout(giveUp);
            gsap.to(img.value, {
                opacity: 0, duration: 0.5, ease: 'power1.out',
                onComplete: () => {
                    visible.value = false;
                    clearFlight();
                },
            });
        };

        // взлёт: картинка встаёт точно поверх карточки
        watch(() => flight.from, from => {
            if (!from || !img.value) return;
            gsap.killTweensOf(img.value);
            ratio = from.height / from.width;
            place(from);
            visible.value = true;
            // если строка так и не нашлась — просто растворяемся
            clearTimeout(giveUp);
            giveUp = window.setTimeout(finish, 3000);
        });

        // посадка: справа от строки, по её середине
        watch(() => flight.target, t => {
            if (!t || !img.value || !visible.value) return;
            clearTimeout(giveUp);
            const vw = window.innerWidth;
            const w = Math.min(180, vw * 0.3);
            const h = Math.min(w * ratio, 220);
            const width = h / ratio;
            const left = Math.min(vw - width - 16, Math.max(16, t.right - width));
            const top = t.top + t.height / 2 - h / 2;
            gsap.to(img.value, {
                x: left, y: top, width, height: h,
                duration: 0.8, ease: 'power3.inOut',
                onComplete: () => window.setTimeout(finish, 600),
            });
        });

        onBeforeUnmount(() => clearTimeout(giveUp));
        return { img, visible, flight };
    },
});
</script>

<style scoped>
.card-flight {
    position: fixed;
    left: 0;
    top: 0;
    z-index: 50;
    object-fit: cover;
    pointer-events: none;
    will-change: transform;
}
</style>
