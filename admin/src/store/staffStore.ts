import { create } from 'zustand'
import type { StaffRecord, Property } from '../contexts/AuthContext'

type StaffStore = {
  staff: StaffRecord | null
  property: Property | null
  allProperties: Property[]
  selectedPropertyId: string | null
  pendingOrdersCount: number
  setStaff: (s: StaffRecord | null) => void
  setProperty: (p: Property | null) => void
  setAllProperties: (p: Property[]) => void
  setSelectedPropertyId: (id: string | null) => void
  setPendingOrdersCount: (n: number) => void
}

export const useStaffStore = create<StaffStore>((set) => ({
  staff: null,
  property: null,
  allProperties: [],
  selectedPropertyId: null,
  pendingOrdersCount: 0,
  setStaff: (s) => set({ staff: s }),
  setProperty: (p) => set({ property: p }),
  setAllProperties: (p) => set({ allProperties: p }),
  setSelectedPropertyId: (id) => set({ selectedPropertyId: id }),
  setPendingOrdersCount: (n) => set({ pendingOrdersCount: n })
}))
