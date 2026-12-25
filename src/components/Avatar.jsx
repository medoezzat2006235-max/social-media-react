import { useState } from 'react'

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-24 w-24 text-3xl',
}

export default function Avatar({ user, size = 'md' }) {
  const [failedSrc, setFailedSrc] = useState(null)
  const initial = user?.name?.trim()?.[0]?.toUpperCase() || '?'
  const showImage = user?.photo && failedSrc !== user.photo

  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-full bg-brand-100 font-semibold text-brand-700 ${sizes[size]}`}
    >
      {showImage ? (
        <img
          src={user.photo}
          alt={user.name || 'User'}
          className="h-full w-full object-cover"
          onError={() => setFailedSrc(user.photo)}
        />
      ) : (
        initial
      )}
    </span>
  )
}
