<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const email = ref<string>('')
const password = ref<string>('')
const errorMessage = ref<string>('')

function handleSubmit(): void {
  errorMessage.value = ''

  const result = userStore.login({
    email: email.value,
    password: password.value
  })

  if (!result.ok) {
    errorMessage.value = result.error
    return
  }

  const redirectTarget =
    typeof route.query.redirect === 'string' && route.query.redirect.length > 0
      ? route.query.redirect
      : '/todos'
  void router.push(redirectTarget)
}
</script>

<template>
  <section class="auth-page" aria-labelledby="login-title">
    <h1 id="login-title">Вход</h1>
    <p class="auth-note">
      Учебная авторизация без сервера: данные хранятся локально в браузере.
    </p>

    <form class="auth-form" novalidate @submit.prevent="handleSubmit">
      <p v-if="errorMessage" class="form-error" role="alert">
        {{ errorMessage }}
      </p>

      <div class="form-field">
        <label for="login-email">Email</label>
        <input
          id="login-email"
          v-model="email"
          type="email"
          name="email"
          autocomplete="email"
          required
        />
      </div>

      <div class="form-field">
        <label for="login-password">Пароль</label>
        <input
          id="login-password"
          v-model="password"
          type="password"
          name="password"
          autocomplete="current-password"
          required
        />
      </div>

      <button type="submit" class="btn-primary">Войти</button>
    </form>

    <p class="auth-switch">
      Нет аккаунта?
      <RouterLink :to="{ name: 'register' }">Зарегистрироваться</RouterLink>
    </p>
  </section>
</template>

<style scoped>
.auth-page {
  max-width: 440px;
  margin: 0 auto;
  padding: 2rem 1rem 3rem;
}

.auth-page h1 {
  margin: 0 0 0.5rem;
}

.auth-note {
  margin: 0 0 1.25rem;
  font-size: 0.92rem;
  line-height: 1.5;
  opacity: 0.85;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.form-field label {
  font-weight: 600;
}

.form-field input {
  padding: 0.6rem 0.75rem;
  border: 1px solid currentColor;
  border-radius: 6px;
  font-size: 1rem;
}

.form-error {
  margin: 0;
  padding: 0.65rem 0.8rem;
  border: 1px solid #dc2626;
  border-radius: 6px;
  color: #dc2626;
}

.btn-primary {
  cursor: pointer;
  padding: 0.65rem 1rem;
  border: 1px solid currentColor;
  border-radius: 6px;
  font-size: 1rem;
  font-weight: 600;
}

.auth-switch {
  margin: 1.25rem 0 0;
}

button:focus-visible,
input:focus-visible,
a:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}
</style>
