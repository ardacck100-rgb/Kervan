const dateFormat = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' })
const dateTimeFormat = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' })
const scoreFormat = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 2,
})

export const formatDate = (value) => dateFormat.format(new Date(value))
export const formatDateTime = (value) => dateTimeFormat.format(new Date(value))
export const formatScore = (value) => scoreFormat.format(value)
