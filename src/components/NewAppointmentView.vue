<template>
  <div class="new-appointment-view">
    <div class="appointment-header">
      <h2 class="appointment-title">➕ Agendar Nueva Cita</h2>
      <p class="appointment-subtitle">Complete todos los campos para programar una nueva cita veterinaria</p>
    </div>

    <form @submit.prevent="createAppointment" class="appointment-form">
      <div class="form-section">
        <h3 class="section-title">🐕 Información del Animal</h3>
        
        <div class="form-group">
          <label class="form-label">Seleccionar Animal:</label>
          <select
            v-model="appointmentForm.animalId"
            class="form-select"
            required
            :class="{ 'form-select--error': errors.animalId }"
          >
            <option value="">Seleccione un animal</option>
            <option
              v-for="animal in appointmentsStore.animals"
              :key="animal.id"
              :value="animal.id"
            >
              {{ getSpeciesEmoji(animal.species) }} {{ animal.name }} - {{ animal.owner }}
            </option>
          </select>
          <div v-if="errors.animalId" class="error-message">
            {{ errors.animalId }}
          </div>
        </div>

        <div v-if="selectedAnimal" class="animal-preview">
          <div class="preview-card">
            <h4>{{ getSpeciesEmoji(selectedAnimal.species) }} {{ selectedAnimal.name }}</h4>
            <p><strong>Propietario:</strong> {{ selectedAnimal.owner }}</p>
            <p><strong>Especie:</strong> {{ selectedAnimal.species }} - {{ selectedAnimal.breed }}</p>
            <p><strong>Edad:</strong> {{ selectedAnimal.age }} años</p>
            <p><strong>Teléfono:</strong> {{ selectedAnimal.ownerPhone }}</p>
          </div>
        </div>
      </div>

      <div class="form-section">
        <h3 class="section-title">👨‍⚕️ Información del Veterinario</h3>
        
        <div class="form-group">
          <label class="form-label">Seleccionar Veterinario:</label>
          <select
            v-model="appointmentForm.veterinarianId"
            class="form-select"
            required
            :class="{ 'form-select--error': errors.veterinarianId }"
            @change="onVeterinarianChange"
          >
            <option value="">Seleccione un veterinario</option>
            <option
              v-for="vet in appointmentsStore.veterinarians"
              :key="vet.id"
              :value="vet.id"
            >
              👨‍⚕️ {{ vet.name }} - {{ vet.specialization }}
            </option>
          </select>
          <div v-if="errors.veterinarianId" class="error-message">
            {{ errors.veterinarianId }}
          </div>
        </div>

        <div v-if="selectedVeterinarian" class="veterinarian-preview">
          <div class="preview-card">
            <h4>👨‍⚕️ {{ selectedVeterinarian.name }}</h4>
            <p><strong>Especialización:</strong> {{ selectedVeterinarian.specialization }}</p>
            <p><strong>Email:</strong> {{ selectedVeterinarian.email }}</p>
            <p><strong>Teléfono:</strong> {{ selectedVeterinarian.phone }}</p>
          </div>
        </div>
      </div>

      <div class="form-section">
        <h3 class="section-title">📅 Fecha y Hora</h3>
        
        <div class="form-row">
          <BaseInput
            v-model="appointmentForm.date"
            label="Fecha de la Cita"
            type="date"
            required
            :error-message="errors.date"
            :min="minDate"
            @update:model-value="onDateChange"
          />
        </div>

        <div v-if="appointmentForm.date && appointmentForm.veterinarianId" class="time-slots">
          <label class="form-label">Horarios Disponibles:</label>
          <div v-if="availableSlots.length === 0" class="no-slots">
            <p>No hay horarios disponibles para esta fecha y veterinario.</p>
            <p>Por favor, seleccione otra fecha o veterinario.</p>
          </div>
          <div v-else class="slots-grid">
            <label
              v-for="slot in availableSlots"
              :key="slot"
              class="slot-option"
              :class="{ 'slot-option--selected': appointmentForm.time === slot }"
            >
              <input
                type="radio"
                :value="slot"
                v-model="appointmentForm.time"
                name="timeSlot"
                required
              />
              <span>{{ slot }}</span>
            </label>
          </div>
          <div v-if="errors.time" class="error-message">
            {{ errors.time }}
          </div>
        </div>
      </div>

      <div class="form-section">
        <h3 class="section-title">📝 Detalles de la Cita</h3>
        
        <BaseInput
          v-model="appointmentForm.reason"
          label="Motivo de la Consulta"
          required
          :error-message="errors.reason"
          placeholder="Ej: Consulta general, vacunación, control..."
        />

        <BaseInput
          v-model="appointmentForm.notes"
          label="Notas Adicionales (Opcional)"
          placeholder="Información adicional sobre la cita..."
        />
      </div>

      <div class="form-actions">
        <BaseButton
          type="button"
          variant="secondary"
          @click="resetForm"
        >
          Limpiar Formulario
        </BaseButton>
        <BaseButton
          type="submit"
          variant="primary"
          :loading="appointmentsStore.isLoading"
          loading-text="Creando cita..."
        >
          Agendar Cita
        </BaseButton>
      </div>
    </form>

    <!-- Success Modal -->
    <div v-if="showSuccessModal" class="modal-overlay" @click="closeSuccessModal">
      <div class="modal-content" @click.stop>
        <div class="success-content">
          <div class="success-icon">✅</div>
          <h3>¡Cita Agendada Exitosamente!</h3>
          <div class="success-details">
            <p><strong>Animal:</strong> {{ successData.animal }}</p>
            <p><strong>Veterinario:</strong> {{ successData.veterinarian }}</p>
            <p><strong>Fecha:</strong> {{ successData.date }}</p>
            <p><strong>Hora:</strong> {{ successData.time }}</p>
            <p><strong>Motivo:</strong> {{ successData.reason }}</p>
          </div>
          <div class="modal-actions">
            <BaseButton
              variant="primary"
              @click="closeSuccessModal"
            >
              Continuar
            </BaseButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useAppointmentsStore, type Animal, type Veterinarian } from '@/stores/appointments'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'

