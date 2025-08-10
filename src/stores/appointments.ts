import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Animal {
  id: number
  name: string
  species: string
  breed: string
  age: number
  owner: string
  ownerPhone: string
}

export interface Veterinarian {
  id: number
  name: string
  specialization: string
  phone: string
  email: string
  schedule: string[]
}

export interface Appointment {
  id: number
  animalId: number
  veterinarianId: number
  date: string
  time: string
  reason: string
  status: 'programada' | 'completada' | 'cancelada'
  notes?: string
  createdAt: string
}

export const useAppointmentsStore = defineStore('appointments', () => {
  const appointments = ref<Appointment[]>([])
  const animals = ref<Animal[]>([])
  const veterinarians = ref<Veterinarian[]>([])
  const isLoading = ref(false)

  // Computed
  const todayAppointments = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointments.value.filter(apt => apt.date === today)
  })

  const upcomingAppointments = computed(() => {
    const today = new Date().toISOString().split('T')[0]
    return appointments.value.filter(apt => apt.date >= today && apt.status === 'programada')
  })

  // Actions
  const initializeData = () => {
    // Datos de prueba - Animales
    animals.value = [
      { id: 1, name: 'Max', species: 'Perro', breed: 'Golden Retriever', age: 3, owner: 'Juan Pérez', ownerPhone: '123-456-7890' },
      { id: 2, name: 'Luna', species: 'Gato', breed: 'Siamés', age: 2, owner: 'María García', ownerPhone: '098-765-4321' },
      { id: 3, name: 'Rocky', species: 'Perro', breed: 'Bulldog', age: 5, owner: 'Carlos López', ownerPhone: '555-123-4567' }
    ]

    // Datos de prueba - Veterinarios
    veterinarians.value = [
      { id: 1, name: 'Dr. Ana Rodríguez', specialization: 'Medicina General', phone: '111-222-3333', email: 'ana@vetcitas.com', schedule: ['08:00', '09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
      { id: 2, name: 'Dr. Luis Martínez', specialization: 'Cirugía', phone: '444-555-6666', email: 'luis@vetcitas.com', schedule: ['09:00', '10:00', '11:00', '15:00', '16:00', '17:00'] },
      { id: 3, name: 'Dra. Carmen Silva', specialization: 'Dermatología', phone: '777-888-9999', email: 'carmen@vetcitas.com', schedule: ['08:00', '09:00', '14:00', '15:00', '16:00'] }
    ]

    // Datos de prueba - Citas
    const today = new Date()
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    appointments.value = [
      {
        id: 1,
        animalId: 1,
        veterinarianId: 1,
        date: today.toISOString().split('T')[0],
        time: '09:00',
        reason: 'Consulta general',
        status: 'programada',
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        animalId: 2,
        veterinarianId: 2,
        date: today.toISOString().split('T')[0],
        time: '15:00',
        reason: 'Vacunación',
        status: 'programada',
        createdAt: new Date().toISOString()
      },
      {
        id: 3,
        animalId: 3,
        veterinarianId: 1,
        date: tomorrow.toISOString().split('T')[0],
        time: '10:00',
        reason: 'Control post-operatorio',
        status: 'programada',
        createdAt: new Date().toISOString()
      }
    ]
  }

  const createAppointment = async (appointmentData: Omit<Appointment, 'id' | 'createdAt'>): Promise<boolean> => {
    isLoading.value = true
    
    try {
      // Validar que no haya conflicto de horario
      const conflict = appointments.value.find(apt => 
        apt.veterinarianId === appointmentData.veterinarianId &&
        apt.date === appointmentData.date &&
        apt.time === appointmentData.time &&
        apt.status === 'programada'
      )

      if (conflict) {
        throw new Error('Ya existe una cita programada para ese veterinario en esa fecha y hora')
      }

      const newAppointment: Appointment = {
        ...appointmentData,
        id: Math.max(...appointments.value.map(a => a.id), 0) + 1,
        createdAt: new Date().toISOString()
      }

      appointments.value.push(newAppointment)
      return true
    } catch (error) {
      console.error('Error creating appointment:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const updateAppointment = async (id: number, updates: Partial<Appointment>): Promise<boolean> => {
    isLoading.value = true
    
    try {
      const index = appointments.value.findIndex(apt => apt.id === id)
      if (index === -1) {
        throw new Error('Cita no encontrada')
      }

      appointments.value[index] = { ...appointments.value[index], ...updates }
      return true
    } catch (error) {
      console.error('Error updating appointment:', error)
      throw error
    } finally {
      isLoading.value = false
    }
  }

  const cancelAppointment = async (id: number): Promise<boolean> => {
    return updateAppointment(id, { status: 'cancelada' })
  }

  const getAnimalById = (id: number) => animals.value.find(animal => animal.id === id)
  const getVeterinarianById = (id: number) => veterinarians.value.find(vet => vet.id === id)
  const getAppointmentById = (id: number) => appointments.value.find(apt => apt.id === id)

  const getAvailableSlots = (veterinarianId: number, date: string): string[] => {
    const vet = getVeterinarianById(veterinarianId)
    if (!vet) return []

    const bookedSlots = appointments.value
      .filter(apt => 
        apt.veterinarianId === veterinarianId && 
        apt.date === date && 
        apt.status === 'programada'
      )
      .map(apt => apt.time)

    return vet.schedule.filter(slot => !bookedSlots.includes(slot))
  }

  return {
    appointments,
    animals,
    veterinarians,
    isLoading,
    todayAppointments,
    upcomingAppointments,
    initializeData,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    getAnimalById,
    getVeterinarianById,
    getAppointmentById,
    getAvailableSlots
  }
})
