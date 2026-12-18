import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import type { Delivery } from '../../lib/types'
import { brl, copyText, dateTime, errMsg, mapsPoint, waLink } from '../../lib/format'
import StatusBadge from '../../components/StatusBadge'

type Filter = 'ativas' | 'pagar' | 'todas'

export default function CompanyOrders({ items, reload }: { items: Delivery[]; reload: () => Promise<void> }) {
  const [filter, setFilter] = useState<Filter>('ativas')
  const [copied, setCopied] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const list = items.filter((d) => {
    if (filter === 'ativas') return d.status === 'pendente' || d.status === 'aceita' || d.status === 'em_rota'
    if (filter === 'pagar') return d.status === 'entregue' && d.payment_status === 'pendente'
    return true
  })

  async function update(id: string, patch: Record<string, unknown>) {
    setError(null)
    const { error: e } = await supabase.from('deliveries').update(patch).eq('id', id)
    if (e) setError(errMsg(e))
    await reload()
  }

  async function pay(d: Delivery) {
    if (confirm(`Marcar a corrida de ${brl(d.value)} como paga?`)) await update(d.id, { payment_status: 'paga' })
  }

  async function cancel(d: Delivery) {
    if (confirm('Cancelar esta corrida?')) await update(d.id, { status: 'cancelada' })
  }

  async function editValue(d: Delivery) {
    const txt = prompt('Novo valor da corrida (R$):', String(d.value))
    if (txt == null) return
    const v = parseFloat(txt.replace(',', '.'))
    if (!Number.isFinite(v) || v < 0) return alert('Valor inválido.')
    await update(d.id, { value: v })
  }

  async function copyPix(d: Delivery) {
    const key = d.courier?.pix_key
    if (!key) return
    if (await copyText(key)) {
      setCopied(d.id)
      setTimeout(() => setCopied(null), 2500)
    }
  }

  const FILTERS: [Filter, string][] = [['ativas', 'Em andamento'], ['pagar', 'A pagar'], ['todas', 'Todas']]

  return (
    <div className="space-y-3">
      <div className="flex gap-2 overflow-x-auto">
        {FILTERS.map(([f, label]) => (
          <button key={f} onClick={() => setFilter(f)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${filter === f ? 'bg-ink text-white' : 'bg-white ring-1 ring-black/10'}`}>
            {label}
          </button>
        ))}
      </div>

      {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {list.length === 0 && <p className="card text-center text-sm text-neutral-500">Nenhuma corrida aqui. Use a aba Solicitar para pedir um motoboy.</p>}

      {list.map((d) => {
        const c = d.courier
        return (
          <article key={d.id} className="card space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-bold">{d.dest_address}</p>
                {d.dest_reference && <p className="text-sm text-neutral-500">Ref.: {d.dest_reference}</p>}
                <p className="text-xs text-neutral-400">{dateTime(d.created_at)} · {Number(d.distance_km).toFixed(1)} km</p>
              </div>
              <div className="text-right">
                <p className="text-lg font-black">{brl(d.value)}</p>
                <StatusBadge status={d.status} />
              </div>
            </div>

            {c?.profile && (
              <div className="flex items-center gap-3 rounded-xl bg-neutral-50 p-3">
                {c.profile.avatar_url ? <img src={c.profile.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-neutral-200">🏍️</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{c.profile.full_name}</p>
                  <p className="text-xs text-neutral-500">{d.status === 'em_rota' && d.courier_lat != null && d.courier_lng != null ? 'Compartilhando localização' : 'Motoboy da corrida'}</p>
                </div>
                <a className="btn-green !px-3 !py-2" href={waLink(c.profile.whatsapp, 'Olá! Sobre a entrega pelo Motoboys 24H.')} target="_blank" rel="noreferrer">WhatsApp</a>
                {d.courier_lat != null && d.courier_lng != null && d.status !== 'entregue' && (
                  <a className="btn-ghost !px-3 !py-2" href={mapsPoint(d.courier_lat, d.courier_lng)} target="_blank" rel="noreferrer">Mapa</a>
                )}
              </div>
            )}

            {c && (
              <div className="rounded-xl border border-dashed border-neutral-300 p-3">
                <p className="text-xs font-semibold text-neutral-500">Chave PIX do motoboy</p>
                {c.pix_key ? (
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <code className="min-w-0 flex-1 break-all rounded bg-neutral-100 px-2 py-1 text-sm">{c.pix_key}</code>
                    <button className="btn-primary !py-2" onClick={() => void copyPix(d)}>{copied === d.id ? 'Copiada ✓' : 'Copiar Chave PIX'}</button>
                  </div>
                ) : (
                  <p className="mt-1 text-sm text-amber-700">O motoboy ainda não cadastrou a chave PIX.</p>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {d.status === 'pendente' && (
                <>
                  <button className="btn-ghost" onClick={() => void editValue(d)}>Alterar valor</button>
                  <button className="btn-red" onClick={() => void cancel(d)}>Cancelar</button>
                </>
              )}
              {d.status === 'entregue' && d.payment_status === 'pendente' && <button className="btn-green" onClick={() => void pay(d)}>Marcar como paga</button>}
              {d.status === 'entregue' && d.payment_status === 'paga' && <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-sm font-bold text-emerald-800">Paga em {dateTime(d.paid_at)}</span>}
            </div>
          </article>
        )
      })}
    </div>
  )
}