const emit = defineEmits<{
  'appointment-created': []
}>()

const appointmentsStore = useAppointmentsStore()

const showSuccessModal = ref(false)
const successData = ref({
  animal: '',
  veterinarian: '',
  date: '',
  time: '',
  reason: ''
})

const appointmentForm = ref({
  animalId: '',
  veterinarianId: '',
  date: '',
  time: '',
  reason: '',
  notes: ''
})

const errors = ref({
  animalId: '',
  veterinarianId: '',
  date: '',
  time: '',
  reason: ''
})

const minDate = computed(() => {
  const today = new Date()
  return today.toISOString().split('T')[0]
})

const selectedAnimal = computed(() => {
  if (!appointmentForm.value.animalId) return null
  return appointmentsStore.getAnimalById(Number(appointmentForm.value.animalId))
})

const selectedVeterinarian = computed(() => {
  if (!appointmentForm.value.veterinarianId) return null
  return appointmentsStore.getVeterinarianById(Number(appointmentForm.value.veterinarianId))
})

const availableSlots = computed(() => {
  if (!appointmentForm.value.veterinarianId || !appointmentForm.value.date) {
    return []
  }
  
  return appointmentsStore.getAvailableSlots(
    Number(appointmentForm.value.veterinarianId),
    appointmentForm.value.date
  )
})

const getSpeciesEmoji = (species: string) => {
  const speciesLower = species.toLowerCase()
  if (speciesLower.includes('perro')) return '🐕'
  if (speciesLower.includes('gato')) return '🐱'
  if (speciesLower.includes('ave') || speciesLower.includes('pájaro')) return '🐦'
  if (speciesLower.includes('conejo')) return '🐰'
  return '🐾'
}

