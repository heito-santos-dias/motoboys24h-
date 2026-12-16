import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'
import type { Delivery } from './types'

const SELECT =
  '*, company:companies(name,logo_url,whatsapp,address,reference,lat,lng), courier:couriers(pix_key, profile:profiles(full_name,whatsapp,avatar_url))'

/** Carrega as corridas visíveis ao usuário (o RLS do banco filtra) e atualiza em tempo real. */
export function useDeliveries(userId: string) {
  const [items, setItems] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(async () => {
    const { data, error } = await supabase
      .from('deliveries')
      .select(SELECT)
      .order('created_at', { ascending: false })
      .limit(300)
    if (!error && data) setItems(data as unknown as Delivery[])
    setLoading(false)
  }, [])

  useEffect(() => {
    void reload()
    const channel = supabase
      .channel(`deliveries-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deliveries' }, () => {
        void reload()
      })
      .subscribe()
    // reserva: se o Realtime cair, atualiza a cada 30 s e ao voltar para o app
    const timer = setInterval(() => void reload(), 30000)
    const onVisible = () => {
      if (!document.hidden) void reload()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      void supabase.removeChannel(channel)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [reload, userId])

  return { items, loading, reload }
}
