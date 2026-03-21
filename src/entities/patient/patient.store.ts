import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Patient } from './patient.types'
import { mockPatients } from './patient.data'

export type PatientsViewMode = 'grid' | 'list'

type PatientState = {
  patients: Patient[]
  viewMode: PatientsViewMode
  search: string

  selectedPatient: Patient | null
  isDrawerOpen: boolean

  setViewMode: (mode: PatientsViewMode) => void
  setSearch: (query: string) => void

  openPatientDrawer: (patient: Patient) => void
  closePatientDrawer: () => void
  setPatientStatus: (patientId: string, status: Patient['status']) => void
}

export const usePatientStore = create<PatientState>()(
  persist(
    (set) => ({
      patients: mockPatients,
      viewMode: 'grid',
      search: '',

      selectedPatient: null,
      isDrawerOpen: false,

      setViewMode: (mode) => set({ viewMode: mode }),
      setSearch: (query) => set({ search: query }),

      openPatientDrawer: (patient) =>
        set(() => ({
          selectedPatient: patient,
          isDrawerOpen: true,
        })),
      closePatientDrawer: () =>
        set(() => ({
          selectedPatient: null,
          isDrawerOpen: false,
        })),
      setPatientStatus: (patientId, status) =>
        set((s) => {
          const nextPatients = s.patients.map((p) =>
            p.id === patientId ? { ...p, status } : p,
          )

          return {
            patients: nextPatients,
            selectedPatient:
              s.selectedPatient && s.selectedPatient.id === patientId
                ? { ...s.selectedPatient, status }
                : s.selectedPatient,
          }
        }),
    }),
    {
      name: 'patient-ui',
      // Persist only UI preference (view mode).
      partialize: (s) => ({ viewMode: s.viewMode }),
    },
  ),
)

