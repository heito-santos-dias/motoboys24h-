import { useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'
import { geocode, getPosition } from '../../lib/geo'
import { errMsg } from '../../lib/format'
import type { Company } from '../../lib/types'
import ImagePicker from '../../components/ImagePicker'

export default function CompanyProfile({ company, onSaved }: { company: Company; onSaved: () => void }) {
  const [name, setName] = useState(company.name)
  const [whatsapp, setWhatsapp] = useState(company.whatsapp)
  const [address, setAddress] = useState(company.address)
  const [reference, setReference] = useState(company.reference)
  const [lat, setLat] = useState(company.lat != null ? String(company.lat) : '')
  const [lng, setLng] = useState(company.lng != null ? String(company.lng) : '')
  const [baseFee, setBaseFee] = useState(String(company.base_fee))
  const [perKm, setPerKm] = useState(String(company.per_km))
  const [logo, setLogo] = useState(company.logo_url)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  async function captureGps() {
    setMsg(null)
    try {
      const p = await getPosition()
      setLat(p.lat.toFixed(6))
      setLng(p.lng.toFixed(6))
      setMsg({ ok: true, text: 'Coordenadas capturadas. Fique na loja ao fazer isso. Toque em Salvar.' })
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) })
    }
  }

  async function fromAddress() {
    setMsg(null)
    if (!address.trim()) return setMsg({ ok: false, text: 'Preencha o endereço primeiro.' })
    try {
      const g = await geocode(address)
      if (!g) return setMsg({ ok: false, text: 'Endereço não encontrado. Inclua cidade e estado.' })
      setLat(g.lat.toFixed(6))
      setLng(g.lng.toFixed(6))
      setMsg({ ok: true, text: 'Coordenadas encontradas pelo endereço. Toque em Salvar.' })
    } catch (e) {
      setMsg({ ok: false, text: errMsg(e) })
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    const la = lat.trim() === '' ? null : parseFloat(lat.replace(',', '.'))
    const ln = lng.trim() === '' ? null : parseFloat(lng.replace(',', '.'))
    const b = parseFloat(baseFee.replace(',', '.'))
    const k = parseFloat(perKm.replace(',', '.'))
    if (!Number.isFinite(b) || !Number.isFinite(k) || b < 0 || k < 0) {
      setBusy(false)
      return setMsg({ ok: false, text: 'Taxa base e valor por km precisam ser números.' })
    }
    const r1 = await supabase.from('companies').update({
      name: name.trim(), whatsapp: whatsapp.trim(), address: address.trim(), reference: reference.trim(),
      lat: la, lng: ln, base_fee: b, per_km: k, logo_url: logo
    }).eq('id', company.id)
    const r2 = await supabase.from('profiles').update({ full_name: name.trim(), whatsapp: whatsapp.trim() }).eq('id', company.id)
    setBusy(false)
    const error = r1.error || r2.error
    if (error) setMsg({ ok: false, text: errMsg(error) })
    else {
      setMsg({ ok: true, text: 'Perfil salvo!' })
      onSaved()
    }
  }

  return (
    <form onSubmit={save} className="card space-y-3">
      <h2 className="text-lg font-black">Perfil da empresa</h2>
      <ImagePicker bucket="logos" userId={company.id} url={logo} label="Enviar logo" onUploaded={setLogo} />
      <div>
        <label className="label">Nome da empresa</label>
        <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="label">Telefone / WhatsApp</label>
        <input className="input" required inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
      </div>
      <div>
        <label className="label">Endereço completo</label>
        <input className="input" placeholder="Rua, número, bairro, cidade e estado" value={address} onChange={(e) => setAddress(e.target.value)} />
      </div>
      <div>
        <label className="label">Ponto de referência</label>
        <input className="input" value={reference} onChange={(e) => setReference(e.target.value)} />
      </div>

      <div className="space-y-2 rounded-xl bg-neutral-50 p-3">
        <p className="text-sm font-bold">Localização da loja (para calcular o frete)</p>
        <div className="grid grid-cols-2 gap-2">
          <div><label className="label">Latitude</label><input className="input" inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} /></div>
          <div><label className="label">Longitude</label><input className="input" inputMode="decimal" value={lng} onChange={(e) => setLng(e.target.value)} /></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-dark" onClick={() => void captureGps()}>📍 Capturar pelo GPS</button>
          <button type="button" className="btn-ghost" onClick={() => void fromAddress()}>Buscar pelo endereço</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div><label className="label">Taxa base (R$)</label><input className="input" inputMode="decimal" value={baseFee} onChange={(e) => setBaseFee(e.target.value)} /></div>
        <div><label className="label">Valor por km (R$)</label><input className="input" inputMode="decimal" value={perKm} onChange={(e) => setPerKm(e.target.value)} /></div>
      </div>

      {msg && <p className={`rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}
      <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Salvando…' : 'Salvar perfil'}</button>
    </form>
  )
}
