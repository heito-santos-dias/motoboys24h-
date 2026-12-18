import { useState } from 'react'
import type { Delivery } from '../../lib/types'
import { brl, dateOnly, startOfDay, startOfMonth, startOfWeek } from '../../lib/format'

type Period = 'hoje' | 'semana' | 'mes' | 'tudo'

export default function CourierFinance({ items }: { items: Delivery[] }) {
  const [period, setPeriod] = useState<Period>('hoje')

  const done = items.filter((d) => d.status === 'entregue')
  const when = (d: Delivery) => new Date(d.delivered_at ?? d.created_at).getTime()
  const sum = (a: Delivery[]) => a.reduce((s, d) => s + Number(d.value), 0)

  const day0 = startOfDay().getTime()
  const week0 = startOfWeek().getTime()
  const month0 = startOfMonth().getTime()
  const from: Record<Period, number> = { hoje: day0, semana: week0, mes: month0, tudo: 0 }

  const today = done.filter((d) => when(d) >= day0)
  const week = done.filter((d) => when(d) >= week0)
  const toReceive = done.filter((d) => d.payment_status === 'pendente')
  const received = done.filter((d) => d.payment_status === 'paga')
  const report = done.filter((d) => when(d) >= from[period])

  const CARDS: [string, string, string][] = [
    ['Hoje', brl(sum(today)), `${today.length} corridas`],
    ['Esta semana', brl(sum(week)), `${week.length} corridas`],
    ['A receber', brl(sum(toReceive)), `${toReceive.length} corridas`],
    ['Já pago', brl(sum(received)), `${received.length} corridas`]
  ]
  const PERIODS: [Period, string][] = [['hoje', 'Hoje'], ['semana', 'Semana'], ['mes', 'Mês'], ['tudo', 'Tudo']]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {CARDS.map(([title, value, sub], i) => (
          <div key={title} className={`card ${i === 2 ? 'bg-amber-50 ring-brand/50' : ''}`}>
            <p className="text-xs font-semibold text-neutral-500">{title}</p>
            <p className="mt-1 text-xl font-black">{value}</p>
            <p className="text-xs text-neutral-400">{sub}</p>
          </div>
        ))}
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-black">Relatório de corridas</h2>
          <div className="flex gap-1 rounded-xl bg-neutral-100 p-1">
            {PERIODS.map(([p, l]) => (
              <button key={p} onClick={() => setPeriod(p)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${period === p ? 'bg-white shadow' : 'text-neutral-500'}`}>{l}</button>
            ))}
          </div>
        </div>

        {report.length === 0 ? (
          <p className="py-6 text-center text-sm text-neutral-500">Nenhuma corrida entregue neste período.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-neutral-500">
                <tr><th className="py-2">Data</th><th>Empresa</th><th className="text-right">Km</th><th className="text-right">Valor</th><th className="text-right">Pagamento</th></tr>
              </thead>
              <tbody>
                {report.map((d) => (
                  <tr key={d.id} className="border-t border-neutral-100">
                    <td className="py-2">{dateOnly(d.delivered_at ?? d.created_at)}</td>
                    <td className="max-w-[9rem] truncate">{d.company?.name ?? '-'}</td>
                    <td className="text-right">{Number(d.distance_km).toFixed(1)}</td>
                    <td className="text-right font-bold">{brl(d.value)}</td>
                    <td className="text-right">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${d.payment_status === 'paga' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                        {d.payment_status === 'paga' ? 'Paga' : 'A receber'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-neutral-200 font-black">
                  <td className="py-2" colSpan={3}>Total do período</td>
                  <td className="text-right">{brl(sum(report))}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
