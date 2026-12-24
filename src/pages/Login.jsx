import { useState } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../auth/AuthContext.jsx'
import { Button, Field, Loading, NarrowPage, Notice, TextButton } from '../components/ui.jsx'
import { errorText } from '../lib/errors.js'
import { linkErrorCode, supabase } from '../lib/supabase.js'

const modes = {
  signin: {
    title: 'Giriş yap',
    intro: 'Itemini item karşılığında takas et. Para ve oyun parası alışverişi yok.',
    submit: 'Giriş yap',
  },
  signup: {
    title: 'Hesap oluştur',
    intro: 'Kervan oyun şifreni asla istemez. Burada oyun hesabındakinden farklı bir parola kullan.',
    submit: 'Hesap oluştur',
  },
  forgot: {
    title: 'Parolanı yenile',
    intro: 'E-posta adresini yaz, parolanı yenilemen için bir bağlantı gönderelim.',
    submit: 'Bağlantı gönder',
  },
}

export default function Login() {
  const { session } = useAuth()
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(linkErrorCode ? errorText({ code: linkErrorCode }) : '')
  const [info, setInfo] = useState('')

  if (session === undefined) return <Loading />
  if (session) return <Navigate to="/" replace />

  function switchTo(next) {
    setMode(next)
    setPassword('')
    setError('')
    setInfo('')
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setInfo('')

    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(errorText(error))
    } else if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      })
      if (error) setError(errorText(error))
      else if (!data.session) {
        // Adres zaten kayıtlıysa da Supabase aynı yanıtı verir; metin ikisine de uyar.
        setInfo(
          'E-postana bir doğrulama bağlantısı gönderdik. Gelmediyse bu adresle zaten hesabın olabilir; giriş yapmayı dene.',
        )
      }
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/yeni-parola`,
      })
      if (error) setError(errorText(error))
      else setInfo('Bu adresle bir hesap varsa yenileme bağlantısı gönderildi.')
    }
    setBusy(false)
  }

  const text = modes[mode]
  return (
    <NarrowPage title={text.title} intro={text.intro}>
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="E-posta"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {mode !== 'forgot' && (
          <Field
            label="Parola"
            type="password"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            hint={mode === 'signup' ? 'En az 8 karakter.' : undefined}
            minLength={mode === 'signup' ? 8 : undefined}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        )}
        <Notice>{error}</Notice>
        <Notice tone="ok">{info}</Notice>
        <Button type="submit" busy={busy} className="w-full">
          {text.submit}
        </Button>
      </form>
      <div className="mt-4 flex flex-wrap justify-between gap-x-4">
        {mode === 'signin' ? (
          <>
            <TextButton onClick={() => switchTo('signup')}>Hesap oluştur</TextButton>
            <TextButton onClick={() => switchTo('forgot')}>Parolamı unuttum</TextButton>
          </>
        ) : (
          <TextButton onClick={() => switchTo('signin')}>Girişe dön</TextButton>
        )}
      </div>
    </NarrowPage>
  )
}
