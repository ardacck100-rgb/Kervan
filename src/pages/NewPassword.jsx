import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import { Button, Field, Loading, NarrowPage, Notice } from '../components/ui.jsx'
import { errorText } from '../lib/errors.js'
import { supabase } from '../lib/supabase.js'

/** Parola yenileme e-postasındaki bağlantı buraya, açık bir oturumla gelir. */
export default function NewPassword() {
  const { session } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (session === undefined) return <Loading />
  if (!session) {
    return (
      <NarrowPage
        title="Bağlantı geçersiz"
        intro="Bağlantının süresi dolmuş veya daha önce kullanılmış. Giriş ekranından yeni bir bağlantı iste."
      >
        <Link to="/giris" className="text-accent underline underline-offset-4">
          Giriş ekranına git
        </Link>
      </NarrowPage>
    )
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError(errorText(error))
      setBusy(false)
    } else {
      navigate('/', { replace: true })
    }
  }

  return (
    <NarrowPage title="Yeni parolanı belirle" intro={`Hesap: ${session.user.email}`}>
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="Yeni parola"
          type="password"
          autoComplete="new-password"
          hint="En az 8 karakter. Oyun şifreni kullanma."
          minLength={8}
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Notice>{error}</Notice>
        <Button type="submit" busy={busy} className="w-full">
          Parolayı kaydet
        </Button>
      </form>
    </NarrowPage>
  )
}
