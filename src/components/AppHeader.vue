<script setup lang="ts">
defineProps<{
  theme: 'light' | 'dark' | string
}>()

const emit = defineEmits<{
  'toggle-theme': []
}>()
</script>

<template>
  <header class="app-header">
    <div class="container app-header__inner">
      <div>
        <h1 class="app-header__title">Мои задачи</h1>
        <p class="app-header__subtitle">Всё, что нужно сделать</p>
      </div>

      <div class="app-header__actions">
        <button
          type="button"
          class="theme-switcher"
          aria-label="Переключить тему"
          @click="emit('toggle-theme')"
        >
          <span aria-hidden="true">{{ theme === 'dark' ? '☀️' : '🌙' }}</span>
        </button>
      </div>
    </div>
  </header>
</template>
