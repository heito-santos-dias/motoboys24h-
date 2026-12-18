import { useState, type ChangeEvent } from 'react'
import { uploadImage } from '../lib/image'
import { errMsg } from '../lib/format'

interface Props {
  bucket: 'logos' | 'avatars'
  userId: string
  url: string | null
  label: string
  onUploaded: (url: string) => void
}

export default function ImagePicker({ bucket, userId, url, label, onUploaded }: Props) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setBusy(true)
    setErr('')
    try {
      onUploaded(await uploadImage(bucket, userId, file))
    } catch (x) {
      setErr(errMsg(x))
    } finally {
      setBusy(false)
      e.target.value = ''
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-neutral-200 ring-1 ring-black/10">
        {url ? (
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-3xl">{bucket === 'logos' ? '🏪' : '🏍️'}</div>
        )}
      </div>
      <div>
        <label className="btn-ghost cursor-pointer">
          {busy ? 'Enviando…' : label}
          <input type="file" accept="image/*" className="hidden" onChange={onFile} disabled={busy} />
        </label>
        {err && <p className="mt-1 text-xs text-red-600">{err}</p>}
      </div>
    </div>
  )
}
