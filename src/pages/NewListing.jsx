import { useId, useState } from 'react'
import { useNavigate } from 'react-router'
import CatalogPicker from '../components/CatalogPicker.jsx'
import { Button, Field, Notice, TextButton, inputClass } from '../components/ui.jsx'
import { errorText } from '../lib/errors.js'
import { supabase } from '../lib/supabase.js'

const MAX_ITEMS = 10
let nextKey = 0
const emptyRow = () => ({ key: nextKey++, item: null, level: '', quantity: '1' })

function ItemRows({ title, hint, levelLabel, gameId, rows, onChange }) {
  const update = (key, change) => onChange(rows.map((row) => (row.key === key ? { ...row, ...change } : row)))
  return (
    <fieldset className="min-w-0 rounded-lg border border-line bg-panel p-4 md:p-5">
      <legend className="sr-only">{title}</legend>
      <h2 aria-hidden="true" className="text-lg font-semibold">
        {title}
      </h2>
      <p className="mt-1 text-sm text-mute">{hint}</p>
      <div className="mt-4 space-y-5">
        {rows.map((row) => (
          <div key={row.key} className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <CatalogPicker
                kind="items"
                label="Item"
                allowAdd
                gameId={gameId}
                value={row.item}
                onChange={(item) => update(row.key, { item })}
              />
            </div>
            <Field
              label={levelLabel}
              type="number"
              inputMode="numeric"
              min={0}
              max={999}
              placeholder="0"
              value={row.level}
              onChange={(e) => update(row.key, { level: e.target.value })}
            />
            <Field
              label="Adet"
              type="number"
              inputMode="numeric"
              min={1}
              max={1000000}
              required
              value={row.quantity}
              onChange={(e) => update(row.key, { quantity: e.target.value })}
            />
            {rows.length > 1 && (
              <TextButton
                className="col-span-2 justify-self-start"
                aria-label={`${row.item?.name ?? 'Boş item'} satırını kaldır`}
                onClick={() => onChange(rows.filter((r) => r.key !== row.key))}
              >
                Kaldır
              </TextButton>
            )}
          </div>
        ))}
      </div>
      {rows.length < MAX_ITEMS && (
        <Button variant="secondary" className="mt-5" onClick={() => onChange([...rows, emptyRow()])}>
          Başka item ekle
        </Button>
      )}
    </fieldset>
  )
}

const toPayload = (rows) =>
  rows.map((row) => ({ item_id: row.item.id, level: Number(row.level), quantity: Number(row.quantity) }))

export default function NewListing() {
  const navigate = useNavigate()
  const noteId = useId()
  const [game, setGame] = useState(null)
  const [server, setServer] = useState(null)
  const [give, setGive] = useState(() => [emptyRow()])
  const [want, setWant] = useState(() => [emptyRow()])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function changeGame(next) {
    if (next?.id === game?.id) return
    setGame(next)
    setServer(null)
    // Itemler oyuna bağlı olduğu için seçimler düşer.
    const clear = (rows) => rows.map((row) => ({ ...row, item: null }))
    setGive(clear)
    setWant(clear)
  }

  async function submit(event) {
    event.preventDefault()
    if (!game || !server) return setError('Oyun ve sunucu seç.')
    if ([...give, ...want].some((row) => !row.item)) {
      return setError('Her satırda bir item seç ya da boş satırı kaldır.')
    }
    setBusy(true)
    setError('')
    const { error } = await supabase.rpc('create_listing', {
      p_server_id: server.id,
      p_give: toPayload(give),
      p_want: toPayload(want),
      p_note: note,
    })
    if (error) {
      setError(errorText(error))
      setBusy(false)
    } else {
      navigate('/ilanlarim')
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">İlan aç</h1>
      <p className="mt-2 max-w-prose text-mute">
        Yalnızca item karşılığı item. Kervan item tutmaz, takası oyunun içinde yaparsın. Oyun şifreni kimseyle
        paylaşma.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <CatalogPicker kind="games" label="Oyun" allowAdd value={game} onChange={changeGame} />
          <CatalogPicker
            kind="servers"
            label="Sunucu"
            allowAdd
            gameId={game?.id}
            value={server}
            onChange={setServer}
          />
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <ItemRows
            title="Veriyorum"
            hint="Elindeki item ve seviyesi."
            levelLabel="Seviye (+)"
            gameId={game?.id}
            rows={give}
            onChange={setGive}
          />
          <ItemRows
            title="İstiyorum"
            hint="Yazdığın seviye ve üstü kabul edilir."
            levelLabel="En az seviye (+)"
            gameId={game?.id}
            rows={want}
            onChange={setWant}
          />
        </div>
        <div>
          <label htmlFor={noteId} className="mb-1.5 block font-medium">
            Not (isteğe bağlı)
          </label>
          <textarea
            id={noteId}
            rows={3}
            maxLength={500}
            className={`${inputClass} py-2`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>
        <Notice>{error}</Notice>
        <Button type="submit" busy={busy}>
          İlanı yayınla
        </Button>
      </form>
    </>
  )
}
