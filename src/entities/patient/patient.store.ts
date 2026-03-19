import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Patient } from './patient.types'
import { mockPatients } from './patient.data'

export type PatientsViewMode = 'grid' | 'list'

type PatientState = {
  patients: Patient[]
  viewMode: PatientsViewMode
  search: string

  setViewMode: (mode: PatientsViewMode) => void
  setSearch: (query: string) => void
}

export const usePatientStore = create<PatientState>()(
  persist(
    (set) => ({
      patients: mockPatients,
      viewMode: 'grid',
      search: '',

      setViewMode: (mode) => set({ viewMode: mode }),
      setSearch: (query) => set({ search: query }),
    }),
    {
      name: 'patient-ui',
      // Persist only UI preference (view mode).
      partialize: (s) => ({ viewMode: s.viewMode }),
    },
  ),
)

