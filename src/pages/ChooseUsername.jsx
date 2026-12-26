import { useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import { Button, Field, NarrowPage, Notice, TextButton } from '../components/ui.jsx'
import { errorText } from '../lib/errors.js'
import { supabase } from '../lib/supabase.js'

const usernameErrors = {
  23505: 'Bu kullanıcı adı alınmış. Başka bir ad dene.',
  23514: 'Kullanıcı adı 3-20 karakter olmalı; yalnızca İngilizce harf, rakam ve _ içerebilir.',
}

export default function ChooseUsername() {
  const { setProfile } = useAuth()
  const [username, setUsername] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    const { data, error } = await supabase
      .from('profiles')
      .insert({ username: username.trim() })
      .select()
      .single()
    if (error) {
      setError(usernameErrors[error.code] ?? errorText(error))
      setBusy(false)
    } else {
      setProfile(data)
    }
  }

  return (
    <NarrowPage
      title="Kullanıcı adını seç"
      intro="Diğer oyuncular seni bu adla görecek. Güven puanın bu ada bağlı olduğu için sonradan değiştirilemez."
    >
      <form onSubmit={submit} className="space-y-4">
        <Field
          label="Kullanıcı adı"
          hint="3-20 karakter; İngilizce harf, rakam ve _"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Notice>{error}</Notice>
        <Button type="submit" busy={busy} className="w-full">
          Devam et
        </Button>
      </form>
      <TextButton className="mt-4" onClick={() => supabase.auth.signOut({ scope: 'local' })}>
        Çıkış yap
      </TextButton>
    </NarrowPage>
  )
}
