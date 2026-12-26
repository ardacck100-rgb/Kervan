import { formatDateTime, formatScore } from '../lib/format.js'

function Side({ title, items, isWant }) {
  return (
    <div className="min-w-0">
      <h3 className="text-sm text-mute">{title}</h3>
      <ul className="mt-1 space-y-1">
        {items.map(({ id, item, level, quantity }) => (
          <li key={id} className="font-medium break-words">
            {item.name}
            {level > 0 && (
              <span className="text-accent">
                {' '}
                +{level}
                {isWant && ' ve üstü'}
              </span>
            )}
            {quantity > 1 && <span className="text-mute"> × {quantity.toLocaleString('tr-TR')}</span>}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ListingCard({ listing, badge, children }) {
  const { owner, server, listing_items: items } = listing
  return (
    <article className="rounded-lg border border-line bg-panel p-4 md:p-5">
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-mute">
        <p className="min-w-0 break-words">
          {server.game.name}, {server.name}
        </p>
        <p>
          {badge && <strong className="mr-3 text-ink">{badge}</strong>}
          <time dateTime={listing.created_at}>{formatDateTime(listing.created_at)}</time>
        </p>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4">
        <Side title="Veriyor" items={items.filter((i) => i.side === 'give')} />
        <Side title="İstiyor" items={items.filter((i) => i.side === 'want')} isWant />
      </div>
      {listing.note && <p className="mt-3 max-w-prose break-words whitespace-pre-line">{listing.note}</p>}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line pt-3 text-sm">
        <p className="text-mute">
          <span className="font-medium text-ink">{owner.username}</span>
          {', '}
          {owner.trust_score === null ? 'henüz puanı yok' : `güven puanı ${formatScore(owner.trust_score)} / 5`}
          {owner.completed_trades > 0 && `, ${owner.completed_trades.toLocaleString('tr-TR')} takas`}
        </p>
        {children}
      </div>
    </article>
  )
}
