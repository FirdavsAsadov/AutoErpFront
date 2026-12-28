import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useThemeStore = defineStore('theme', () => {
  const dark = ref(document.documentElement.classList.contains('dark'))

  function toggle() {
    document.documentElement.classList.toggle('dark', !dark.value)
    localStorage.setItem('autoerp.theme', dark.value ? 'light' : 'dark')
    dark.value = !dark.value
  }

  return { dark, toggle }
})
