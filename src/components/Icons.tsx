import { Bird } from 'lucide-react'

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand">
      <span className="brand-mark">
        <Bird size={compact ? 23 : 27} strokeWidth={1.6} />
      </span>
      {!compact && (
        <span>
          EAGLE EYE<span className="brand-caption">NEWS ATLAS</span>
        </span>
      )}
    </div>
  )
}
