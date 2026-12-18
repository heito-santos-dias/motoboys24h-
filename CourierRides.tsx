import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import type { Delivery } from '../../lib/types'
import { brl, errMsg, mapsDir, waLink } from '../../lib/format'
import { playAlert, unlockAudio } from '../../lib/sound'
import StatusBadge from '../../components/StatusBadge'

export default function CourierRides({ items, reload }: { items: Delivery[]; reload: () => Promise<void> }) {
  const [online, setOnline] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [banner, setBanner] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const known = useRef<Set<string> | null>(null)

  const pending = useMemo(() => items.filter((d) => d.status === 'pendente'), [items])
  const active = useMemo(() => items.filter((d) => d.status === 'aceita' || d.status === 'em_rota'), [items])
  const activeKey = active.map((d) => d.id).join(',')

  // Alerta sonoro quando surge uma corrida nova na fila
  useEffect(() => {
    const ids = new Set(pending.map((d) => d.id))
    if (known.current && online) {
      const fresh = pending.filter((d) => !known.current!.has(d.id))
      if (fresh.length) {
        playAlert()
        const f = fresh[0]
        setBanner(`Nova corrida: ${brl(f.value)} · ${Number(f.distance_km).toFixed(1)} km · ${f.company?.name ?? ''}`)
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted') {
          new Notification('🏍️ Nova corrida!', { body: `${brl(f.value)} · ${Number(f.distance_km).toFixed(1)} km` })
        }
      }
    }
    known.current = ids
  }, [pending, online])

  // Compartilhar localização com as empresas das corridas em andamento
  useEffect(() => {
    if (!sharing || !activeKey) return
    const ids = activeKey.split(',')
    let last = 0
    const watch = navigator.geolocation.watchPosition(
      (pos) => {
        const now = Date.now()
        if (now - last < 15000) return
        last = now
        void supabase.from('deliveries').update({ courier_lat: pos.coords.latitude, courier_lng: pos.coords.longitude }).in('id', ids)
      },
      () => {
        setSharing(false)
        setError('Não foi possível obter sua localização. Permita o GPS no navegador.')
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    )
    return () => navigator.geolocation.clearWatch(watch)
  }, [sharing, activeKey])

  function goOnline() {
    if (online) {
      setOnline(false)
      return
    }
    unlockAudio()
    playAlert() // toque de teste: confirma que o som está liberado
    setOnline(true)
    if ('Notification' in window && Notification.permission === 'default') void Notification.requestPermission()
  }

  async function accept(d: Delivery) {
    setBusyId(d.id)
    setError(null)
    const { error: e } = await supabase.rpc('accept_delivery', { p_id: d.id })
    if (e) setError(errMsg(e))
    setBusyId(null)
    await reload()
  }

  async function setStatus(d: Delivery, status: 'em_rota' | 'entregue') {
    setBusyId(d.id)
    setError(null)
    const { error: e } = await supabase.from('deliveries').update({ status }).eq('id', d.id)
    if (e) setError(errMsg(e))
    setBusyId(null)
    await reload()
  }

  return (
    <div className="space-y-4">
      <div className={`card flex flex-wrap items-center gap-3 ${online ? 'ring-2 ring-emerald-500' : ''}`}>
        <div className="min-w-0 flex-1">
          <p className="font-black">{online ? '🟢 Você está online' : '⚪ Você está offline'}</p>
          <p className="text-sm text-neutral-500">{online ? 'Vamos tocar um alerta a cada corrida nova.' : 'Ative o som para receber alertas de novas corridas.'}</p>
        </div>
        <button className={online ? 'btn-ghost' : 'btn-primary'} onClick={goOnline}>
          {online ? 'Ficar offline' : '🔔 Ativar som / Ficar online'}
        </button>
      </div>

      {banner && (
        <button onClick={() => setBanner(null)} className="w-full rounded-2xl bg-brand p-4 text-left font-black text-ink shadow-lg">
          🔔 {banner}
          <span className="block text-xs font-semibold opacity-70">Toque para fechar</span>
        </button>
      )}
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      {active.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-black">Minhas corridas em andamento</h2>
            <button className={sharing ? 'btn-green !py-2' : 'btn-ghost !py-2'} onClick={() => setSharing((s) => !s)}>
              {sharing ? '📡 Compartilhando' : '📡 Compartilhar localização'}
            </button>
          </div>
          {active.map((d) => (
            <article key={d.id} className="card space-y-3 ring-2 ring-brand">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm text-neutral-500">{d.company?.name}</p>
                  <p className="text-2xl font-black">{brl(d.value)}</p>
                </div>
                <StatusBadge status={d.status} />
              </div>
              <div className="rounded-xl bg-neutral-50 p-3 text-sm">
                <p><b>Retirada:</b> {d.company?.address || 'ver com a empresa'}{d.company?.reference ? ` (${d.company.reference})` : ''}</p>
                <p className="mt-1"><b>Entrega:</b> {d.dest_address}{d.dest_reference ? ` (${d.dest_reference})` : ''}</p>
                {d.notes && <p className="mt-1 text-amber-800"><b>Obs.:</b> {d.notes}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {d.company?.whatsapp && <a className="btn-green" href={waLink(d.company.whatsapp, 'Olá! Sobre a corrida no Motoboys 24H.')} target="_blank" rel="noreferrer">WhatsApp da empresa</a>}
                {d.company?.lat != null && d.company?.lng != null && d.status === 'aceita' && <a className="btn-ghost" href={mapsDir(d.company.lat, d.company.lng)} target="_blank" rel="noreferrer">Ir até a loja</a>}
                {d.dest_lat != null && d.dest_lng != null && <a className="btn-ghost" href={mapsDir(d.dest_lat, d.dest_lng)} target="_blank" rel="noreferrer">Navegar até o cliente</a>}
              </div>
              {d.status === 'aceita' ? (
                <button className="btn-dark w-full py-3" disabled={busyId === d.id} onClick={() => void setStatus(d, 'em_rota')}>Peguei o pedido: iniciar rota</button>
              ) : (
                <button className="btn-primary w-full py-3" disabled={busyId === d.id} onClick={() => void setStatus(d, 'entregue')}>✔ Marcar como entregue</button>
              )}
            </article>
          ))}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="font-black">Corridas disponíveis ({pending.length})</h2>
        {pending.length === 0 && <p className="card text-center text-sm text-neutral-500">Nenhuma corrida no momento. Fique online: avisamos com som quando chegar uma.</p>}
        {pending.map((d) => (
          <article key={d.id} className="card space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {d.company?.logo_url ? <img src={d.company.logo_url} alt="" className="h-11 w-11 rounded-xl object-cover" /> : <span className="grid h-11 w-11 place-items-center rounded-xl bg-neutral-200">🏪</span>}
                <div className="min-w-0">
                  <p className="truncate font-bold">{d.company?.name}</p>
                  <p className="text-sm text-neutral-500">{Number(d.distance_km).toFixed(1)} km</p>
                </div>
              </div>
              <p className="text-2xl font-black">{brl(d.value)}</p>
            </div>
            <div className="rounded-xl bg-neutral-50 p-3 text-sm">
              <p><b>Retirada:</b> {d.company?.address || '-'}{d.company?.reference ? ` (${d.company.reference})` : ''}</p>
              <p className="mt-1"><b>Entrega:</b> {d.dest_address}{d.dest_reference ? ` (${d.dest_reference})` : ''}</p>
            </div>
            <button className="btn-primary w-full py-3" disabled={busyId === d.id} onClick={() => void accept(d)}>
              {busyId === d.id ? 'Aceitando…' : 'Aceitar corrida'}
            </button>
          </article>
        ))}
      </section>
    </div>
  )
}
