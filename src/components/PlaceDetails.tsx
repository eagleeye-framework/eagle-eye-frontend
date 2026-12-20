import { useEffect, useRef } from 'react'
import { BookOpen, Clock3, X } from 'lucide-react'

export function PlaceDetails({
  placeName,
  onClose,
}: {
  placeName?: string
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const modal = dialog.current
    modal?.showModal()
    return () => modal?.close()
  }, [])

  const close = () => {
    dialog.current?.close()
    onClose()
  }

  return (
    <dialog
      ref={dialog}
      className="place-dialog"
      aria-labelledby="place-dialog-title"
      aria-describedby="place-dialog-description"
      onCancel={(event) => {
        event.preventDefault()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="place-dialog-content">
        <div className="place-dialog-heading">
          <span className="eyebrow">
            <BookOpen size={16} aria-hidden="true" /> ABOUT THIS PLACE
          </span>
          <button
            type="button"
            className="icon-button"
            aria-label="Close place information"
            autoFocus
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        <h2 id="place-dialog-title">
          {placeName ?? 'Know more about the place'}
        </h2>
        <p id="place-dialog-description">
          {placeName
            ? 'Local history, cultural facts and travel tips.'
            : 'Choose a country, region or city to explore its history, culture and travel tips.'}
        </p>
        <div className="place-dialog-status">
          <Clock3 size={24} strokeWidth={1.5} aria-hidden="true" />
          <p>In development</p>
        </div>
      </div>
    </dialog>
  )
}
