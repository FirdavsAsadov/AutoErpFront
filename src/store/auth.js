import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authApi } from '@/api/auth'
import { TOKEN_KEY } from '@/api/http'

const USER_KEY = 'autoerp.user'
const EXPIRES_KEY = 'autoerp.expiresAt'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY))
  const username = ref(localStorage.getItem(USER_KEY))
  const expiresAt = ref(localStorage.getItem(EXPIRES_KEY))
  const isSignedIn = computed(() => Boolean(token.value))

  const isExpired = () => Boolean(expiresAt.value) && new Date(expiresAt.value) <= new Date()

  async function login(credentials) {
    const session = await authApi.login(credentials)
    token.value = session.token
    username.value = session.username
    expiresAt.value = session.expiresAt ?? null
    localStorage.setItem(TOKEN_KEY, session.token)
    localStorage.setItem(USER_KEY, session.username)
    if (session.expiresAt) localStorage.setItem(EXPIRES_KEY, session.expiresAt)
  }

  function clear() {
    token.value = username.value = expiresAt.value = null
    for (const key of [TOKEN_KEY, USER_KEY, EXPIRES_KEY]) localStorage.removeItem(key)
  }

  return { username, isSignedIn, isExpired, login, clear }
})
