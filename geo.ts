export interface LatLng {
  lat: number
  lng: number
}

/** Distância em linha reta (km) entre dois pontos: fórmula de Haversine. */
export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371
  const rad = (x: number) => (x * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Distância por ruas (OSRM gratuito). Se falhar, usa Haversine x 1,25 (aproxima as ruas). */
export async function routeKm(a: LatLng, b: LatLng): Promise<number> {
  try {
    const ctrl = new AbortController()
    const timer = setTimeout(() => ctrl.abort(), 6000)
    const url = `https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=false`
    const r = await fetch(url, { signal: ctrl.signal })
    clearTimeout(timer)
    const j = (await r.json()) as { routes?: { distance: number }[] }
    const meters = j.routes?.[0]?.distance
    if (typeof meters === 'number') return Math.round(meters / 10) / 100
  } catch {
    // sem internet ou serviço fora do ar: cai no cálculo por Haversine
  }
  return Math.round(haversineKm(a, b) * 1.25 * 100) / 100
}

/** Converte um endereço em coordenadas (OpenStreetMap Nominatim, gratuito). */
export async function geocode(q: string): Promise<(LatLng & { label: string }) | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&accept-language=pt-BR&q=${encodeURIComponent(q)}`
  const r = await fetch(url)
  if (!r.ok) return null
  const j = (await r.json()) as { lat: string; lon: string; display_name: string }[]
  if (!j.length) return null
  return { lat: parseFloat(j[0].lat), lng: parseFloat(j[0].lon), label: j[0].display_name }
}

/** Posição atual pelo GPS do aparelho. */
export function getPosition(): Promise<LatLng> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Seu aparelho não suporta GPS.'))
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => reject(new Error('Não foi possível obter a localização. Permita o acesso ao GPS no navegador.')),
      { enableHighAccuracy: true, timeout: 15000 }
    )
  })
}

/** Valor sugerido: taxa base + valor por km, arredondado para múltiplos de R$ 0,50. */
export function suggestFee(km: number, base: number, perKm: number): number {
  return Math.round((base + km * perKm) * 2) / 2
}

/** Aceita "-14.2250, -42.7790" (vírgula, ponto e vírgula ou espaço entre os números). */
export function parseCoords(s: string): LatLng | null {
  const parts = s.trim().split(/\s*[,;]\s*|\s+/)
  if (parts.length !== 2) return null
  const lat = parseFloat(parts[0])
  const lng = parseFloat(parts[1])
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null
  return { lat, lng }
}
