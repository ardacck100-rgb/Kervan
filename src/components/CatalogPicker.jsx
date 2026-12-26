import { useEffect, useId, useState } from 'react'
import { errorText } from '../lib/errors.js'
import { searchKey } from '../lib/searchKey.js'
import { supabase } from '../lib/supabase.js'
import { inputClass } from './ui.jsx'

const kinds = {
  games: { add: (name) => supabase.rpc('add_game', { p_name: name }) },
  servers: { add: (name, gameId) => supabase.rpc('add_server', { p_game_id: gameId, p_name: name }) },
  items: { add: (name, gameId) => supabase.rpc('add_item', { p_game_id: gameId, p_name: name }) },
}

/**
 * Oyun, sunucu veya item seçimi: yazdıkça arar, izin verilirse yeni kayıt ekler.
 * value: { id, name } ya da null.
 */
export default function CatalogPicker({ kind, gameId, label, value, onChange, allowAdd = false }) {
  const id = useId()
  const needsGame = kind !== 'games' && !gameId
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [options, setOptions] = useState(null) // null: aranıyor
  const [active, setActive] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const key = searchKey(text)

  useEffect(() => {
    if (!open) return
    let current = true
    setOptions(null)
    const timer = setTimeout(async () => {
      let query = supabase.from(kind).select('id, name, search_key').order('name').limit(30)
      if (kind !== 'games') query = query.eq('game_id', gameId)
      // Arama deseninde özel anlamı olan karakterler atılır.
      if (key) query = query.ilike('search_key', `%${key.replace(/[%_*\\]/g, '')}%`)
      const { data, error } = await query
      if (!current) return
      if (error) {
        setError(errorText(error))
        setOptions([])
        return
      }
      setError('')
      // Tam eşleşme ve baştan eşleşme üste gelir.
      const rank = (o) => (o.search_key === key ? 0 : o.search_key.startsWith(key) ? 1 : 2)
      setOptions(key ? [...data].sort((a, b) => rank(a) - rank(b)) : data)
      setActive(0)
    }, 200)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [open, key, kind, gameId])

  const canAdd = allowAdd && key && options && !options.some((o) => o.search_key === key)
  const rows = [...(options ?? []), ...(canAdd ? [{ id: 'add', add: true, name: text.trim() }] : [])]

  function show() {
    if (open || busy) return
    setText('')
    setError('')
    setOpen(true)
  }

  async function choose(row) {
    if (!row || busy) return
    if (!row.add) {
      onChange({ id: row.id, name: row.name })
      setOpen(false)
      return
    }
    setBusy(true)
    const { data, error } = await kinds[kind].add(row.name, gameId)
    setBusy(false)
    if (error) {
      setError(errorText(error))
      return
    }
    onChange(data[0])
    setOpen(false)
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) show()
      else if (rows.length) {
        setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length)
      }
    } else if (event.key === 'Enter' && open) {
      event.preventDefault()
      choose(rows[active])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="relative min-w-0">
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      <input
        id={id}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && rows[active] ? `${id}-${active}` : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        autoComplete="off"
        maxLength={60}
        disabled={needsGame}
        className={`${inputClass} ${value ? 'pr-11' : ''}`}
        placeholder={
          needsGame ? 'Önce oyun seç' : open && value ? value.name : allowAdd ? 'Ara veya yeni ekle' : 'Tümü'
        }
        value={open ? text : (value?.name ?? '')}
        onClick={show}
        onFocus={show}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setText(e.target.value)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
      />
      {value && !open && (
        <button
          type="button"
          aria-label={`${label} seçimini kaldır`}
          onClick={() => onChange(null)}
          className="absolute top-7.5 right-0 size-11 cursor-pointer text-xl text-mute hover:text-ink"
        >
          ×
        </button>
      )}
      {open && (
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label={label}
          // Listeye basmak girişin odağını kaybettirmesin
          onMouseDown={(e) => e.preventDefault()}
          className="absolute inset-x-0 z-20 mt-1 max-h-72 overflow-y-auto rounded-md border border-control bg-panel py-1 shadow-lg shadow-black/40"
        >
          {rows.map((row, i) => (
            <li
              key={row.id}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(row)}
              className={`cursor-pointer px-3 py-2.5 break-words ${i === active ? 'bg-field' : ''} ${
                row.add ? 'text-accent' : ''
              }`}
            >
              {row.add ? (busy ? 'Ekleniyor…' : `“${row.name}” ekle`) : row.name}
            </li>
          ))}
          {rows.length === 0 && (
            <li role="presentation" className="px-3 py-2.5 text-mute">
              {options === null
                ? 'Aranıyor…'
                : key
                  ? 'Sonuç yok.'
                  : allowAdd
                    ? 'Henüz kayıt yok. Adını yazıp ekleyebilirsin.'
                    : 'Henüz kayıt yok.'}
            </li>
          )}
        </ul>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
