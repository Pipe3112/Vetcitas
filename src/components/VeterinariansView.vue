<template>
  <div class="veterinarians-view">
    <div class="veterinarians-header">
      <h2 class="veterinarians-title">👨‍⚕️ Gestión de Veterinarios</h2>
      <BaseButton
        variant="primary"
        @click="showAddDialog = true"
      >
        ➕ Agregar Veterinario
      </BaseButton>
    </div>

    <div class="veterinarians-stats">
      <div class="stat-card">
        <div class="stat-number">{{ appointmentsStore.veterinarians.length }}</div>
        <div class="stat-label">Total Veterinarios</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ activeVeterinarians }}</div>
        <div class="stat-label">Activos Hoy</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ totalAppointmentsToday }}</div>
        <div class="stat-label">Citas Hoy</div>
      </div>
    </div>

    <div class="veterinarians-search">
      <BaseInput
        v-model="searchTerm"
        placeholder="Buscar por nombre o especialización..."
        label="Buscar Veterinario"
      />
    </div>

    <div class="veterinarians-grid">
      <div
        v-for="veterinarian in filteredVeterinarians"
        :key="veterinarian.id"
        class="veterinarian-card"
      >
        <div class="veterinarian-header">
          <div class="veterinarian-name">
            👨‍⚕️ {{ veterinarian.name }}
          </div>
          <div class="veterinarian-status">
            <span :class="['status-indicator', { 'status-indicator--active': isVetActiveToday(veterinarian.id) }]">
              {{ isVetActiveToday(veterinarian.id) ? 'Activo' : 'Inactivo' }}
            </span>
          </div>
        </div>

        <div class="veterinarian-details">
          <div class="veterinarian-info">
            <strong>Especialización:</strong> {{ veterinarian.specialization }}
          </div>
          <div class="veterinarian-info">
            <strong>Email:</strong> {{ veterinarian.email }}
          </div>
          <div class="veterinarian-info">
            <strong>Teléfono:</strong> {{ veterinarian.phone }}
          </div>
          <div class="veterinarian-schedule">
            <strong>Horarios disponibles:</strong>
            <div class="schedule-slots">
              <span
                v-for="slot in veterinarian.schedule"
                :key="slot"
                class="schedule-slot"
              >
                {{ slot }}
              </span>
            </div>
          </div>
        </div>

        <div class="veterinarian-stats-mini">
          <div class="mini-stat">
            <div class="mini-stat-number">{{ getVetAppointmentsToday(veterinarian.id) }}</div>
            <div class="mini-stat-label">Citas Hoy</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-number">{{ getVetTotalAppointments(veterinarian.id) }}</div>
            <div class="mini-stat-label">Total Citas</div>
          </div>
        </div>

        <div class="veterinarian-actions">
          <BaseButton
            variant="secondary"
            size="small"
            @click="editVeterinarian(veterinarian)"
          >
            ✏️ Editar
          </BaseButton>
          <BaseButton
            variant="primary"
            size="small"
            @click="viewSchedule(veterinarian)"
          >
            📅 Ver Agenda
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Add/Edit Veterinarian Dialog -->
    <div v-if="showAddDialog || showEditDialog" class="modal-overlay" @click="closeDialogs">
      <div class="modal-content modal-content--large" @click.stop>
        <h3>{{ showAddDialog ? 'Agregar Nuevo Veterinario' : 'Editar Veterinario' }}</h3>
        <form @submit.prevent="saveVeterinarian">
          <BaseInput
            v-model="veterinarianForm.name"
            label="Nombre Completo"
            required
            :error-message="errors.name"
          />

          <BaseInput
            v-model="veterinarianForm.specialization"
            label="Especialización"
            required
            :error-message="errors.specialization"
          />

          <div class="form-row">
            <BaseInput
              v-model="veterinarianForm.email"
              label="Email"
              type="email"
              required
              :error-message="errors.email"
            />
            <BaseInput
              v-model="veterinarianForm.phone"
              label="Teléfono"
              type="tel"
              required
              :error-message="errors.phone"
            />
          </div>

          <div class="schedule-section">
            <label class="schedule-label">Horarios Disponibles:</label>
            <div class="schedule-grid">
              <label
                v-for="slot in availableTimeSlots"
                :key="slot"
                class="schedule-checkbox"
              >
                <input
                  type="checkbox"
                  :value="slot"
                  v-model="veterinarianForm.schedule"
                />
                <span>{{ slot }}</span>
              </label>
            </div>
            <div v-if="errors.schedule" class="error-message">
              {{ errors.schedule }}
            </div>
          </div>

          <div class="modal-actions">
            <BaseButton
              type="button"
              variant="secondary"
              @click="closeDialogs"
            >
              Cancelar
            </BaseButton>
            <BaseButton
              type="submit"
              variant="primary"
              :loading="isLoading"
            >
              {{ showAddDialog ? 'Agregar Veterinario' : 'Guardar Cambios' }}
            </BaseButton>
          </div>
        </form>
      </div>
    </div>

    <!-- Veterinarian Schedule Dialog -->
    <div v-if="showScheduleDialog" class="modal-overlay" @click="closeScheduleDialog">
      <div class="modal-content modal-content--large" @click.stop>
        <h3>Agenda de {{ selectedVeterinarian?.name }}</h3>
        <div class="schedule-filter">
          <BaseInput
            v-model="scheduleDate"
            type="date"
            label="Fecha"
          />
        </div>
        
        <div v-if="veterinarianAppointments.length === 0" class="no-appointments">
          <p>No hay citas programadas para esta fecha.</p>
        </div>
        
        <div v-else class="appointments-timeline">
          <div
            v-for="appointment in veterinarianAppointments"
            :key="appointment.id"
            class="timeline-item"
          >
            <div class="timeline-time">{{ appointment.time }}</div>
            <div class="timeline-content">
              <div class="timeline-animal">
                🐕 {{ getAnimalName(appointment.animalId) }}
              </div>
              <div class="timeline-reason">{{ appointment.reason }}</div>
              <div class="timeline-status">
                <span :class="`status-badge status-badge--${appointment.status}`">
                  {{ getStatusText(appointment.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div class="modal-actions">
          <BaseButton
            variant="secondary"
            @click="closeScheduleDialog"
          >
            Cerrar
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useAppointmentsStore, type Veterinarian } from '@/stores/appointments'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'

const appointmentsStore = useAppointmentsStore()

const searchTerm = ref('')
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const showScheduleDialog = ref(false)
const selectedVeterinarian = ref<Veterinarian | null>(null)
const scheduleDate = ref(new Date().toISOString().split('T')[0])
const isLoading = ref(false)

const availableTimeSlots = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '14:00', '15:00', '16:00', '17:00', '18:00'
]

const veterinarianForm = ref({
  name: '',
  specialization: '',
  email: '',
  phone: '',
  schedule: [] as string[]
})

const errors = ref({
  name: '',
  specialization: '',
  email: '',
  phone: '',
  schedule: ''
})

const filteredVeterinarians = computed(() => {
  if (!searchTerm.value) return appointmentsStore.veterinarians
  
  const term = searchTerm.value.toLowerCase()
  return appointmentsStore.veterinarians.filter(vet =>
    vet.name.toLowerCase().includes(term) ||
    vet.specialization.toLowerCase().includes(term)
  )
})

const activeVeterinarians = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  const activeVetIds = new Set(
    appointmentsStore.appointments
      .filter(apt => apt.date === today && apt.status === 'programada')
      .map(apt => apt.veterinarianId)
  )
  return activeVetIds.size
})

