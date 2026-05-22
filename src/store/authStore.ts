import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Usuario } from '../types'

interface AuthState {
  user: Usuario | null
  isLocked: boolean
  lastActivity: number
  login: (user: Usuario) => void
  logout: () => void
  lock: () => void
  unlock: () => void
  updateActivity: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLocked: false,
      lastActivity: Date.now(),

      login: (user) => set({ user, isLocked: false, lastActivity: Date.now() }),
      logout: () => set({ user: null, isLocked: false }),
      lock: () => set({ isLocked: true }),
      unlock: () => set({ isLocked: false, lastActivity: Date.now() }),
      updateActivity: () => set({ lastActivity: Date.now() }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ user: state.user }),
    }
  )
)

// Type declaration for window.api
declare global {
  interface Window {
    api: {
      auth: {
        login: (credentials: { username: string; password: string }) => Promise<{ success: boolean; user?: Usuario; error?: string }>
        logout: () => Promise<void>
        getUsers: () => Promise<{ success: boolean; data?: Usuario[] }>
        createUser: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        updateUser: (data: any) => Promise<{ success: boolean; error?: string }>
        changePassword: (data: any) => Promise<{ success: boolean; error?: string }>
      }
      patients: {
        getAll: (search?: string) => Promise<{ success: boolean; data?: any[] }>
        getById: (id: number) => Promise<{ success: boolean; data?: any }>
        create: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        update: (data: any) => Promise<{ success: boolean; error?: string }>
        deactivate: (id: number) => Promise<{ success: boolean; error?: string }>
        getInsurances: (patientId: number) => Promise<{ success: boolean; data?: any[] }>
        addInsurance: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        removeInsurance: (id: number) => Promise<{ success: boolean; error?: string }>
      }
      agenda: {
        getWeek: (startDate: string, endDate: string) => Promise<{ success: boolean; data?: any[] }>
        getDay: (date: string) => Promise<{ success: boolean; data?: any[] }>
        create: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        update: (data: any) => Promise<{ success: boolean; error?: string }>
        cancel: (data: any) => Promise<{ success: boolean; error?: string }>
        updateStatus: (data: any) => Promise<{ success: boolean; error?: string }>
        blockTime: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        getTodaySummary: () => Promise<{ success: boolean; data?: any }>
      }
      hco: {
        getByPatient: (patientId: number) => Promise<{ success: boolean; data?: any }>
        createOrGet: (patientId: number) => Promise<{ success: boolean; data?: any }>
        updateAntecedentes: (data: any) => Promise<{ success: boolean; error?: string }>
        getConsultas: (hcoId: number) => Promise<{ success: boolean; data?: any[] }>
        createConsulta: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        updateConsulta: (data: any) => Promise<{ success: boolean; error?: string }>
        getOdontogram: (hcoId: number) => Promise<{ success: boolean; data?: any[] }>
        updateToothState: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        getToothHistory: (odontogramId: number, fdiNumber: number) => Promise<{ success: boolean; data?: any[] }>
        getPlans: (patientId: number) => Promise<{ success: boolean; data?: any[] }>
        createPlan: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        updatePlan: (data: any) => Promise<{ success: boolean; error?: string }>
        createPlanItem: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        updatePlanItem: (data: any) => Promise<{ success: boolean; error?: string }>
        addSession: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        getImages: (hcoId: number) => Promise<{ success: boolean; data?: any[] }>
        addImage: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        deleteImage: (id: number) => Promise<{ success: boolean; error?: string }>
        openImageDialog: () => Promise<{ success: boolean; filePath?: string; canceled?: boolean }>
      }
      budgets: {
        getByPatient: (patientId: number) => Promise<{ success: boolean; data?: any[] }>
        create: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        update: (data: any) => Promise<{ success: boolean; error?: string }>
        generatePdf: (budgetId: number) => Promise<{ success: boolean; data?: any; error?: string }>
        addPayment: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        getPayments: (budgetId: number) => Promise<{ success: boolean; data?: any[] }>
        getCashReport: (params: any) => Promise<{ success: boolean; data?: any }>
        getAranceles: () => Promise<{ success: boolean; data?: any[] }>
        updateArancel: (data: any) => Promise<{ success: boolean; error?: string }>
      }
      insurance: {
        getAll: () => Promise<{ success: boolean; data?: any[] }>
        create: (data: any) => Promise<{ success: boolean; id?: number; error?: string }>
        update: (data: any) => Promise<{ success: boolean; error?: string }>
        delete: (id: number) => Promise<{ success: boolean; error?: string }>
      }
      backup: {
        createBackup: () => Promise<{ success: boolean; path?: string; error?: string }>
        restoreBackup: () => Promise<{ success: boolean; error?: string }>
        getBackupList: () => Promise<{ success: boolean; data?: any[] }>
        getLastBackupDate: () => Promise<{ success: boolean; date?: string | null }>
      }
      shell: {
        openPath: (filePath: string) => Promise<{ success: boolean }>
      }
    }
  }
}
