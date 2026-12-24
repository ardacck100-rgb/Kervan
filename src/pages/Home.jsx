import { useAuth } from '../auth/AuthContext.jsx'

export default function Home() {
  const { profile } = useAuth()
  return (
    <>
      <h1 className="text-2xl font-bold">Hoş geldin, {profile.username}</h1>
      <p className="mt-2 max-w-prose text-mute">
        Hesabın hazır. Takas ilanları bir sonraki aşamada bu sayfada listelenecek.
      </p>
      <section className="mt-8 max-w-prose rounded-lg border border-line bg-panel p-5">
        <h2 className="font-semibold">Güvenli takas için</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-mute">
          <li>Kervan item tutmaz. Takası oyunun kendi takas penceresinde yaparsın.</li>
          <li>Yalnızca item karşılığı item. Gerçek para veya oyun parası isteyene uyma.</li>
          <li>Oyun şifreni kimseyle paylaşma. Kervan da senden asla istemez.</li>
        </ul>
      </section>
    </>
  )
}