const totalAppointmentsToday = computed(() => {
  const today = new Date().toISOString().split('T')[0]
  return appointmentsStore.appointments.filter(apt => 
    apt.date === today && apt.status === 'programada'
  ).length
})

const veterinarianAppointments = computed(() => {
  if (!selectedVeterinarian.value) return []
  return appointmentsStore.appointments
    .filter(apt => 
      apt.veterinarianId === selectedVeterinarian.value!.id && 
      apt.date === scheduleDate.value
    )
    .sort((a, b) => a.time.localeCompare(b.time))
})

const isVetActiveToday = (vetId: number) => {
  const today = new Date().toISOString().split('T')[0]
  return appointmentsStore.appointments.some(apt => 
    apt.veterinarianId === vetId && 
    apt.date === today && 
    apt.status === 'programada'
  )
}

const getVetAppointmentsToday = (vetId: number) => {
  const today = new Date().toISOString().split('T')[0]
  return appointmentsStore.appointments.filter(apt => 
    apt.veterinarianId === vetId && 
    apt.date === today && 
    apt.status === 'programada'
  ).length
}

const getVetTotalAppointments = (vetId: number) => {
  return appointmentsStore.appointments.filter(apt => 
    apt.veterinarianId === vetId
  ).length
}

const getAnimalName = (animalId: number) => {
  const animal = appointmentsStore.getAnimalById(animalId)
  return animal ? animal.name : 'Animal no encontrado'
}

