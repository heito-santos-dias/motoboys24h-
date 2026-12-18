import { useState } from 'react'
import Layout, { type Tab } from '../../components/Layout'
import { useAuth } from '../../context/AuthContext'
import { useDeliveries } from '../../lib/useDeliveries'
import type { Profile } from '../../lib/types'
import CourierRides from './CourierRides'
import CourierFinance from './CourierFinance'
import CourierProfile from './CourierProfile'

const TABS: Tab[] = [
  { id: 'corridas', label: 'Corridas', icon: '🏍️' },
  { id: 'financeiro', label: 'Ganhos', icon: '💰' },
  { id: 'perfil', label: 'Perfil', icon: '👤' }
]

export default function CourierApp({ profile }: { profile: Profile }) {
  const { signOut, refreshProfile } = useAuth()
  const [tab, setTab] = useState('corridas')
  const { items, reload } = useDeliveries(profile.id)
  const pending = items.filter((d) => d.status === 'pendente').length

  return (
    <Layout
      tabs={TABS}
      active={tab}
      onChange={setTab}
      badges={{ corridas: pending }}
      name={profile.full_name}
      roleLabel="Área do motoboy"
      onSignOut={() => void signOut()}
    >
      {tab === 'corridas' && <CourierRides items={items} reload={reload} />}
      {tab === 'financeiro' && <CourierFinance items={items} />}
      {tab === 'perfil' && <CourierProfile profile={profile} onSaved={() => void refreshProfile()} />}
    </Layout>
  )
}
