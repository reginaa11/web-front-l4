<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useUserStore } from './stores/user'

const router = useRouter()
const userStore = useUserStore()

function handleLogout(): void {
  userStore.logout()
  void router.push({ name: 'login' })
}
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main-content">Перейти к содержимому</a>

    <header class="app-header">
      <nav aria-label="Основная навигация" class="app-nav">
        <RouterLink class="app-nav__link" :to="{ name: 'todos' }"
          >Задачи</RouterLink
        >
        <RouterLink class="app-nav__link" :to="{ name: 'about' }"
          >О приложении</RouterLink
        >

        <template v-if="!userStore.isAuthenticated">
          <RouterLink class="app-nav__link" :to="{ name: 'login' }"
            >Вход</RouterLink
          >
          <RouterLink class="app-nav__link" :to="{ name: 'register' }"
            >Регистрация</RouterLink
          >
        </template>
      </nav>

      <div v-if="userStore.currentUser" class="app-user">
        <span class="app-user__email">{{ userStore.currentUser.email }}</span>
        <button type="button" class="app-user__logout" @click="handleLogout">
          Выйти
        </button>
      </div>
    </header>

    <main id="main-content" class="app-main" tabindex="-1">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.skip-link {
  position: absolute;
  left: -9999px;
  top: 0;
  z-index: 100;
  padding: 0.6rem 1rem;
  background: #111827;
  color: #ffffff;
  text-decoration: none;
  border-radius: 6px;
}

.skip-link:focus {
  left: 0.75rem;
  top: 0.75rem;
}

.app-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.9rem 1.25rem;
  border-bottom: 1px solid currentColor;
}

.app-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.app-nav__link {
  padding: 0.45rem 0.75rem;
  border-radius: 6px;
  text-decoration: none;
}

.app-nav__link.router-link-active {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.app-user {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.app-user__email {
  font-size: 0.95rem;
}

.app-user__logout {
  cursor: pointer;
  padding: 0.45rem 0.8rem;
  border-radius: 6px;
  border: 1px solid currentColor;
}

.app-nav__link:focus-visible,
.app-user__logout:focus-visible,
.skip-link:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}
</style>
