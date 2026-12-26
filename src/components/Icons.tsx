export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="brand">
      <svg
        width={compact ? 34 : 42}
        height="38"
        viewBox="0 0 48 40"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M1 4 25 10 46 3 35 17 26 19 34 21 24 36 14 21 21 21 10 17Z" />
        <path fill="white" d="m9 10 15 5 15-5-7 6-8 2-8-2z" />
        <path fill="#fa664b" d="m20 20 8 0-4 9z" />
      </svg>
      {!compact && <span>Eagle Eye</span>}
    </div>
  )
}
