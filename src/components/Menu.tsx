import { useEffect, useRef, useState } from 'react'

/**
 * The nav links where the top bar has no room for them (the CSS hides this above 640px). The button keeps its place
 * but stays invisible until the app is running, so a prerendered page never shows a button that does nothing; the
 * footer carries the same links.
 */
export function Menu({ links }: { links: [string, string][] }) {
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => setReady(true), [])

  // Focus goes back to the button without scrolling the page.
  const close = () => { setOpen(false); button.current?.focus({ preventScroll: true }) }

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector('a')?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    const outside = (e: MouseEvent) => {
      const t = e.composedPath()[0] as Node
      if (!panel.current?.contains(t) && !button.current?.contains(t)) close()
    }
    const away = () => setOpen(false)
    // iOS sends no click for a tap on plain text unless something under the body listens.
    document.body.onclick = () => {}
    document.addEventListener('keydown', key)
    document.addEventListener('click', outside)
    window.addEventListener('hashchange', away)
    window.addEventListener('popstate', away)
    return () => {
      document.body.onclick = null
      document.removeEventListener('keydown', key)
      document.removeEventListener('click', outside)
      window.removeEventListener('hashchange', away)
      window.removeEventListener('popstate', away)
    }
  }, [open])

  return (
    <>
      <button ref={button} type="button" className={`menu-btn${ready ? '' : ' wait'}`} aria-label="Menu" aria-expanded={open} aria-controls="site-menu"
        onClick={() => (open ? close() : setOpen(true))}>
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
          <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
      <nav id="site-menu" ref={panel} className="menu-panel" aria-label="Menu" hidden={!open}
        onBlur={(e) => { const to = e.relatedTarget as Node | null; if (to && to !== button.current && !e.currentTarget.contains(to)) setOpen(false) }}>
        {links.map(([href, text]) => <a key={text} href={href} onClick={close}>{text}</a>)}
      </nav>
    </>
  )
}
