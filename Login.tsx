import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import type { Role } from '../lib/types'

function translate(msg: string): string {
  if (msg.includes('Invalid login credentials')) return 'E-mail ou senha incorretos.'
  if (msg.includes('already registered')) return 'Este e-mail já está cadastrado. Entre com a sua senha.'
  if (msg.includes('at least 6')) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (msg.includes('Email not confirmed')) return 'Confirme seu e-mail pelo link que enviamos antes de entrar.'
  return msg
}

export default function Login() {
  const [mode, setMode] = useState<'login' | 'cadastro'>('login')
  const [role, setRole] = useState<Role>('motoboy')
  const [name, setName] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMsg({ ok: false, text: translate(error.message) })
    } else {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { role, full_name: name.trim(), whatsapp: whatsapp.trim() } }
      })
      if (error) setMsg({ ok: false, text: translate(error.message) })
      else if (!data.session) setMsg({ ok: true, text: 'Conta criada! Confirme seu e-mail pelo link enviado e depois entre.' })
    }
    setBusy(false)
  }

  return (
    <div className="grid min-h-screen place-items-center bg-ink p-4 pt-[calc(env(safe-area-inset-top)+1rem)]">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <img src="/logo.svg" alt="Motoboys 24H" className="mx-auto h-28 w-28 rounded-3xl" />
          <h1 className="mt-4 text-2xl font-black">Motoboys <span className="text-brand">24H</span></h1>
          <p className="text-sm text-neutral-400">Entregas a qualquer hora, em tempo real.</p>
        </div>

        <form onSubmit={submit} className="card space-y-3">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-neutral-100 p-1">
            {(['login', 'cadastro'] as const).map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => { setMode(m); setMsg(null) }}
                className={`rounded-lg py-2 text-sm font-bold ${mode === m ? 'bg-white shadow' : 'text-neutral-500'}`}
              >
                {m === 'login' ? 'Entrar' : 'Criar conta'}
              </button>
            ))}
          </div>

          {mode === 'cadastro' && (
            <>
              <div>
                <span className="label">Eu sou</span>
                <div className="grid grid-cols-2 gap-2">
                  {([['motoboy', '🏍️ Motoboy'], ['empresa', '🏪 Empresa']] as const).map(([r, l]) => (
                    <button
                      type="button"
                      key={r}
                      onClick={() => setRole(r)}
                      className={`rounded-xl border-2 py-3 text-sm font-bold ${role === r ? 'border-brand bg-brand/15' : 'border-neutral-200'}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">{role === 'empresa' ? 'Nome da empresa' : 'Nome completo'}</label>
                <input className="input" required value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <label className="label">WhatsApp (com DDD)</label>
                <input className="input" required inputMode="tel" placeholder="77999990000" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
              </div>
            </>
          )}

          <div>
            <label className="label">E-mail</label>
            <input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label">Senha</label>
            <input className="input" type="password" required minLength={6} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          {msg && <p className={`rounded-xl p-3 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}

          <button className="btn-primary w-full py-3" disabled={busy}>
            {busy ? 'Aguarde…' : mode === 'login' ? 'Entrar' : 'Criar conta'}
          </button>
        </form>
      </div>
    </div>
  )
}
