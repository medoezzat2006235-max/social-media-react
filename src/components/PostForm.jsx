import { useEffect, useRef, useState } from 'react'
import { Spinner } from './Feedback'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024

export default function PostForm({
  initialBody = '',
  initialImage = null,
  submitLabel = 'Post',
  pendingLabel = 'Posting...',
  isPending,
  onSubmit,
  onCancel,
  autoFocus = false,
}) {
  const [body, setBody] = useState(initialBody)
  const [image, setImage] = useState(null)
  const [preview, setPreview] = useState(initialImage)
  const [error, setError] = useState('')
  const fileInputRef = useRef(null)

  // Free the temporary preview URL when it is replaced or the form closes
  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return setError('Please choose an image file')
    if (file.size > MAX_IMAGE_SIZE) return setError('Image must be smaller than 5 MB')
    setError('')
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }

  function removeImage() {
    setImage(null)
    setPreview(initialImage)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function handleSubmit(event) {
    event.preventDefault()
    const trimmed = body.trim()
    if (!trimmed && !image && !initialImage) return setError('Write something or add an image')
    setError('')
    onSubmit({ body: trimmed, image }, () => {
      setBody('')
      setImage(null)
      setPreview(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <textarea
        className="input min-h-24 resize-y"
        placeholder="What's on your mind?"
        aria-label="Post text"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        disabled={isPending}
        autoFocus={autoFocus}
        onFocus={(event) => {
          const end = event.target.value.length
          event.target.setSelectionRange(end, end)
        }}
      />

      {preview && (
        <div className="relative">
          <img src={preview} alt="Selected" className="max-h-80 w-full rounded-xl object-cover" />
          {image && (
            <button
              type="button"
              onClick={removeImage}
              className="absolute top-2 right-2 cursor-pointer rounded-full bg-slate-900/70 px-3 py-1 text-xs font-medium text-white hover:bg-slate-900"
            >
              Remove
            </button>
          )}
        </div>
      )}

      {error && <p className="field-error">{error}</p>}

      <div className="flex items-center justify-between gap-2">
        <label className="btn-ghost">
          📷 {preview ? 'Change image' : 'Add image'}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={isPending}
          />
        </label>
        <div className="flex gap-2">
          {onCancel && (
            <button type="button" className="btn-ghost" onClick={onCancel} disabled={isPending}>
              Cancel
            </button>
          )}
          <button type="submit" className="btn-primary" disabled={isPending}>
            {isPending && <Spinner className="h-4 w-4" />}
            {isPending ? pendingLabel : submitLabel}
          </button>
        </div>
      </div>
    </form>
  )
}
