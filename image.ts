import { supabase } from './supabase'

/** Reduz a foto (máx. 512 px) antes de enviar: fotos de celular são grandes demais. */
export async function compressImage(file: File, max = 512): Promise<Blob> {
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  canvas.getContext('2d')!.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Falha ao processar a imagem.'))), 'image/jpeg', 0.85)
  )
}

/** Envia para o Supabase Storage em <userId>/<arquivo>.jpg e devolve a URL pública. */
export async function uploadImage(bucket: 'logos' | 'avatars', userId: string, file: File): Promise<string> {
  const blob = await compressImage(file)
  const path = `${userId}/${Date.now()}.jpg`
  const { error } = await supabase.storage.from(bucket).upload(path, blob, { contentType: 'image/jpeg', upsert: true })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}
