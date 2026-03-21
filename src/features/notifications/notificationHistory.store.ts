import { create } from 'zustand'
import type { HealthcareNotificationKind } from './healthcareNotification.types'

export type NotificationHistoryItem = {
  id: string
  kind: HealthcareNotificationKind
  patientId: string
  patientName?: string
  title: string
  body: string
  path: string
  at: string
}

type NotificationHistoryState = {
  items: NotificationHistoryItem[]
  push: (item: NotificationHistoryItem) => void
  clear: () => void
}

const MAX_ITEMS = 50

export const useNotificationHistoryStore = create<NotificationHistoryState>((set) => ({
  items: [],
  push: (item) =>
    set((s) => ({
      items: [item, ...s.items].slice(0, MAX_ITEMS),
    })),
  clear: () => set({ items: [] }),
}))
