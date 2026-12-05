<script setup>
defineProps({
  modelValue: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])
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
      @input="emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>