import { useCallback, useEffect, useState } from 'react'
import Layout, { type Tab } from '../../components/Layout'
import { useAuth } from '../../context/AuthContext'
import { supabase } from '../../lib/supabase'
import { useDeliveries } from '../../lib/useDeliveries'
import type { Company, Profile } from '../../lib/types'
import NewDelivery from './NewDelivery'
import CompanyOrders from './CompanyOrders'
import CompanyProfile from './CompanyProfile'

const TABS: Tab[] = [
  { id: 'novo', label: 'Solicitar', icon: '🏍️' },
  { id: 'pedidos', label: 'Pedidos', icon: '📋' },
  { id: 'perfil', label: 'Perfil', icon: '🏪' }
]

export default function CompanyApp({ profile }: { profile: Profile }) {
  const { signOut, refreshProfile } = useAuth()
  const [tab, setTab] = useState('pedidos')
  const [company, setCompany] = useState<Company | null>(null)
  const { items, reload } = useDeliveries(profile.id)

  const loadCompany = useCallback(async () => {
    const { data } = await supabase.from('companies').select('*').eq('id', profile.id).maybeSingle()
    setCompany((data as Company | null) ?? null)
  }, [profile.id])

  useEffect(() => {
    void loadCompany()
  }, [loadCompany])

  const toPay = items.filter((d) => d.status === 'entregue' && d.payment_status === 'pendente').length

  return (
    <Layout
      tabs={TABS}
      active={tab}
      onChange={setTab}
      badges={{ pedidos: toPay }}
      name={company?.name || profile.full_name}
      roleLabel="Painel da empresa"
      onSignOut={() => void signOut()}
    >
      {!company ? (
        <p className="card text-sm text-neutral-500">Carregando dados da empresa…</p>
      ) : tab === 'novo' ? (
        <NewDelivery
          company={company}
          goProfile={() => setTab('perfil')}
          onCreated={() => {
            void reload()
            setTab('pedidos')
          }}
        />
      ) : tab === 'pedidos' ? (
        <CompanyOrders items={items} reload={reload} />
      ) : (
        <CompanyProfile
          company={company}
          onSaved={() => {
            void loadCompany()
            void refreshProfile()
          }}
        />
      )}
    </Layout>
  )
}
