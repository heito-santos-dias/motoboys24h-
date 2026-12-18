import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { geocode, getPosition, parseCoords, routeKm, suggestFee, type LatLng } from '../../lib/geo'
import { brl, errMsg } from '../../lib/format'
import type { Company } from '../../lib/types'

interface Props {
  company: Company
  onCreated: () => void
  goProfile: () => void
}

export default function NewDelivery({ company, onCreated, goProfile }: Props) {
  const [address, setAddress] = useState('')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')
  const [coords, setCoords] = useState('')
  const [dest, setDest] = useState<LatLng | null>(null)
  const [km, setKm] = useState<number | null>(null)
  const [suggested, setSuggested] = useState(0)
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  if (company.lat == null || company.lng == null) {
    return (
      <div className="card space-y-3">
        <h2 className="text-lg font-black">Cadastre a localização da loja</h2>
        <p className="text-sm text-neutral-600">
          Para calcular a distância e o valor da corrida, o app precisa das coordenadas da sua loja (latitude e longitude).
        </p>
        <button className="btn-primary" onClick={goProfile}>Ir para o perfil da empresa</button>
      </div>
    )
  }
  const origin: LatLng = { lat: company.lat, lng: company.lng }

  function resetCalc() {
    setDest(null)
    setKm(null)
  }

  async function useGps() {
    setErr(null)
    try {
      const p = await getPosition()
      setCoords(`${p.lat.toFixed(6)}, ${p.lng.toFixed(6)}`)
      resetCalc()
    } catch (e) {
      setErr(errMsg(e))
    }
  }

  async function calculate() {
    setErr(null)
    setBusy(true)
    try {
      let p = parseCoords(coords)
      if (!p) {
        if (!address.trim()) throw new Error('Informe o endereço de entrega ou as coordenadas.')
        const g = await geocode(address)
        if (!g) throw new Error('Endereço não encontrado. Inclua cidade e estado, ou informe as coordenadas.')
        p = { lat: g.lat, lng: g.lng }
      }
      const d = await routeKm(origin, p)
      const sug = suggestFee(d, company.base_fee, company.per_km)
      setDest(p)
      setKm(d)
      setSuggested(sug)
      setValue(sug.toFixed(2))
    } catch (e) {
      setErr(errMsg(e))
    } finally {
      setBusy(false)
    }
  }

  async function publish() {
    if (!dest || km == null) return
    const v = parseFloat(value.replace(',', '.'))
    if (!Number.isFinite(v) || v < 0) {
      setErr('Informe um valor válido para a corrida.')
      return
    }
    setBusy(true)
    setErr(null)
    const { error } = await supabase.from('deliveries').insert({
      company_id: company.id,
      dest_address: address.trim() || `${dest.lat.toFixed(5)}, ${dest.lng.toFixed(5)}`,
      dest_reference: reference.trim(),
      notes: notes.trim(),
      dest_lat: dest.lat,
      dest_lng: dest.lng,
      distance_km: km,
      suggested_value: suggested,
      value: v
    })
    setBusy(false)
    if (error) setErr(errMsg(error))
    else onCreated()
  }

  return (
    <div className="card space-y-3">
      <h2 className="text-lg font-black">Solicitar motoboy</h2>
      <div>
        <label className="label">Endereço de entrega</label>
        <input className="input" placeholder="Rua, número, bairro, cidade" value={address} onChange={(e) => { setAddress(e.target.value); resetCalc() }} />
      </div>
      <div>
        <label className="label">Ponto de referência</label>
        <input className="input" value={reference} onChange={(e) => setReference(e.target.value)} />
      </div>
      <div>
        <label className="label">Coordenadas do destino (opcional)</label>
        <div className="flex gap-2">
          <input className="input" placeholder="-14.2250, -42.7790" value={coords} onChange={(e) => { setCoords(e.target.value); resetCalc() }} />
          <button type="button" className="btn-ghost shrink-0" onClick={() => void useGps()}>📍 GPS</button>
        </div>
      </div>
      <div>
        <label className="label">Observações para o motoboy</label>
        <input className="input" placeholder="Ex.: pedido pago, levar troco" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      <button className="btn-dark w-full" disabled={busy} onClick={() => void calculate()}>
        {busy && km == null ? 'Calculando…' : 'Calcular distância e valor'}
      </button>

      {km != null && (
        <div className="space-y-3 rounded-xl bg-amber-50 p-3 ring-1 ring-brand/40">
          <p className="text-sm">
            Distância: <b>{km.toFixed(2)} km</b>. Valor sugerido: <b>{brl(suggested)}</b>{' '}
            <span className="text-neutral-500">(base {brl(company.base_fee)} + {brl(company.per_km)} por km)</span>
          </p>
          <div>
            <label className="label">Valor final da corrida (R$)</label>
            <input className="input text-lg font-black" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} />
          </div>
          <button className="btn-primary w-full py-3" disabled={busy} onClick={() => void publish()}>
            {busy ? 'Publicando…' : 'Publicar corrida'}
          </button>
        </div>
      )}

      {err && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{err}</p>}
    </div>
  )
}