const validateForm = (): boolean => {
  errors.value = {
    animalId: '',
    veterinarianId: '',
    date: '',
    time: '',
    reason: ''
  }

  let isValid = true

  if (!appointmentForm.value.animalId) {
    errors.value.animalId = 'Debe seleccionar un animal'
    isValid = false
  }

  if (!appointmentForm.value.veterinarianId) {
    errors.value.veterinarianId = 'Debe seleccionar un veterinario'
    isValid = false
  }

  if (!appointmentForm.value.date) {
    errors.value.date = 'Debe seleccionar una fecha'
    isValid = false
  } else {
    const selectedDate = new Date(appointmentForm.value.date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    if (selectedDate < today) {
      errors.value.date = 'La fecha no puede ser anterior a hoy'
      isValid = false
    }
  }

  if (!appointmentForm.value.time) {
    errors.value.time = 'Debe seleccionar una hora'
    isValid = false
  }

  if (!appointmentForm.value.reason.trim()) {
    errors.value.reason = 'Debe especificar el motivo de la consulta'
    isValid = false
  }

  return isValid
}

const createAppointment = async () => {
  if (!validateForm()) return

  try {
    const appointmentData = {
      animalId: Number(appointmentForm.value.animalId),
      veterinarianId: Number(appointmentForm.value.veterinarianId),
      date: appointmentForm.value.date,
      time: appointmentForm.value.time,
      reason: appointmentForm.value.reason.trim(),
      notes: appointmentForm.value.notes.trim(),
      status: 'programada' as const
    }

    await appointmentsStore.createAppointment(appointmentData)

    // Prepare success data
    successData.value = {
      animal: selectedAnimal.value?.name || '',
      veterinarian: selectedVeterinarian.value?.name || '',
      date: formatDate(appointmentForm.value.date),
      time: appointmentForm.value.time,
      reason: appointmentForm.value.reason
    }

    showSuccessModal.value = true
    resetForm()
  } catch (error) {
    console.error('Error creating appointment:', error)
    // Here you could show an error message to the user
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('es-ES', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

const resetForm = () => {
  appointmentForm.value = {
    animalId: '',
    veterinarianId: '',
    date: '',
    time: '',
    reason: '',
    notes: ''
  }
  errors.value = {
    animalId: '',
    veterinarianId: '',
    date: '',
    time: '',
    reason: ''
  }
}

const onVeterinarianChange = () => {
  // Reset time when veterinarian changes
  appointmentForm.value.time = ''
}

const onDateChange = () => {
  // Reset time when date changes
  appointmentForm.value.time = ''
}

const closeSuccessModal = () => {
  showSuccessModal.value = false
  emit('appointment-created')
}

// Watch for changes in available slots to reset time if current selection becomes unavailable
watch(availableSlots, (newSlots) => {
  if (appointmentForm.value.time && !newSlots.includes(appointmentForm.value.time)) {
    appointmentForm.value.time = ''
  }
})
</script>

<style scoped>
.new-appointment-view {
  max-width: 800px;
  margin: 0 auto;
}

.appointment-header {
  text-align: center;
  margin-bottom: 2rem;
}

.appointment-title {
  font-size: 1.75rem;
  font-weight: bold;
  color: #1f2937;
  margin: 0 0 0.5rem 0;
}

.appointment-subtitle {
  color: #6b7280;
  font-size: 1rem;
  margin: 0;
}

.appointment-form {
  background: white;
  border-radius: 0.5rem;
  padding: 2rem;
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
}

.form-section {
  margin-bottom: 2rem;
  padding-bottom: 2rem;
  border-bottom: 1px solid #e5e7eb;
}

.form-section:last-of-type {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}

.section-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 1rem 0;
}

.form-group {
  margin-bottom: 1rem;
}

.form-label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #374151;
  font-size: 0.875rem;
}

.form-select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 0.375rem;
  font-size: 1rem;
  background-color: white;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-select--error {
  border-color: #ef4444;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

.preview-card {
  background: #f9fafb;
  border: 1px solid #e5e7eb;
  border-radius: 0.375rem;
  padding: 1rem;
  margin-top: 1rem;
}

.preview-card h4 {
  margin: 0 0 0.5rem 0;
  color: #1f2937;
  font-size: 1.125rem;
}

.preview-card p {
  margin: 0.25rem 0;
  color: #4b5563;
  font-size: 0.875rem;
}

.time-slots {
  margin-top: 1rem;
}

.no-slots {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 1rem;
  border-radius: 0.375rem;
  text-align: center;
}

.no-slots p {
  margin: 0.25rem 0;
}

.slots-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.slot-option {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem;
  border: 2px solid #d1d5db;
  border-radius: 0.375rem;
  cursor: pointer;
  transition: all 0.2s;
  background: white;
}

.slot-option:hover {
  border-color: #3b82f6;
  background-color: #f8fafc;
}

.slot-option--selected {
  border-color: #3b82f6;
  background-color: #dbeafe;
  color: #1e40af;
}

.slot-option input[type="radio"] {
  display: none;
}

.slot-option span {
  font-weight: 500;
}

.error-message {
  color: #ef4444;
  font-size: 0.875rem;
  margin-top: 0.25rem;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
  padding-top: 2rem;
  border-top: 1px solid #e5e7eb;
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
  max-width: 500px;
  width: 100%;
}

.success-content {
  text-align: center;
}

.success-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.success-content h3 {
  color: #1f2937;
  margin: 0 0 1rem 0;
  font-size: 1.5rem;
}

.success-details {
  background: #f9fafb;
  border-radius: 0.375rem;
  padding: 1rem;
  margin: 1rem 0;
  text-align: left;
}

.success-details p {
  margin: 0.5rem 0;
  color: #4b5563;
}

.modal-actions {
  display: flex;
  justify-content: center;
  margin-top: 1rem;
}

@media (max-width: 768px) {
  .appointment-form {
    padding: 1rem;
  }

  .slots-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .form-actions {
    flex-direction: column;
  }

  .appointment-title {
    font-size: 1.5rem;
  }
}
</style>
