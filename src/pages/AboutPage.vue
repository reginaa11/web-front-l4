<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useTodoStore } from '../stores/todo'
import { useUserStore } from '../stores/user'

interface EvolutionStep {
  lab: string
  title: string
  summary: string
}

const todoStore = useTodoStore()
const userStore = useUserStore()

const totalUsersCount = computed<number>(() => userStore.users.length)
const totalAllTasksCount = computed<number>(() => todoStore.tasks.length)
const currentUserTasksCount = computed<number>(() => todoStore.userTasks.length)
const completedUserTasksCount = computed<number>(
  () => todoStore.userTasks.filter((task) => task.completed).length
)

const evolutionSteps: EvolutionStep[] = [
  {
    lab: 'ЛР №4',
    title: 'Сквозной проект, доступность A1–A7 и темы',
    summary:
      'Заложены базовые пользовательские сценарии To-Do, светлая и тёмная темы оформления, работа с клавиатуры, видимый фокус и доступность интерфейса.'
  },
  {
    lab: 'ЛР №6',
    title: 'Переезд на Vue 3 (Composition API) и Vite',
    summary:
      'Интерфейс разбит на компоненты, добавлена реактивность через ref/computed/watch и условный рендеринг через v-if/v-else.'
  },
  {
    lab: 'ЛР №7',
    title: 'Pinia, Vue Router и учебная авторизация',
    summary:
      'Появились четыре страницы, защита маршрута задач через navigation guard, изоляция задач по пользователям и сохранение состояния в localStorage.'
  }
]
</script>

<template>
  <section class="about-page" aria-labelledby="about-title">
    <header class="about-hero">
      <p class="about-badge">Учебный проект • ФИТ-241</p>
      <h1 id="about-title">О приложении To-Do</h1>
      <p class="about-lead">
        Небольшой менеджер задач, который вырос из учебного сквозного проекта в
        полноценное SPA на Vue 3, Vite, Pinia и Vue Router с личными списками
        дел и сохранением состояния в браузере.
      </p>
    </header>

    <section class="about-section" aria-labelledby="stats-title">
      <h2 id="stats-title">Живая статистика состояния</h2>
      <div class="stats-grid">
        <article class="stat-card">
          <span class="stat-card__value">{{ totalUsersCount }}</span>
          <span class="stat-card__label">Аккаунтов в localStorage</span>
        </article>
        <article class="stat-card">
          <span class="stat-card__value">{{ totalAllTasksCount }}</span>
          <span class="stat-card__label">Всего задач во всех профилях</span>
        </article>
        <article class="stat-card">
          <span class="stat-card__value">{{ currentUserTasksCount }}</span>
          <span class="stat-card__label">Задач у текущего пользователя</span>
        </article>
        <article class="stat-card">
          <span class="stat-card__value">{{ completedUserTasksCount }}</span>
          <span class="stat-card__label">Выполнено в текущем профиле</span>
        </article>
      </div>
    </section>

    <section class="about-section" aria-labelledby="history-title">
      <h2 id="history-title">История развития</h2>
      <ol class="timeline">
        <li
          v-for="item in evolutionSteps"
          :key="item.lab"
          class="timeline-item"
        >
          <div class="timeline-item__header">
            <span class="timeline-item__lab">{{ item.lab }}</span>
            <h3 class="timeline-item__title">{{ item.title }}</h3>
          </div>
          <p class="timeline-item__text">{{ item.summary }}</p>
        </li>
      </ol>
    </section>

    <section class="about-section about-grid-two" aria-labelledby="notes-title">
      <div>
        <h2 id="notes-title">UI, темы и доступность</h2>
        <ul class="notes-list">
          <li>
            Поддержка светлой и тёмной тем оформления без потери читаемости.
          </li>
          <li>
            Модальное окно редактирования на <code>&lt;dialog&gt;</code> с
            возвратом фокуса.
          </li>
          <li>Работа с клавиатуры, явные подписи полей и видимый фокус.</li>
        </ul>
      </div>

      <aside
        class="auth-disclaimer"
        aria-label="Важное примечание об авторизации"
      >
        <h2>Учебная авторизация</h2>
        <p>
          В приложении нет серверной части: регистрация, проверка пароля и
          сохранение данных работают только на клиенте в
          <code>localStorage</code>. Используйте только вымышленные адреса и
          тестовые пароли.
        </p>
      </aside>
    </section>

    <footer class="about-footer">
      <RouterLink
        v-if="userStore.isAuthenticated"
        :to="{ name: 'todos' }"
        class="about-cta"
      >
        Перейти к моим задачам
      </RouterLink>
      <RouterLink v-else :to="{ name: 'login' }" class="about-cta">
        Войти в аккаунт
      </RouterLink>
    </footer>
  </section>
</template>

<style scoped>
.about-page {
  max-width: 820px;
  margin: 0 auto;
  padding: 1.5rem 1rem 3rem;
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.about-badge {
  display: inline-block;
  margin: 0 0 0.5rem;
  padding: 0.25rem 0.65rem;
  border: 1px solid currentColor;
  border-radius: 999px;
  font-size: 0.85rem;
}

.about-hero h1 {
  margin: 0 0 0.6rem;
}

.about-lead {
  margin: 0;
  line-height: 1.6;
  opacity: 0.9;
}

.about-section h2 {
  margin: 0 0 1rem;
  font-size: 1.25rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 0.85rem;
}

.stat-card {
  padding: 1rem;
  border: 1px solid currentColor;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.stat-card__value {
  font-size: 1.6rem;
  font-weight: 700;
}

.stat-card__label {
  font-size: 0.9rem;
  opacity: 0.85;
}

.timeline {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.timeline-item {
  padding: 1rem 1.15rem;
  border: 1px solid currentColor;
  border-radius: 10px;
}

.timeline-item__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.6rem;
  margin-bottom: 0.4rem;
}

.timeline-item__lab {
  font-weight: 700;
}

.timeline-item__title {
  margin: 0;
  font-size: 1.05rem;
}

.timeline-item__text {
  margin: 0;
  line-height: 1.55;
}

.about-grid-two {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
  align-items: start;
}

.notes-list {
  margin: 0;
  padding-left: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  line-height: 1.5;
}

.auth-disclaimer {
  padding: 1.1rem;
  border: 1px dashed currentColor;
  border-radius: 10px;
}

.auth-disclaimer h2 {
  margin-top: 0;
}

.auth-disclaimer p {
  margin: 0;
  line-height: 1.55;
}

.about-footer {
  display: flex;
  justify-content: flex-start;
}

.about-cta {
  display: inline-block;
  padding: 0.65rem 1.1rem;
  border: 1px solid currentColor;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
}

a:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}
</style>
