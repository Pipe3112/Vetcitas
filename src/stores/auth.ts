import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface User {
  id: number
  username: string
  email: string
  role: 'admin' | 'veterinario' | 'recepcionista'
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isLoading = ref(false)

  const isAuthenticated = computed(() => !!user.value)
  const userRole = computed(() => user.value?.role)

  const login = async (username: string, password: string): Promise<boolean> => {
    isLoading.value = true
    
    try {
      // Simulación de login - en producción conectar con API real
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Usuarios de prueba
      const testUsers: Record<string, User> = {
        'admin': { id: 1, username: 'admin', email: 'admin@vetcitas.com', role: 'admin' },
        'vet1': { id: 2, username: 'vet1', email: 'vet1@vetcitas.com', role: 'veterinario' },
        'vet2': { id: 4, username: 'vet2', email: 'vet2@vetcitas.com', role: 'veterinario' },
        'recep1': { id: 3, username: 'recep1', email: 'recep1@vetcitas.com', role: 'recepcionista' }
      }

      if (testUsers[username] && password === '123456') {
        user.value = testUsers[username]
        localStorage.setItem('vetcitas_user', JSON.stringify(user.value))
        return true
      }
      
      return false
    } catch (error) {
      console.error('Error en login:', error)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const logout = () => {
    user.value = null
    localStorage.removeItem('vetcitas_user')
  }

  const initializeAuth = () => {
    const savedUser = localStorage.getItem('vetcitas_user')
    if (savedUser) {
      try {
        user.value = JSON.parse(savedUser)
      } catch (error) {
        console.error('Error parsing saved user:', error)
        localStorage.removeItem('vetcitas_user')
      }
    }
  }

  return {
    user,
    isLoading,
    isAuthenticated,
    userRole,
    login,
    logout,
    initializeAuth
  }
})
