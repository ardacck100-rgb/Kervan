const from = 'ÇĞIİÖŞÜÂÎÛçğıöşüâîû'
const to = 'cgiiosuaiucgiosuaiu'

/** Veritabanındaki private.search_key ile aynı sonucu verir: "KILIÇ" → "kilic" */
export function searchKey(value) {
  const clean = value.normalize('NFC').trim().replace(/\s+/g, ' ')
  return Array.from(clean, (char) => {
    const i = from.indexOf(char)
    return i === -1 ? char : to[i]
  })
    .join('')
    .toLowerCase()
}
