import type { ReactNode } from 'react'

export interface Tab {
  id: string
  label: string
  icon: string
}

interface Props {
  tabs: Tab[]
  active: string
  onChange: (id: string) => void
  badges?: Record<string, number>
  name: string
  roleLabel: string
  onSignOut: () => void
  children: ReactNode
}

export default function Layout({ tabs, active, onChange, badges, name, roleLabel, onSignOut, children }: Props) {
  return (
    <div className="min-h-screen md:flex">
      {/* Menu lateral (computador) */}
      <aside className="hidden w-64 shrink-0 flex-col bg-ink p-5 text-white md:flex">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Motoboys 24H" className="h-12 w-12 rounded-xl" />
          <div>
            <p className="font-black leading-tight">Motoboys <span className="text-brand">24H</span></p>
            <p className="text-xs text-neutral-400">{roleLabel}</p>
          </div>
        </div>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${
                active === t.id ? 'bg-brand text-ink' : 'text-neutral-300 hover:bg-white/10'
              }`}
            >
              <span>{t.icon}</span>
              <span className="flex-1">{t.label}</span>
              {!!badges?.[t.id] && <span className="rounded-full bg-red-500 px-2 text-xs text-white">{badges[t.id]}</span>}
            </button>
          ))}
        </nav>
        <p className="truncate text-sm text-neutral-300">{name}</p>
        <button onClick={onSignOut} className="mt-2 rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20">
          Sair
        </button>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topo (celular) */}
        <header className="sticky top-0 z-20 flex items-center gap-3 bg-ink px-4 pb-3 pt-[calc(env(safe-area-inset-top)+0.75rem)] text-white md:hidden">
          <img src="/logo.svg" alt="" className="h-9 w-9 rounded-lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-black">Motoboys <span className="text-brand">24H</span></p>
            <p className="truncate text-xs text-neutral-400">{name}</p>
          </div>
          <button onClick={onSignOut} className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold">
            Sair
          </button>
        </header>

        <main className="mx-auto w-full max-w-4xl flex-1 space-y-4 p-4 pb-28 md:p-8 md:pb-8">{children}</main>

        {/* Menu inferior (celular) */}
        <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-black/10 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => onChange(t.id)}
              className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${
                active === t.id ? 'text-ink' : 'text-neutral-400'
              }`}
            >
              <span className={`rounded-full px-4 py-0.5 text-lg ${active === t.id ? 'bg-brand' : ''}`}>{t.icon}</span>
              {t.label}
              {!!badges?.[t.id] && (
                <span className="absolute right-[22%] top-1 rounded-full bg-red-500 px-1.5 text-[10px] text-white">{badges[t.id]}</span>
              )}
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
