// src/composables/cardFlight.ts
// Перелёт карточки с главного экрана к её строке в тексте.
// Главный экран кладёт сюда картинку и место, откуда она летит; страница текста,
// прокрутив к строке, — место, куда. Летит CardFlight.vue, который живёт
// над обеими страницами и не исчезает при их смене.
import { reactive } from 'vue';

export interface Box {
    left: number;
    top: number;
    width: number;
    height: number;
    right: number;
}

export const flight = reactive({
    line: null as string | null,
    src: '',
    from: null as Box | null,
    target: null as Box | null,
});

export const clearFlight = () => {
    flight.line = null;
    flight.src = '';
    flight.from = null;
    flight.target = null;
};
