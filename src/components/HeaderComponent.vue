<!-- src/components/HeaderComponent.vue -->

<template>
    <header class="header micro">
        <div class="cell">
            <h1 class="title"><RouterLink to="/" class="home">{{ $t('author') }} — {{ $t('title') }}</RouterLink></h1>
        </div>
        <div class="cell incipit">{{ $t('incipit') }}</div>
        <div class="cell">{{ $t('era') }}</div>
        <div class="cell controls">
            <LanguageSwitcher />
            <span class="sep" aria-hidden="true">·</span>
            <button class="text-toggle" :class="{ active: !isDarkMode }" :aria-pressed="!isDarkMode"
                @click="isDarkMode && toggleTheme()">{{ $t('light') }}</button>
            <span class="slash" aria-hidden="true">/</span>
            <button class="text-toggle" :class="{ active: isDarkMode }" :aria-pressed="isDarkMode"
                @click="!isDarkMode && toggleTheme()">{{ $t('dark') }}</button>
        </div>
    </header>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useTheme } from '../composables/useTheme';
import LanguageSwitcher from './LanguageSwitcher.vue';

export default defineComponent({
    name: 'HeaderComponent',
    components: { LanguageSwitcher },
    setup() {
        const { isDarkMode, toggleTheme } = useTheme();
        return { isDarkMode, toggleTheme };
    },
});
</script>

<style scoped src="@/assets/styles/HeaderStyles.css"></style>
