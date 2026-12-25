import { useState } from 'react'

export default function FormField({ label, id, error, registration, type = 'text', ...inputProps }) {
  const [isVisible, setIsVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && isVisible ? 'text' : type}
          className={`input ${isPassword ? 'pr-16' : ''} ${error ? 'input-error' : ''}`}
          aria-invalid={Boolean(error)}
          {...registration}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsVisible((visible) => !visible)}
            className="absolute inset-y-0 right-0 cursor-pointer rounded-r-xl px-3 text-xs font-semibold text-brand-600 hover:text-brand-700"
            aria-label={isVisible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={isVisible}
          >
            {isVisible ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {error && <p className="field-error">{error.message}</p>}
    </div>
  )
}
