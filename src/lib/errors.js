const messages = {
  invalid_credentials: 'E-posta veya parola hatalı.',
  email_not_confirmed: 'E-posta adresin henüz doğrulanmamış. Gelen kutundaki bağlantıya tıkla.',
  user_already_exists: 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.',
  email_exists: 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.',
  weak_password: 'Parola yeterince güçlü değil. Daha uzun ve tahmin edilmesi zor bir parola seç.',
  same_password: 'Yeni parola eskisiyle aynı olamaz.',
  email_address_invalid: 'Bu e-posta adresi kabul edilmedi. Yazımı kontrol et.',
  email_address_not_authorized:
    'Bu adrese e-posta gönderilemiyor. Supabase projesinde e-posta (SMTP) ayarı yapılmalı.',
  over_email_send_rate_limit: 'Çok fazla e-posta istendi. Bir süre sonra tekrar dene.',
  over_request_rate_limit: 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.',
  signup_disabled: 'Yeni kayıtlar şu anda kapalı.',
  otp_expired: 'Bağlantının süresi dolmuş veya daha önce kullanılmış. Yeni bir bağlantı iste.',
  23505: 'Bu kullanıcı adı alınmış. Başka bir ad dene.',
  23514: 'Kullanıcı adı 3-20 karakter olmalı; yalnızca İngilizce harf, rakam ve _ içerebilir.',
  '42P01': 'Veritabanı tabloları bulunamadı. README’deki SQL kurulum adımını uygula.',
  PGRST205: 'Veritabanı tabloları bulunamadı. README’deki SQL kurulum adımını uygula.',
}

export function errorText(error) {
  if (messages[error?.code]) return messages[error.code]
  if (error?.name === 'AuthRetryableFetchError' || /fetch|network/i.test(error?.message ?? '')) {
    return 'Sunucuya ulaşılamadı. İnternet bağlantını kontrol edip tekrar dene.'
  }
  console.error(error)
  return 'Beklenmeyen bir hata oluştu. Tekrar dene.'
}
