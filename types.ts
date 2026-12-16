export type Role = 'empresa' | 'motoboy'
export type DeliveryStatus = 'pendente' | 'aceita' | 'em_rota' | 'entregue' | 'cancelada'

export interface Profile {
  id: string
  role: Role
  full_name: string
  whatsapp: string
  avatar_url: string | null
}

export interface Company {
  id: string
  name: string
  logo_url: string | null
  whatsapp: string
  address: string
  reference: string
  lat: number | null
  lng: number | null
  base_fee: number
  per_km: number
}

export interface CompanyLite {
  name: string
  logo_url: string | null
  whatsapp: string
  address: string
  reference: string
  lat: number | null
  lng: number | null
}

export interface Delivery {
  id: string
  company_id: string
  courier_id: string | null
  dest_address: string
  dest_reference: string
  dest_lat: number | null
  dest_lng: number | null
  notes: string
  distance_km: number
  suggested_value: number
  value: number
  status: DeliveryStatus
  payment_status: 'pendente' | 'paga'
  courier_lat: number | null
  courier_lng: number | null
  courier_loc_at: string | null
  created_at: string
  accepted_at: string | null
  delivered_at: string | null
  paid_at: string | null
  company: CompanyLite | null
  courier: {
    pix_key: string
    profile: { full_name: string; whatsapp: string; avatar_url: string | null } | null
  } | null
}
