import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface Props {
  title: string
  description: string
  eyebrow: ReactNode
  closeLabel: string
  onClose: () => void
  children: ReactNode
  actions?: ReactNode
  className?: string
  contentLabel?: string
}

/** Native modal behavior shared by the place, history and ongoing-event windows. */
export function SectionDialog({
  title,
  description,
  eyebrow,
  closeLabel,
  onClose,
  children,
  actions,
  className = '',
  contentLabel,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()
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
      className={`place-dialog ${className}`}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault()
        event.stopPropagation()
        close()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) close()
      }}
    >
      <div
        className="place-dialog-content"
        role={contentLabel ? 'region' : undefined}
        aria-label={contentLabel}
      >
        <div className="place-dialog-heading">
          <span className="eyebrow">{eyebrow}</span>
          <div className="dialog-actions">
            {actions}
            <button
              type="button"
              className="icon-button"
              aria-label={closeLabel}
              autoFocus
              onClick={close}
            >
              <X size={20} />
            </button>
          </div>
        </div>
        <h2 id={titleId}>{title}</h2>
        <p id={descriptionId}>{description}</p>
        {children}
      </div>
    </dialog>
  )
}
