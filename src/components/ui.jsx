import { useId } from 'react'
import { Link } from 'react-router'

const buttonStyles = {
  primary: 'bg-accent text-bg hover:bg-accent-hover',
  secondary: 'border border-control hover:bg-field',
}

export const inputClass =
  'min-h-11 w-full rounded-md border border-control bg-field px-3 text-base disabled:border-line disabled:text-mute'

export function Button({ variant = 'primary', busy = false, className = '', children, ...props }) {
  return (
    <button
      type="button"
      disabled={busy}
      className={`min-h-11 cursor-pointer rounded-md px-4 font-semibold disabled:cursor-default disabled:opacity-60 ${buttonStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function ButtonLink({ className = '', ...props }) {
  return (
    <Link
      className={`inline-flex min-h-11 items-center rounded-md px-4 font-semibold ${buttonStyles.primary} ${className}`}
      {...props}
    />
  )
}

export function TextButton({ className = '', ...props }) {
  return (
    <button
      type="button"
      className={`min-h-11 cursor-pointer text-accent underline underline-offset-4 hover:text-accent-hover ${className}`}
      {...props}
    />
  )
}

export function Field({ label, hint, ...props }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={inputClass}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-mute">
          {hint}
        </p>
      )}
    </div>
  )
}

export function Notice({ tone = 'error', children }) {
  if (!children) return null
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={tone === 'error' ? 'text-danger' : 'text-ok'}>
      {children}
    </p>
  )
}

export function Loading() {
  return (
    <p role="status" className="p-8 text-center text-mute">
      Yükleniyor…
    </p>
  )
}

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-bold">
      <img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" className="size-7" />
      Kervan
    </span>
  )
}

/** Giriş, kullanıcı adı ve parola ekranlarının ortak kabuğu. */
export function NarrowPage({ title, intro, children }) {
  return (
    <main className="mx-auto w-full max-w-md px-4 py-10 sm:py-20">
      <Wordmark />
      <h1 className="mt-8 text-2xl font-bold text-balance">{title}</h1>
      {intro && <p className="mt-2 text-mute">{intro}</p>}
      <div className="mt-6">{children}</div>
    </main>
  )
}
