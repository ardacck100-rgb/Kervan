import { useEffect, useId, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import CatalogPicker from '../components/CatalogPicker.jsx'
import ListingCard from '../components/ListingCard.jsx'
import { Button, ButtonLink, Loading, Notice, TextButton, inputClass } from '../components/ui.jsx'
import { errorText } from '../lib/errors.js'
import { fetchListings } from '../lib/listings.js'

const noFilters = { game: null, server: null, item: null, side: '' }

export default function Listings() {
  const { profile } = useAuth()
  const sideId = useId()
  const [filters, setFilters] = useState(noFilters)
  const [listings, setListings] = useState(null)
  const [hasMore, setHasMore] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    setListings(null)
    setError('')
    fetchListings(filters).then((result) => {
      if (!current) return
      if (result.error) {
        setError(errorText(result.error))
        return
      }
      setListings(result.listings)
      setHasMore(result.hasMore)
    })
    return () => {
      current = false
    }
  }, [filters, attempt])

  async function loadMore() {
    setBusy(true)
    setError('')
    const requested = listings
    const result = await fetchListings({ ...filters, before: listings.at(-1).created_at })
    setBusy(false)
    if (result.error) {
      setError(errorText(result.error))
      return
    }
    // Bu sırada filtre değiştiyse gelen sayfa artık geçersizdir.
    setListings((now) => (now === requested ? [...now, ...result.listings] : now))
    setHasMore(result.hasMore)
  }

  const filtered = Boolean(filters.game)
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">İlanlar</h1>
        <ButtonLink to="/ilan-ac">İlan aç</ButtonLink>
      </div>

      <section aria-label="Filtreler" className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CatalogPicker
          kind="games"
          label="Oyun"
          value={filters.game}
          onChange={(game) => setFilters({ ...noFilters, game })}
        />
        <CatalogPicker
          kind="servers"
          label="Sunucu"
          gameId={filters.game?.id}
          value={filters.server}
          onChange={(server) => setFilters({ ...filters, server })}
        />
        <CatalogPicker
          kind="items"
          label="Item"
          gameId={filters.game?.id}
          value={filters.item}
          onChange={(item) => setFilters({ ...filters, item, side: item ? filters.side : '' })}
        />
        <div>
          <label htmlFor={sideId} className="mb-1.5 block font-medium">
            Item hangi tarafta
          </label>
          <select
            id={sideId}
            className={inputClass}
            disabled={!filters.item}
            value={filters.side}
            onChange={(e) => setFilters({ ...filters, side: e.target.value })}
          >
            <option value="">Fark etmez</option>
            <option value="give">İlan sahibi veriyor</option>
            <option value="want">İlan sahibi istiyor</option>
          </select>
        </div>
      </section>
      {filtered && <TextButton onClick={() => setFilters(noFilters)}>Filtreleri temizle</TextButton>}

      <section aria-label="Sonuçlar" className="mt-6 space-y-4">
        {listings === null && !error && <Loading />}
        {listings?.length === 0 && (
          <p className="py-8 text-mute">
            {filtered
              ? 'Bu filtrelere uyan ilan yok. Filtreleri azaltabilir veya kendi ilanını açabilirsin.'
              : 'Henüz ilan yok. İlk ilanı sen aç.'}
          </p>
        )}
        {listings?.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            badge={listing.owner_id === profile.id ? 'Senin ilanın' : undefined}
          />
        ))}
        <Notice>{error}</Notice>
        {error && listings === null && <Button onClick={() => setAttempt(attempt + 1)}>Tekrar dene</Button>}
        {listings !== null && hasMore && (
          <Button variant="secondary" busy={busy} onClick={loadMore}>
            Daha fazla göster
          </Button>
        )}
      </section>
    </>
  )
}