const getStatusText = (status: string) => {
  const statusMap = {
    'programada': 'Programada',
    'completada': 'Completada',
    'cancelada': 'Cancelada'
  }
  return statusMap[status as keyof typeof statusMap] || status
}

const validateForm = (): boolean => {
  errors.value = {
    name: '',
    specialization: '',
    email: '',
    phone: '',
    schedule: ''
  }

  let isValid = true

  if (!veterinarianForm.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
    isValid = false
  }

  if (!veterinarianForm.value.specialization.trim()) {
    errors.value.specialization = 'La especialización es requerida'
    isValid = false
  }

  if (!veterinarianForm.value.email.trim()) {
    errors.value.email = 'El email es requerido'
    isValid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(veterinarianForm.value.email)) {
    errors.value.email = 'El email no es válido'
    isValid = false
  }

  if (!veterinarianForm.value.phone.trim()) {
    errors.value.phone = 'El teléfono es requerido'
    isValid = false
  }

  if (veterinarianForm.value.schedule.length === 0) {
    errors.value.schedule = 'Debe seleccionar al menos un horario'
    isValid = false
  }

  return isValid
}

const saveVeterinarian = async () => {
  if (!validateForm()) return

  isLoading.value = true
  
  try {
    if (showAddDialog.value) {
      // Add new veterinarian
      const newVeterinarian: Veterinarian = {
        ...veterinarianForm.value,
        id: Math.max(...appointmentsStore.veterinarians.map(v => v.id), 0) + 1
      }
      appointmentsStore.veterinarians.push(newVeterinarian)
    } else if (selectedVeterinarian.value) {
      // Edit existing veterinarian
      const index = appointmentsStore.veterinarians.findIndex(v => v.id === selectedVeterinarian.value!.id)
      if (index !== -1) {
        appointmentsStore.veterinarians[index] = {
          ...selectedVeterinarian.value,
          ...veterinarianForm.value
        }
      }
    }
    
    closeDialogs()
  } catch (error) {
    console.error('Error saving veterinarian:', error)
  } finally {
    isLoading.value = false
  }
}

const editVeterinarian = (veterinarian: Veterinarian) => {
  selectedVeterinarian.value = veterinarian
  veterinarianForm.value = { ...veterinarian }
  showEditDialog.value = true
}

const viewSchedule = (veterinarian: Veterinarian) => {
  selectedVeterinarian.value = veterinarian
  showScheduleDialog.value = true
}

const closeDialogs = () => {
  showAddDialog.value = false
  showEditDialog.value = false
  selectedVeterinarian.value = null
  veterinarianForm.value = {
    name: '',
    specialization: '',
    email: '',
    phone: '',
    schedule: []
  }
  errors.value = {
    name: '',
    specialization: '',
    email: '',
    phone: '',
    schedule: ''
  }
}

