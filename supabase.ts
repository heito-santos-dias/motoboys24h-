import { createClient } from '@supabase/supabase-js'

const clean = (v: unknown) => String(v ?? '').trim().replace(/^["']+|["']+$/g, '')

function toOrigin(u: string): string {
  try {
    const parsed = new URL(u)
    return parsed.protocol === 'https:' ? parsed.origin : ''
  } catch {
    return ''
  }
}

const url = toOrigin(clean(import.meta.env.VITE_SUPABASE_URL))
const key = clean(import.meta.env.VITE_SUPABASE_ANON_KEY)

export const configured = Boolean(url) && key.length > 20

export const supabase = createClient(
  configured ? url : 'https://placeholder.supabase.co',
  configured ? key : 'placeholder-key'
)
