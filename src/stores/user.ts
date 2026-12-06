import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const useUserStore = defineStore(
  'user',
  () => {
    const users = ref([])
    const currentUser = ref(null)

    const isAuthenticated = computed(() => Boolean(currentUser.value))

    function register({ email, password, confirmPassword }) {
      const normalizedEmail = (email || '').trim().toLowerCase()
      const rawPassword = password || ''
      const rawConfirm = confirmPassword || ''

      if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
        return { ok: false, error: 'Введите корректный адрес электронной почты.' }
      }

      if (rawPassword.length < 4) {
        return { ok: false, error: 'Пароль должен содержать минимум 4 символа.' }
      }

      if (rawPassword !== rawConfirm) {
        return { ok: false, error: 'Пароли не совпадают.' }
      }

      const exists = users.value.some((user) => user.email === normalizedEmail)
      if (exists) {
        return { ok: false, error: 'Пользователь с таким email уже зарегистрирован.' }
      }

      const newUser = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        email: normalizedEmail,
        password: rawPassword,
      }

      users.value.push(newUser)
      return { ok: true, user: { id: newUser.id, email: newUser.email } }
    }

    function login({ email, password }) {
      const normalizedEmail = (email || '').trim().toLowerCase()
      const rawPassword = password || ''

      if (!normalizedEmail || !rawPassword) {
        return { ok: false, error: 'Заполните email и пароль.' }
      }

      const found = users.value.find(
        (user) => user.email === normalizedEmail && user.password === rawPassword
      )

      if (!found) {
        return { ok: false, error: 'Неверный email или пароль.' }
      }

      currentUser.value = { id: found.id, email: found.email }
      return { ok: true, user: currentUser.value }
    }

    function logout() {
      currentUser.value = null
    }

    return {
      users,
      currentUser,
      isAuthenticated,
      register,
      login,
      logout,
    }
  },
  {
    persist: true,
  }
)