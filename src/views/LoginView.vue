<script setup>
import { computed, defineAsyncComponent, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import { errorMessage } from '@/utils/errors'
import FormField from '@/components/ui/FormField.vue'

const CarViewer = defineAsyncComponent(() => import('@/components/car/CarViewer.vue'))

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const form = reactive({ username: '', password: '' })
const busy = ref(false)
const error = ref('')
const expired = computed(() => route.query.reason === 'expired' && !error.value)

async function signIn() {
  busy.value = true
  error.value = ''
  try {
    await auth.login(form)
    const target = route.query.redirect
    await router.push(typeof target === 'string' && /^\/(?![/\\])/.test(target) ? target : '/')
  } catch (err) {
    const rejected = [400, 401, 404].includes(err.response?.status)
    error.value = rejected ? 'Wrong username or password.' : errorMessage(err)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="grid min-h-dvh grid-rows-[38dvh_1fr] lg:grid-cols-[1fr_30rem] lg:grid-rows-1">
    <CarViewer decorative class="size-full" />
    <section class="flex flex-col justify-center border-line bg-panel px-6 py-10 max-lg:border-t sm:px-14 lg:border-l">
      <form class="mx-auto w-full max-w-sm space-y-5" @submit.prevent="signIn">
        <div>
          <h1 class="text-5xl">AutoERP</h1>
          <p class="mt-2 text-muted">Sign in to manage your parts and stock.</p>
        </div>
        <p v-if="expired" class="rounded-md bg-raised px-3 py-2.5" role="status">Your session has ended. Sign in again to carry on.</p>
        <FormField label="Username"><input v-model.trim="form.username" class="field" required autocomplete="username" autofocus /></FormField>
        <FormField label="Password"><input v-model="form.password" class="field" type="password" required autocomplete="current-password" /></FormField>
        <p v-if="error" class="text-bad" role="alert">{{ error }}</p>
        <button class="btn btn-primary w-full" :disabled="busy">{{ busy ? 'Signing in…' : 'Sign in' }}</button>
      </form>
    </section>
  </main>
</template>
