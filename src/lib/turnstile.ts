const TURNSTILE_KEY: string = import.meta.env.VITE_TURNSTILE_SITE_KEY ?? ''

type TurnstileApi = { render: (el: HTMLElement, o: object) => string; remove: (id: string) => void }

/**
 * The visitor check. It is drawn in `host`, a real place in the form: most visitors never see it, but Cloudflare
 * may ask for a tap, and a hidden box could never be tapped.
 */
export function turnstileToken(host: HTMLElement | null): Promise<string> {
  return new Promise((done) => {
    const w = window as unknown as { turnstile?: TurnstileApi }
    const el = document.createElement('div')
    let id: string | undefined
    let timer = 0
    let settled = false
    const resolve = (t: string) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      if (id !== undefined) w.turnstile?.remove(id)
      el.remove()
      done(t)
    }
    // Never a hang: a blocked or stuck check ends as "failed" with a Try again, not a dead button.
    const wait = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(() => resolve(''), ms) }
    wait(15000)
    if (!TURNSTILE_KEY || !host) return resolve('')
    const run = () => {
      if (settled) return // the script arrived after the wait ran out
      host.appendChild(el)
      id = w.turnstile!.render(el, {
        sitekey: TURNSTILE_KEY, theme: 'dark', appearance: 'interaction-only', callback: resolve,
        'error-callback': (code: string) => { console.warn('Visitor check failed', code); resolve(''); return true },
        // A tap is needed: give a person time to see it and do it.
        'before-interactive-callback': () => { wait(120000); el.scrollIntoView({ block: 'center' }) },
        'after-interactive-callback': () => wait(15000),
      })
    }
    if (w.turnstile) return run()
    const s = document.createElement('script')
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    s.async = true
    s.onload = run
    s.onerror = () => resolve('')
    document.head.appendChild(s)
  })
}
