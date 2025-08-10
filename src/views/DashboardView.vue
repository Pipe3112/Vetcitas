<template>
  <div class="dashboard">
    <header class="dashboard-header">
      <div class="header-content">
        <h1 class="dashboard-title">🐾 VetCitas Dashboard</h1>
        <div class="header-actions">
          <span class="user-info">
            Bienvenido, {{ authStore.user?.username }}
            <span class="user-role">({{ authStore.user?.role }})</span>
          </span>
          <BaseButton
            variant="secondary"
            size="small"
            @click="handleLogout"
          >
            Cerrar Sesión
          </BaseButton>
        </div>
      </div>
    </header>

    <nav class="dashboard-nav">
      <div class="nav-content">
        <BaseButton
          :variant="activeTab === 'agenda' ? 'primary' : 'secondary'"
          size="small"
          @click="activeTab = 'agenda'"
        >
          📅 Agenda
        </BaseButton>
        <BaseButton
          :variant="activeTab === 'animals' ? 'primary' : 'secondary'"
          size="small"
          @click="activeTab = 'animals'"
        >
          🐕 Animales
        </BaseButton>
        <BaseButton
          :variant="activeTab === 'veterinarians' ? 'primary' : 'secondary'"
          size="small"
          @click="activeTab = 'veterinarians'"
        >
          👨‍⚕️ Veterinarios
        </BaseButton>
        <BaseButton
          :variant="activeTab === 'new-appointment' ? 'primary' : 'secondary'"
          size="small"
          @click="activeTab = 'new-appointment'"
        >
          ➕ Nueva Cita
        </BaseButton>
      </div>
    </nav>

    <main class="dashboard-main">
      <!-- Agenda Tab -->
      <div v-if="activeTab === 'agenda'" class="tab-content">
        <AgendaView />
      </div>

      <!-- Animals Tab -->
      <div v-if="activeTab === 'animals'" class="tab-content">
        <AnimalsView />
      </div>

      <!-- Veterinarians Tab -->
      <div v-if="activeTab === 'veterinarians'" class="tab-content">
        <VeterinariansView />
      </div>

      <!-- New Appointment Tab -->
      <div v-if="activeTab === 'new-appointment'" class="tab-content">
        <NewAppointmentView @appointment-created="activeTab = 'agenda'" />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAppointmentsStore } from '@/stores/appointments'
import BaseButton from '@/components/BaseButton.vue'
import AgendaView from '@/components/AgendaView.vue'
import AnimalsView from '@/components/AnimalsView.vue'
import VeterinariansView from '@/components/VeterinariansView.vue'
import NewAppointmentView from '@/components/NewAppointmentView.vue'

const router = useRouter()
const authStore = useAuthStore()
const appointmentsStore = useAppointmentsStore()

const activeTab = ref('agenda')

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}

onMounted(() => {
  appointmentsStore.initializeData()
})
</script>


