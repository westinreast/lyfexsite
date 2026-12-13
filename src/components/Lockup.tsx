// Locked wordmark: crest left at 1.25em with a 0.36em gap, LYFE in text-primary, X in primary-action.
export function Lockup({ className = '' }: { className?: string }) {
  return (
    <span className={`lockup ${className}`.trim()}>
      <img alt="" src={`${import.meta.env.BASE_URL}crest.svg`} />
      <span>LYFE<span className="x">X</span></span>
    </span>
  )
}
