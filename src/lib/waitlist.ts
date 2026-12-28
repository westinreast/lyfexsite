// Launch waitlist — writes to the LyfeX Supabase project.
// The publishable key is safe to ship: waitlist_signups is RLS anon-INSERT-only
// (no select/update/delete policies), so the browser can add an email but can
// never read the list back.
const SUPABASE_URL = 'https://xllngtlxdyzkobowvmjr.supabase.co'
const SUPABASE_KEY = 'sb_publishable_vPLJVcC2GqGZnlOrGCZa_g_uxy2A84c'

/** Tag signups with the campaign that brought them (?utm_source=...) so the
 * waitlist doubles as channel attribution. */
export function signupSource(base: string): string {
  try {
    // Pages are real addresses now: remember the campaign across them, for this tab only.
    const now = new URLSearchParams(window.location.search).get('utm_source')
    if (now) window.sessionStorage.setItem('lyfex.utm', now)
    const utm = now ?? window.sessionStorage.getItem('lyfex.utm')
    if (utm) return `${base}:${utm.replace(/[^\w-]/g, '').slice(0, 40)}`
  } catch {
    /* ignore */
  }
  return base
}

/** 201 = added; 409 = duplicate email, which is success from the visitor's point of view. */
export async function joinWaitlist(email: string, source: string): Promise<boolean> {
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/waitlist_signups`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ email: email.trim(), source: signupSource(source) }),
    })
    return res.status === 201 || res.status === 409
  } catch {
    return false
  }
}

/** Keeps ?utm_source for a later page in the same tab. Called once when the app loads. */
export const rememberCampaign = (): void => { signupSource('') }
