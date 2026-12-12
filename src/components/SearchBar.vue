<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue?: string
  }>(),
  {
    modelValue: ''
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function handleInput(event: Event): void {
  const target = event.target
  if (target instanceof HTMLInputElement) {
    emit('update:modelValue', target.value)
  }
}
</script>

<template>
  <div class="search">
    <label for="search" class="visually-hidden">Поиск задач</label>
    <input
      id="search"
      type="search"
      class="search__input"
      placeholder="Найти задачу..."
      autocomplete="off"
      :value="modelValue"
      @input="handleInput"
    />
  </div>
</template>
