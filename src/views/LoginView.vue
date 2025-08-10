<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="login-title">🐾 VetCitas</h1>
        <p class="login-subtitle">Sistema de Citas Veterinarias</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <BaseInput
          v-model="username"
          label="Usuario"
          type="text"
          placeholder="Ingrese su usuario"
          required
          :error-message="errors.username"
        />

        <BaseInput
          v-model="password"
          label="Contraseña"
          type="password"
          placeholder="Ingrese su contraseña"
          required
          :error-message="errors.password"
        />

        <BaseButton
          type="submit"
          variant="primary"
          size="large"
          :loading="authStore.isLoading"
          loading-text="Iniciando sesión..."
          class="login-button"
        >
          Iniciar Sesión
        </BaseButton>

        <div v-if="loginError" class="login-error">
          {{ loginError }}
        </div>
      </form>

      <div class="login-demo">
        <h3>Usuarios de prueba:</h3>
        <ul>
          <li><strong>admin</strong> / 123456 (Administrador)</li>
          <li><strong>vet1</strong> / 123456 (Veterinario)</li>
          <li><strong>vet2</strong> / 123456 (Veterinario)</li>
          <li><strong>recep1</strong> / 123456 (Recepcionista)</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()

const username = ref('')
const password = ref('')
const loginError = ref('')
const errors = ref({
  username: '',
  password: ''
})

const validateForm = (): boolean => {
  errors.value = { username: '', password: '' }
  let isValid = true

  if (!username.value.trim()) {
    errors.value.username = 'El usuario es requerido'
    isValid = false
  }

  if (!password.value.trim()) {
    errors.value.password = 'La contraseña es requerida'
    isValid = false
  }

  return isValid
}

const handleLogin = async () => {
  loginError.value = ''
  
  if (!validateForm()) {
    return
  }

  try {
    const success = await authStore.login(username.value, password.value)
    
    if (success) {
      router.push('/dashboard')
    } else {
      loginError.value = 'Usuario o contraseña incorrectos'
    }
  } catch (error) {
    loginError.value = 'Error al iniciar sesión. Intente nuevamente.'
    console.error('Login error:', error)
  }
}
</script>


