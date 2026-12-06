<!-- src/views/HomeView.vue -->
<!-- Главный экран: созвездие картинок и выдержки из гимна -->

<template>
    <main class="home-view">
        <ImageConstellation :incipit="incipit" :lineCount="lineCount" @open="openLine" @read="read" />
    </main>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import { useRouter } from 'vue-router';
import ImageConstellation from '@/components/ImageConstellation.vue';
import dataEn from '@/assets/data/data-en.json';

export default defineComponent({
    name: 'HomeView',
    components: { ImageConstellation },
    setup() {
        const router = useRouter();
        const lineCount = dataEn.sections.reduce((n, s) => n + s.lines.length, 0);
        const incipit = dataEn.sections[0].lines[0].sumerian_text;
        const openLine = (line: string) => router.push({ name: 'text', params: { line } });
        const read = () => router.push({ name: 'text' });
        return { lineCount, incipit, openLine, read };
    },
});
</script>

<style scoped>
.home-view {
    padding: 0 var(--gutter);
}
</style>
