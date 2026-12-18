import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from '../../lib/supabase'
import { errMsg } from '../../lib/format'
import type { Profile } from '../../lib/types'
import ImagePicker from '../../components/ImagePicker'

export default function CourierProfile({ profile, onSaved }: { profile: Profile; onSaved: () => void }) {
  const [name, setName] = useState(profile.full_name)
  const [whatsapp, setWhatsapp] = useState(profile.whatsapp)
  const [pix, setPix] = useState('')
  const [avatar, setAvatar] = useState(profile.avatar_url)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    void supabase.from('couriers').select('pix_key').eq('id', profile.id).maybeSingle().then(({ data }) => {
      if (data) setPix((data as { pix_key: string }).pix_key)
    })
  }, [profile.id])

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    const r1 = await supabase.from('profiles').update({ full_name: name.trim(), whatsapp: whatsapp.trim(), avatar_url: avatar }).eq('id', profile.id)
    const r2 = await supabase.from('couriers').update({ pix_key: pix.trim() }).eq('id', profile.id)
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
      <h2 className="text-lg font-black">Meu perfil</h2>
      <ImagePicker bucket="avatars" userId={profile.id} url={avatar} label="Enviar foto" onUploaded={setAvatar} />
      <div>
        <label className="label">Nome completo</label>
        <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div>
        <label className="label">WhatsApp (com DDD)</label>
        <input className="input" required inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
      </div>
      <div>
        <label className="label">Chave PIX (as empresas vão copiar para te pagar)</label>
        <input className="input" placeholder="CPF, e-mail, telefone ou chave aleatória" value={pix} onChange={(e) => setPix(e.target.value)} />
      </div>
      {msg && <p className={`rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}
      <button className="btn-primary w-full py-3" disabled={busy}>{busy ? 'Salvando…' : 'Salvar perfil'}</button>
    </form>
  )
}
