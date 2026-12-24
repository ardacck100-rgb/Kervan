import { useAuth } from '../auth/AuthContext.jsx'
import { Button } from '../components/ui.jsx'
import { formatDate, formatScore } from '../lib/format.js'
import { supabase } from '../lib/supabase.js'

export default function Profile() {
  const { session, profile } = useAuth()
  const rows = [
    ['Güven puanı', profile.trust_score === null ? 'Henüz puan yok' : `${formatScore(profile.trust_score)} / 5`],
    ['Tamamlanan takas', profile.completed_trades.toLocaleString('tr-TR')],
    ['Üyelik tarihi', formatDate(profile.created_at)],
    ['E-posta (yalnızca sen görürsün)', session.user.email],
  ]
  return (
    <>
      <h1 className="text-2xl font-bold break-words">{profile.username}</h1>
      <dl className="mt-6 max-w-prose divide-y divide-line rounded-lg border border-line bg-panel px-5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-4">
            <dt className="text-mute">{label}</dt>
            <dd className="min-w-0 font-medium break-words tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="secondary" className="mt-6" onClick={() => supabase.auth.signOut({ scope: 'local' })}>
        Çıkış yap
      </Button>
    </>
  )
}
