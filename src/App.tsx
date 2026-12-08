import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { BootScreen } from './components/BootScreen.tsx'
import { Layout } from './components/Layout.tsx'
import { useAuth } from './context/auth.ts'
import { AuthProvider } from './context/AuthContext.tsx'
import { GameProvider } from './context/GameContext.tsx'
import { firebaseConfigError } from './lib/firebase.ts'
import { DiaPage } from './pages/DiaPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { MissoesPage } from './pages/MissoesPage.tsx'
import { ObjetivosPage } from './pages/ObjetivosPage.tsx'
import { RegistroPage } from './pages/RegistroPage.tsx'
import { SetupScreen } from './pages/SetupScreen.tsx'
import { StatusPage } from './pages/StatusPage.tsx'
import { TreinoPage } from './pages/TreinoPage.tsx'

const CronicasPage = lazy(() =>
  import('./pages/CronicasPage.tsx').then((module) => ({ default: module.CronicasPage })),
)

function RequireAuth() {
  const { session, loading } = useAuth()
  if (loading) return <BootScreen label="Abrindo a janela de status…" />
  if (!session) return <Navigate to="/entrar" replace />
  return (
    <GameProvider>
      <Outlet />
    </GameProvider>
  )
}

function LoginRoute() {
  const { session, loading } = useAuth()
  if (loading) return <BootScreen label="Abrindo a janela de status…" />
  if (session) return <Navigate to="/" replace />
  return <LoginPage />
}

export default function App() {
  if (firebaseConfigError) return <SetupScreen />

  return (
    <AuthProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Routes>
          <Route path="/entrar" element={<LoginRoute />} />
          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route index element={<StatusPage />} />
              <Route path="dia" element={<DiaPage />}>
                <Route index element={<MissoesPage />} />
                <Route path="registro" element={<RegistroPage />} />
              </Route>
              <Route path="missoes" element={<Navigate to="/dia" replace />} />
              <Route path="treino" element={<TreinoPage />} />
              <Route path="registro" element={<Navigate to="/dia/registro" replace />} />
              <Route
                path="cronicas"
                element={
                  <Suspense fallback={<BootScreen label="Abrindo crônicas…" />}>
                    <CronicasPage />
                  </Suspense>
                }
              />
              <Route path="objetivos" element={<ObjetivosPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
