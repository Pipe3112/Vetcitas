<template>
  <div class="agenda-view">
    <div class="agenda-header">
      <h2 class="agenda-title">📅 Agenda de Citas</h2>
      <div class="agenda-filters">
        <BaseInput
          v-model="selectedDate"
          type="date"
          label="Fecha"
          @update:model-value="filterByDate"
        />
      </div>
    </div>

    <div class="agenda-stats">
      <div class="stat-card">
        <div class="stat-number">{{ todayAppointments.length }}</div>
        <div class="stat-label">Citas Hoy</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ upcomingAppointments.length }}</div>
        <div class="stat-label">Próximas Citas</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ filteredAppointments.filter(a => a.status === 'programada').length }}</div>
        <div class="stat-label">Programadas</div>
      </div>
    </div>

    <div class="appointments-container">
      <div v-if="filteredAppointments.length === 0" class="no-appointments">
        <p>No hay citas programadas para la fecha seleccionada.</p>
      </div>

      <div v-else class="appointments-grid">
        <div
          v-for="appointment in filteredAppointments"
          :key="appointment.id"
          :class="[
            'appointment-card',
            `appointment-card--${appointment.status}`
          ]"
        >
          <div class="appointment-header">
            <div class="appointment-time">
              🕐 {{ appointment.time }}
            </div>
            <div class="appointment-status">
              <span :class="`status-badge status-badge--${appointment.status}`">
                {{ getStatusText(appointment.status) }}
              </span>
            </div>
          </div>

          <div class="appointment-details">
            <div class="appointment-animal">
              <strong>🐕 {{ getAnimalName(appointment.animalId) }}</strong>
              <span class="animal-owner">{{ getAnimalOwner(appointment.animalId) }}</span>
            </div>
            
            <div class="appointment-vet">
              <strong>👨‍⚕️ {{ getVeterinarianName(appointment.veterinarianId) }}</strong>
            </div>

            <div class="appointment-reason">
              <strong>Motivo:</strong> {{ appointment.reason }}
            </div>

            <div v-if="appointment.notes" class="appointment-notes">
              <strong>Notas:</strong> {{ appointment.notes }}
            </div>
          </div>

          <div class="appointment-actions">
            <BaseButton
              v-if="appointment.status === 'programada'"
              variant="secondary"
              size="small"
              @click="editAppointment(appointment)"
            >
              ✏️ Editar
            </BaseButton>
            
            <BaseButton
              v-if="appointment.status === 'programada'"
              variant="success"
              size="small"
              @click="completeAppointment(appointment.id)"
            >
              ✅ Completar
            </BaseButton>
            
            <BaseButton
              v-if="appointment.status === 'programada'"
              variant="danger"
              size="small"
              @click="showCancelDialog(appointment)"
            >
              ❌ Cancelar
            </BaseButton>
          </div>
        </div>
      </div>
    </div>

    <!-- Cancel Confirmation Dialog -->
    <div v-if="showCancelConfirm" class="modal-overlay" @click="closeCancelDialog">
      <div class="modal-content" @click.stop>
        <h3>Confirmar Cancelación</h3>
        <p>¿Está seguro que desea cancelar la cita de <strong>{{ appointmentToCancel?.animal }}</strong> con <strong>{{ appointmentToCancel?.veterinarian }}</strong>?</p>
        <div class="modal-actions">
          <BaseButton
            variant="secondary"
            @click="closeCancelDialog"
          >
            No, mantener cita
          </BaseButton>
          <BaseButton
            variant="danger"
            @click="confirmCancel"
            :loading="appointmentsStore.isLoading"
          >
            Sí, cancelar cita
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Edit Appointment Dialog -->
    <div v-if="showEditDialog" class="modal-overlay" @click="closeEditDialog">
      <div class="modal-content modal-content--large" @click.stop>
        <h3>Editar Cita</h3>
        <form @submit.prevent="saveEdit">
          <BaseInput
            v-model="editForm.reason"
            label="Motivo de la consulta"
            required
          />
          
          <BaseInput
            v-model="editForm.notes"
            label="Notas adicionales"
          />

          <div class="modal-actions">
            <BaseButton
              type="button"
              variant="secondary"
              @click="closeEditDialog"
            >
              Cancelar
            </BaseButton>
            <BaseButton
              type="submit"
              variant="primary"
              :loading="appointmentsStore.isLoading"
            >
              Guardar Cambios
            </BaseButton>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useAppointmentsStore, type Appointment } from '@/stores/appointments'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'

const appointmentsStore = useAppointmentsStore()

const selectedDate = ref(new Date().toISOString().split('T')[0])
const showCancelConfirm = ref(false)
const showEditDialog = ref(false)
const appointmentToCancel = ref<{ id: number; animal: string; veterinarian: string } | null>(null)
const appointmentToEdit = ref<Appointment | null>(null)

const editForm = ref({
  reason: '',
  notes: ''
})

const filteredAppointments = computed(() => {
  return appointmentsStore.appointments.filter(apt => apt.date === selectedDate.value)
})

const todayAppointments = computed(() => appointmentsStore.todayAppointments)
const upcomingAppointments = computed(() => appointmentsStore.upcomingAppointments)

const getStatusText = (status: string) => {
  const statusMap = {
    'programada': 'Programada',
    'completada': 'Completada',
    'cancelada': 'Cancelada'
  }
  return statusMap[status as keyof typeof statusMap] || status
}

const getAnimalName = (animalId: number) => {
  const animal = appointmentsStore.getAnimalById(animalId)
  return animal ? animal.name : 'Animal no encontrado'
}

const getAnimalOwner = (animalId: number) => {
  const animal = appointmentsStore.getAnimalById(animalId)
  return animal ? animal.owner : ''
}

const getVeterinarianName = (veterinarianId: number) => {
  const vet = appointmentsStore.getVeterinarianById(veterinarianId)
  return vet ? vet.name : 'Veterinario no encontrado'
}

const filterByDate = () => {
  // La reactividad se encarga automáticamente
}

const showCancelDialog = (appointment: Appointment) => {
  appointmentToCancel.value = {
    id: appointment.id,
    animal: getAnimalName(appointment.animalId),
    veterinarian: getVeterinarianName(appointment.veterinarianId)
  }
  showCancelConfirm.value = true
}

const closeCancelDialog = () => {
  showCancelConfirm.value = false
  appointmentToCancel.value = null
}

const confirmCancel = async () => {
  if (!appointmentToCancel.value) return
  
  try {
    await appointmentsStore.cancelAppointment(appointmentToCancel.value.id)
    closeCancelDialog()
  } catch (error) {
    console.error('Error canceling appointment:', error)
  }
}

const editAppointment = (appointment: Appointment) => {
  appointmentToEdit.value = appointment
  editForm.value = {
    reason: appointment.reason,
    notes: appointment.notes || ''
  }
  showEditDialog.value = true
}

const closeEditDialog = () => {
  showEditDialog.value = false
  appointmentToEdit.value = null
  editForm.value = { reason: '', notes: '' }
}

const saveEdit = async () => {
  if (!appointmentToEdit.value) return
  
  try {
    await appointmentsStore.updateAppointment(appointmentToEdit.value.id, {
      reason: editForm.value.reason,
      notes: editForm.value.notes
    })
    closeEditDialog()
  } catch (error) {
    console.error('Error updating appointment:', error)
  }
}

const completeAppointment = async (id: number) => {
  try {
    await appointmentsStore.updateAppointment(id, { status: 'completada' })
  } catch (error) {
    console.error('Error completing appointment:', error)
  }
}

onMounted(() => {
  appointmentsStore.initializeData()
})
</script>


