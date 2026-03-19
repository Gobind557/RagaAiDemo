export type PatientGender = 'Male' | 'Female' | 'Other'
export type PatientStatus = 'Admitted' | 'Discharged' | 'In Review'

export type Patient = {
  id: string
  name: string
  mrn: string
  dob: string // ISO date (YYYY-MM-DD)
  gender: PatientGender
  condition: string
  status: PatientStatus
  lastVisit: string // ISO datetime
  bed?: string
  treatmentTimeDays: number
  readmissionRisk: number // 0..1
}

