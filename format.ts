import type { DeliveryStatus } from './types'

export const brl = (n: number) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const dateTime = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-'

export const dateOnly = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '-'

export const digits = (s: string) => s.replace(/\D/g, '')

export function waLink(phone: string, msg?: string) {
  let d = digits(phone)
  if (d.length <= 11) d = '55' + d
  return `https://wa.me/${d}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`
}

export const mapsDir = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
export const mapsPoint = (lat: number, lng: number) => `https://www.google.com/maps?q=${lat},${lng}`

export const STATUS_LABEL: Record<DeliveryStatus, string> = {
  pendente: 'Pendente',
  aceita: 'Aceita',
  em_rota: 'Em rota',
  entregue: 'Entregue',
  cancelada: 'Cancelada'
}

export function startOfDay(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function startOfWeek(d = new Date()) {
  const s = startOfDay(d)
  const diff = (s.getDay() + 6) % 7 // segunda-feira = início da semana
  s.setDate(s.getDate() - diff)
  return s
}

export function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1)
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

export function errMsg(e: unknown): string {
  if (e instanceof Error) return e.message
  if (typeof e === 'object' && e && 'message' in e) return String((e as { message: unknown }).message)
  return 'Erro inesperado. Tente novamente.'
}