const closeScheduleDialog = () => {
  showScheduleDialog.value = false
  selectedVeterinarian.value = null
}
</script>

<style scoped>
.veterinarians-view {
  max-width: 100%;
}

.veterinarians-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
  gap: 1rem;
}

.veterinarians-title {
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
  margin: 0;
}

.veterinarians-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  color: white;
  padding: 1.5rem;
  border-radius: 0.5rem;
  text-align: center;
}

.stat-number {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.875rem;
  opacity: 0.9;
}

.veterinarians-search {
  margin-bottom: 2rem;
  max-width: 400px;
}

.veterinarians-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.veterinarian-card {
  border: 1px solid #e5e7eb;
  border-radius: 0.5rem;
  padding: 1.5rem;
  background: white;
  transition: box-shadow 0.2s;
}

.veterinarian-card:hover {
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.veterinarian-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.veterinarian-name {
  font-size: 1.25rem;
  font-weight: bold;
  color: #1f2937;
}

.status-indicator {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  background-color: #fee2e2;
  color: #991b1b;
}

.status-indicator--active {
  background-color: #d1fae5;
  color: #065f46;
}

.veterinarian-details {
  margin-bottom: 1rem;
}

.veterinarian-info {
  margin-bottom: 0.5rem;
  color: #4b5563;
  font-size: 0.875rem;
}

.veterinarian-schedule {
  margin-top: 1rem;
}

.schedule-slots {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.schedule-slot {
  background-color: #f3f4f6;
  color: #374151;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
}

.veterinarian-stats-mini {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  padding: 1rem;
  background-color: #f9fafb;
  border-radius: 0.375rem;
}

.mini-stat {
  text-align: center;
  flex: 1;
}

.mini-stat-number {
  font-size: 1.5rem;
  font-weight: bold;
  color: #1f2937;
}

.mini-stat-label {
  font-size: 0.75rem;
  color: #6b7280;
}

.veterinarian-actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.schedule-section {
  margin-bottom: 1rem;
}

.schedule-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
  font-size: 0.875rem;
}

.schedule-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
  gap: 0.5rem;
}

.schedule-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border: 1px solid #d1d5db;
  border-radius: 0.25rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.schedule-checkbox:hover {
  background-color: #f9fafb;
}

.schedule-checkbox input[type="checkbox"] {
  margin: 0;
}

.error-message {
  color: #ef4444;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.schedule-filter {
  margin-bottom: 1rem;
  max-width: 200px;
}

.appointments-timeline {
  max-height: 400px;
  overflow-y: auto;
}

.timeline-item {
  display: flex;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid #e5e7eb;
}

.timeline-time {
  font-weight: bold;
  color: #1f2937;
  min-width: 60px;
}

.timeline-content {
  flex: 1;
}

.timeline-animal {
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 0.25rem;
}

.timeline-reason {
  color: #4b5563;
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
}

.timeline-status {
  text-align: right;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
}

.status-badge--programada {
  background-color: #dbeafe;
  color: #1e40af;
}

.status-badge--completada {
  background-color: #d1fae5;
  color: #065f46;
}

.status-badge--cancelada {
  background-color: #fee2e2;
  color: #991b1b;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1rem;
}

.modal-content {
  background: white;
  border-radius: 0.5rem;
  padding: 2rem;
  max-width: 400px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-content--large {
  max-width: 600px;
}

.modal-content h3 {
  margin: 0 0 1rem 0;
  color: #1f2937;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
}

.no-appointments {
  text-align: center;
  padding: 2rem;
  color: #6b7280;
}

@media (max-width: 768px) {
  .veterinarians-header {
    flex-direction: column;
    align-items: stretch;
  }

  .veterinarians-grid {
    grid-template-columns: 1fr;
  }

  .form-row {
    grid-template-columns: 1fr;
  }

  .schedule-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .modal-actions {
    flex-direction: column;
  }

  .veterinarian-actions {
    justify-content: center;
  }

  .veterinarian-stats-mini {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>
