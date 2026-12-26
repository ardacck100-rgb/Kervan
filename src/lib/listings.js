import { supabase } from './supabase.js'

export const PAGE_SIZE = 20

const columns = `
  id, note, status, created_at, owner_id,
  owner:profiles(username, trust_score, completed_trades),
  server:servers!inner(name, game_id, game:games(name)),
  listing_items(id, side, level, quantity, item:items(name))
`

/**
 * before: önceki sayfadaki son ilanın tarihi.
 * Bir fazla kayıt istenir; böylece devamı olup olmadığı bilinir.
 */
export async function fetchListings({ game, server, item, side, before }) {
  // Item filtresi ayrı bir bağlantıyla yapılır ki ilanın diğer itemleri de gelsin.
  let query = supabase
    .from('listings')
    .select(item ? `${columns}, match:listing_items!inner(id)` : columns)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .order('id', { referencedTable: 'listing_items' })
    .limit(PAGE_SIZE + 1)
  if (server) query = query.eq('server_id', server.id)
  else if (game) query = query.eq('server.game_id', game.id)
  if (item) query = query.eq('match.item_id', item.id)
  if (item && side) query = query.eq('match.side', side)
  if (before) query = query.lt('created_at', before)

  const { data, error } = await query
  if (error) return { error }
  return { listings: data.slice(0, PAGE_SIZE), hasMore: data.length > PAGE_SIZE }
}

export function fetchOwnListings(userId) {
  return supabase
    .from('listings')
    .select(columns)
    .eq('owner_id', userId)
    .order('status')
    .order('created_at', { ascending: false })
    .order('id', { referencedTable: 'listing_items' })
}
