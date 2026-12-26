import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext.jsx'
import ListingCard from '../components/ListingCard.jsx'
import { Button, ButtonLink, Loading, Notice } from '../components/ui.jsx'
import { errorText } from '../lib/errors.js'
import { fetchOwnListings } from '../lib/listings.js'
import { supabase } from '../lib/supabase.js'

const statusText = { active: 'Yayında', closed: 'Kapalı' }

export default function MyListings() {
  const { profile } = useAuth()
  const [listings, setListings] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await fetchOwnListings(profile.id)
    if (error) setError(errorText(error))
    else setListings(data)
  }, [profile.id])

  useEffect(() => {
    load()
  }, [load])

  async function toggle(listing) {
    setBusyId(listing.id)
    setError('')
    const { error } = await supabase.rpc('set_listing_active', {
      p_listing_id: listing.id,
      p_active: listing.status !== 'active',
    })
    if (error) setError(errorText(error))
    else await load()
    setBusyId(null)
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">İlanlarım</h1>
        <ButtonLink to="/ilan-ac">İlan aç</ButtonLink>
      </div>
      <div className="mt-6 space-y-4">
        <Notice>{error}</Notice>
        {listings === null && !error && <Loading />}
        {listings?.length === 0 && <p className="py-8 text-mute">Henüz ilan açmadın.</p>}
        {listings?.map((listing) => (
          <ListingCard key={listing.id} listing={listing} badge={statusText[listing.status]}>
            <Button variant="secondary" busy={busyId === listing.id} onClick={() => toggle(listing)}>
              {listing.status === 'active' ? 'İlanı kapat' : 'Yeniden yayınla'}
            </Button>
          </ListingCard>
        ))}
      </div>
    </>
  )
}
