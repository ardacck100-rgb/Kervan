import { NarrowPage } from '../components/ui.jsx'

export default function SetupNeeded() {
  return (
    <NarrowPage title="Supabase ayarları eksik">
      <ol className="list-decimal space-y-2 pl-5 text-mute">
        <li>
          Proje klasöründeki <code className="text-ink">.env.example</code> dosyasını{' '}
          <code className="text-ink">.env</code> adıyla kopyala.
        </li>
        <li>Supabase proje adresini ve publishable anahtarını yaz.</li>
        <li>
          Çalışan sunucuyu durdurup <code className="text-ink">npm run dev</code> ile yeniden başlat.
        </li>
      </ol>
    </NarrowPage>
  )
}
