<template>
  <div class="animals-view">
    <div class="animals-header">
      <h2 class="animals-title">🐕 Gestión de Animales</h2>
      <BaseButton
        variant="primary"
        @click="showAddDialog = true"
      >
        ➕ Agregar Animal
      </BaseButton>
    </div>

    <div class="animals-stats">
      <div class="stat-card">
        <div class="stat-number">{{ appointmentsStore.animals.length }}</div>
        <div class="stat-label">Total Animales</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ dogCount }}</div>
        <div class="stat-label">Perros</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ catCount }}</div>
        <div class="stat-label">Gatos</div>
      </div>
    </div>

    <div class="animals-search">
      <BaseInput
        v-model="searchTerm"
        placeholder="Buscar por nombre, propietario o especie..."
        label="Buscar Animal"
      />
    </div>

    <div class="animals-grid">
      <div
        v-for="animal in filteredAnimals"
        :key="animal.id"
        class="animal-card"
      >
        <div class="animal-header">
          <div class="animal-name">
            {{ getSpeciesEmoji(animal.species) }} {{ animal.name }}
          </div>
          <div class="animal-age">{{ animal.age }} años</div>
        </div>

        <div class="animal-details">
          <div class="animal-info">
            <strong>Especie:</strong> {{ animal.species }}
          </div>
          <div class="animal-info">
            <strong>Raza:</strong> {{ animal.breed }}
          </div>
          <div class="animal-info">
            <strong>Propietario:</strong> {{ animal.owner }}
          </div>
          <div class="animal-info">
            <strong>Teléfono:</strong> {{ animal.ownerPhone }}
          </div>
        </div>

        <div class="animal-actions">
          <BaseButton
            variant="secondary"
            size="small"
            @click="editAnimal(animal)"
          >
            ✏️ Editar
          </BaseButton>
          <BaseButton
            variant="primary"
            size="small"
            @click="viewAppointments(animal)"
          >
            📅 Ver Citas
          </BaseButton>
        </div>
      </div>
    </div>

    <!-- Add/Edit Animal Dialog -->
    <div v-if="showAddDialog || showEditDialog" class="modal-overlay" @click="closeDialogs">
      <div class="modal-content modal-content--large" @click.stop>
        <h3>{{ showAddDialog ? 'Agregar Nuevo Animal' : 'Editar Animal' }}</h3>
        <form @submit.prevent="saveAnimal">
          <BaseInput
            v-model="animalForm.name"
            label="Nombre del Animal"
            required
            :error-message="errors.name"
          />

          <div class="form-row">
            <BaseInput
              v-model="animalForm.species"
              label="Especie"
              required
              :error-message="errors.species"
            />
            <BaseInput
              v-model="animalForm.breed"
              label="Raza"
              required
              :error-message="errors.breed"
            />
          </div>

          <BaseInput
            v-model.number="animalForm.age"
            label="Edad (años)"
            type="number"
            required
            :error-message="errors.age"
          />

          <BaseInput
            v-model="animalForm.owner"
            label="Nombre del Propietario"
            required
            :error-message="errors.owner"
          />

          <BaseInput
            v-model="animalForm.ownerPhone"
            label="Teléfono del Propietario"
            type="tel"
            required
            :error-message="errors.ownerPhone"
          />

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
              {{ showAddDialog ? 'Agregar Animal' : 'Guardar Cambios' }}
            </BaseButton>
          </div>
        </form>
      </div>
    </div>

    <!-- Animal Appointments Dialog -->
    <div v-if="showAppointmentsDialog" class="modal-overlay" @click="closeAppointmentsDialog">
      <div class="modal-content modal-content--large" @click.stop>
        <h3>Citas de {{ selectedAnimal?.name }}</h3>
        <div v-if="animalAppointments.length === 0" class="no-appointments">
          <p>Este animal no tiene citas programadas.</p>
        </div>
        <div v-else class="appointments-list">
          <div
            v-for="appointment in animalAppointments"
            :key="appointment.id"
            class="appointment-item"
          >
            <div class="appointment-date">
              📅 {{ formatDate(appointment.date) }} - {{ appointment.time }}
            </div>
            <div class="appointment-vet">
              👨‍⚕️ {{ getVeterinarianName(appointment.veterinarianId) }}
            </div>
            <div class="appointment-reason">
              <strong>Motivo:</strong> {{ appointment.reason }}
            </div>
            <div class="appointment-status">
              <span :class="`status-badge status-badge--${appointment.status}`">
                {{ getStatusText(appointment.status) }}
              </span>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <BaseButton
            variant="secondary"
            @click="closeAppointmentsDialog"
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
import { useAppointmentsStore, type Animal } from '@/stores/appointments'
import BaseInput from '@/components/BaseInput.vue'
import BaseButton from '@/components/BaseButton.vue'

const appointmentsStore = useAppointmentsStore()

