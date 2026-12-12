<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const router = useRouter()
const userStore = useUserStore()

const email = ref<string>('')
const password = ref<string>('')
const confirmPassword = ref<string>('')
const errorMessage = ref<string>('')
const successMessage = ref<string>('')

function handleSubmit(): void {
  errorMessage.value = ''
  successMessage.value = ''

  const result = userStore.register({
    email: email.value,
    password: password.value,
    confirmPassword: confirmPassword.value
  })

  if (!result.ok) {
    errorMessage.value = result.error
    return
  }

  successMessage.value = 'Аккаунт создан. Теперь можно войти.'
  email.value = ''
  password.value = ''
  confirmPassword.value = ''
  void router.push({ name: 'login' })
}
</script>

<template>
  <section class="auth-page" aria-labelledby="register-title">
    <h1 id="register-title">Регистрация</h1>
    <p class="auth-note">
      Учебная авторизация без сервера: используйте только вымышленный email и
      учебный пароль.
    </p>

    <form class="auth-form" novalidate @submit.prevent="handleSubmit">
      <p v-if="errorMessage" class="form-error" role="alert">
        {{ errorMessage }}
      </p>
      <p v-if="successMessage" class="form-success" role="status">
        {{ successMessage }}
      </p>

      <div class="form-field">
        <label for="register-email">Email</label>
        <input
          id="register-email"
          v-model="email"
          type="email"
          name="email"
          autocomplete="email"
          required
        />
      </div>

      <div class="form-field">
        <label for="register-password">Пароль</label>
        <input
          id="register-password"
          v-model="password"
          type="password"
          name="password"
          autocomplete="new-password"
          required
        />
      </div>

      <div class="form-field">
        <label for="register-confirm">Подтверждение пароля</label>
        <input
          id="register-confirm"
          v-model="confirmPassword"
          type="password"
          name="confirmPassword"
          autocomplete="new-password"
          required
        />
      </div>

      <button type="submit" class="btn-primary">Зарегистрироваться</button>
    </form>

    <p class="auth-switch">
      Уже есть аккаунт?
      <RouterLink :to="{ name: 'login' }">Войти</RouterLink>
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

.form-success {
  margin: 0;
  padding: 0.65rem 0.8rem;
  border: 1px solid #16a34a;
  border-radius: 6px;
  color: #16a34a;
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
