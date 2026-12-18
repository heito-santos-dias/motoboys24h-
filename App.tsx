import type { ReactNode } from 'react'
import { configured } from './lib/supabase'
import { useAuth } from './context/AuthContext'
import Login from './pages/Login'
import CompanyApp from './pages/company/CompanyApp'
import CourierApp from './pages/courier/CourierApp'

function Screen({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-ink p-6 text-center text-white">
      <div className="max-w-sm space-y-3">
        <img src="/logo.svg" alt="" className="mx-auto h-20 w-20 rounded-2xl" />
        {children}
      </div>
    </div>
  )
}

export default function App() {
  const { session, profile, loading, profileMissing, signOut } = useAuth()

  if (!configured) {
    return (
      <Screen>
        <h1 className="text-lg font-black">Falta configurar o Supabase</h1>
        <p className="text-sm text-neutral-300">
          Crie o arquivo <b>.env</b> (ou as variáveis na Vercel) com <b>VITE_SUPABASE_URL</b> e <b>VITE_SUPABASE_ANON_KEY</b>.
        </p>
      </Screen>
    )
  }
  if (loading) return <Screen><p className="text-sm text-neutral-300">Carregando…</p></Screen>
  if (!session) return <Login />
  if (profileMissing || !profile) {
    return (
      <Screen>
        <h1 className="text-lg font-black">Perfil não encontrado</h1>
        <p className="text-sm text-neutral-300">Sua conta existe, mas o perfil não foi criado. Confira se o script SQL da Etapa 1 foi executado.</p>
        <button className="btn-primary" onClick={() => void signOut()}>Sair</button>
      </Screen>
    )
  }
  return profile.role === 'empresa' ? <CompanyApp profile={profile} /> : <CourierApp profile={profile} />
}