const searchTerm = ref('')
const showAddDialog = ref(false)
const showEditDialog = ref(false)
const showAppointmentsDialog = ref(false)
const selectedAnimal = ref<Animal | null>(null)
const isLoading = ref(false)

const animalForm = ref({
  name: '',
  species: '',
  breed: '',
  age: 0,
  owner: '',
  ownerPhone: ''
})

const errors = ref({
  name: '',
  species: '',
  breed: '',
  age: '',
  owner: '',
  ownerPhone: ''
})

const filteredAnimals = computed(() => {
  if (!searchTerm.value) return appointmentsStore.animals
  
  const term = searchTerm.value.toLowerCase()
  return appointmentsStore.animals.filter(animal =>
    animal.name.toLowerCase().includes(term) ||
    animal.owner.toLowerCase().includes(term) ||
    animal.species.toLowerCase().includes(term) ||
    animal.breed.toLowerCase().includes(term)
  )
})

const dogCount = computed(() => 
  appointmentsStore.animals.filter(animal => 
    animal.species.toLowerCase().includes('perro')
  ).length
)

const catCount = computed(() => 
  appointmentsStore.animals.filter(animal => 
    animal.species.toLowerCase().includes('gato')
  ).length
)

const animalAppointments = computed(() => {
  if (!selectedAnimal.value) return []
  return appointmentsStore.appointments.filter(apt => 
    apt.animalId === selectedAnimal.value!.id
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
})

const getSpeciesEmoji = (species: string) => {
  const speciesLower = species.toLowerCase()
  if (speciesLower.includes('perro')) return '🐕'
  if (speciesLower.includes('gato')) return '🐱'
  if (speciesLower.includes('ave') || speciesLower.includes('pájaro')) return '🐦'
  if (speciesLower.includes('conejo')) return '🐰'
  return '🐾'
}

const getVeterinarianName = (veterinarianId: number) => {
  const vet = appointmentsStore.getVeterinarianById(veterinarianId)
  return vet ? vet.name : 'Veterinario no encontrado'
}

const getStatusText = (status: string) => {
  const statusMap = {
    'programada': 'Programada',
    'completada': 'Completada',
    'cancelada': 'Cancelada'
  }
  return statusMap[status as keyof typeof statusMap] || status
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

const validateForm = (): boolean => {
  errors.value = {
    name: '',
    species: '',
    breed: '',
    age: '',
    owner: '',
    ownerPhone: ''
  }

  let isValid = true

  if (!animalForm.value.name.trim()) {
    errors.value.name = 'El nombre es requerido'
    isValid = false
  }

  if (!animalForm.value.species.trim()) {
    errors.value.species = 'La especie es requerida'
    isValid = false
  }

  if (!animalForm.value.breed.trim()) {
    errors.value.breed = 'La raza es requerida'
    isValid = false
  }

  if (!animalForm.value.age || animalForm.value.age < 0) {
    errors.value.age = 'La edad debe ser un número válido'
    isValid = false
  }

  if (!animalForm.value.owner.trim()) {
    errors.value.owner = 'El nombre del propietario es requerido'
    isValid = false
  }

  if (!animalForm.value.ownerPhone.trim()) {
    errors.value.ownerPhone = 'El teléfono es requerido'
    isValid = false
  }

  return isValid
}

const saveAnimal = async () => {
  if (!validateForm()) return

  isLoading.value = true
  
  try {
    if (showAddDialog.value) {
      // Add new animal
      const newAnimal: Animal = {
        ...animalForm.value,
        id: Math.max(...appointmentsStore.animals.map(a => a.id), 0) + 1
      }
      appointmentsStore.animals.push(newAnimal)
    } else if (selectedAnimal.value) {
      // Edit existing animal
      const index = appointmentsStore.animals.findIndex(a => a.id === selectedAnimal.value!.id)
      if (index !== -1) {
        appointmentsStore.animals[index] = {
          ...selectedAnimal.value,
          ...animalForm.value
        }
      }
    }
    
    closeDialogs()
  } catch (error) {
    console.error('Error saving animal:', error)
  } finally {
    isLoading.value = false
  }
}

const editAnimal = (animal: Animal) => {
  selectedAnimal.value = animal
  animalForm.value = { ...animal }
  showEditDialog.value = true
}

const viewAppointments = (animal: Animal) => {
  selectedAnimal.value = animal
  showAppointmentsDialog.value = true
}

const closeDialogs = () => {
  showAddDialog.value = false
  showEditDialog.value = false
  selectedAnimal.value = null
  animalForm.value = {
    name: '',
    species: '',
    breed: '',
    age: 0,
    owner: '',
    ownerPhone: ''
  }
  errors.value = {
    name: '',
    species: '',
    breed: '',
    age: '',
    owner: '',
    ownerPhone: ''
  }
}

const closeAppointmentsDialog = () => {
  showAppointmentsDialog.value = false
  selectedAnimal.value = null
}
</script>


