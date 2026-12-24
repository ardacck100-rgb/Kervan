import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isConfigured = Boolean(url && key)

// E-postadaki bağlantı geçersizse Supabase hatayı adresin # kısmında yollar.
// Yönlendirme sırasında kaybolmasın diye sayfa açılırken bir kez okunur.
export const linkErrorCode = new URLSearchParams(window.location.hash.slice(1)).get('error_code')

export const supabase = isConfigured ? createClient(url, key) : null

// Site bir alt klasörde yayınlanabilir (GitHub Pages: /Kervan/).
export const siteUrl = new URL(import.meta.env.BASE_URL, window.location.origin).href
