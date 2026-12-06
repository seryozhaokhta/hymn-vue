<!-- src/App.vue -->

<template>
  <div id="app-root">
    <HeaderComponent />
    <RouterView v-slot="{ Component }">
      <Transition name="page" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
    <CardFlight />
    <!-- Выходные данные: отдельный блок на сетке шапки, а не продолжение текста -->
    <footer v-if="$route.name === 'text'" class="colophon micro">
      <div class="col">
        <span class="col-label">{{ $t('colSource') }}</span>
        <a href="https://enheduana.org/exaltation/" target="_blank" rel="noopener">{{ $t('colSourceText') }} ↗</a>
      </div>
      <div class="col" v-if="$i18n.locale === 'ru'">
        <span class="col-label">{{ $t('colRu') }}</span>
        <span>{{ $t('colRuText') }}</span>
      </div>
      <div class="col">
        <span class="col-label">{{ $t('colImages') }}</span>
        <span>{{ $t('colImagesText') }}</span>
      </div>
      <div class="col col-end">
        <button class="to-top" @click="toTop">{{ $t('toTop') }} ↑</button>
      </div>
    </footer>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue';
import HeaderComponent from './components/HeaderComponent.vue';
import CardFlight from './components/CardFlight.vue';

export default defineComponent({
  name: 'App',
  components: {
    HeaderComponent,
    CardFlight,
  },
  setup() {
    const toTop = () => {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    };
    return { toTop };
  },
});
</script>

<style>
#app-root {
  max-width: 1280px;
  margin: 0 auto;
}

.colophon {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr auto;
  gap: var(--gutter);
  margin-top: 18vh;
  padding: 16px var(--gutter) 28px;
  border-top: 1px solid var(--rule);
  font-size: 9px;
  line-height: 1.45;
  color: var(--ink-3);
}

.col {
  display: flex;
  flex-direction: column;
  gap: 3px;
  max-width: 44ch;
}

.col-label {
  color: var(--ink-2);
}

.colophon a {
  color: inherit;
  text-decoration: none;
}

.colophon a:hover {
  color: var(--ink);
}

.col-end {
  justify-self: end;
}

.to-top {
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  color: var(--ink-2);
}

.to-top:hover {
  color: var(--ink);
}

/* Смена страниц — короткое растворение */
.page-enter-active,
.page-leave-active {
  transition: opacity 0.35s ease;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
}

@media (max-width: 760px) {
  .colophon {
    grid-template-columns: 1fr 1fr;
    row-gap: 16px;
  }
}
</style>
