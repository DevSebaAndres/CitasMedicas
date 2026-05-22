import { useEffect, useCallback } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAuthStore } from './store/authStore'
import Login from './pages/Login'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import AgendaPage from './pages/Agenda'
import PatientList from './pages/Patients/PatientList'
import PatientProfile from './pages/Patients/PatientProfile'
import HCOView from './pages/HCO/HCOView'
import BudgetList from './pages/Budgets/BudgetList'
import InsurancePage from './pages/Insurance'
import BackupPage from './pages/Backup'
import SettingsPage from './pages/Settings'
import LockScreen from './components/LockScreen'
import { ProtectedRoute } from './components/ProtectedRoute'

function App() {
  const { user } = useAuthStore()

  if (!user) return <Login />

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: '13px',
            borderRadius: '10px',
            boxShadow: '0 4px 20px rgba(0,0,0,0.12)',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="agenda" element={<AgendaPage />} />
          <Route path="pacientes" element={<PatientList />} />
          <Route path="pacientes/:id" element={<PatientProfile />} />
          
          {/* Rutas protegidas (Solo Odontólogo y Administrador) */}
          <Route element={<ProtectedRoute allowedRoles={['administrador', 'odontologo']} />}>
            <Route path="pacientes/:id/hco" element={<HCOView />} />
          </Route>

          <Route path="presupuestos" element={<BudgetList />} />
          <Route path="obras-sociales" element={<InsurancePage />} />
          <Route path="respaldo" element={<BackupPage />} />
          
          {/* Rutas protegidas (Solo Administrador) */}
          <Route element={<ProtectedRoute allowedRoles={['administrador']} />}>
            <Route path="configuracion" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
