<!-- src/components/LanguageSwitcher.vue -->

<template>
    <span class="language-switcher">
        <button class="text-toggle" :class="{ active: locale === 'en' }" :aria-pressed="locale === 'en'"
            @click="locale = 'en'">EN</button>
        <span class="slash" aria-hidden="true">/</span>
        <button class="text-toggle" :class="{ active: locale === 'ru' }" :aria-pressed="locale === 'ru'"
            @click="locale = 'ru'">RU</button>
    </span>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useI18n } from 'vue-i18n';

export default defineComponent({
    name: 'LanguageSwitcher',
    setup() {
        const { locale } = useI18n();
        return { locale };
    },
});
</script>

<style scoped src="@/assets/styles/HeaderStyles.css"></style>

<style scoped>
.language-switcher {
    display: inline-flex;
    gap: 6px;
    align-items: baseline;
}
</style>
