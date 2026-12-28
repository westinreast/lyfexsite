import { useEffect } from 'react'
import { Footer, Nav } from './components/Chrome'
import { PRIVACY_URL, SUPPORT_EMAIL, TERMS_URL } from './content'

function Shell({ title, children, start }: { title?: string; children: React.ReactNode; start: (card: string | null) => void }) {
  // Support has its own head (src/pages.ts); pages without one name themselves here.
  useEffect(() => { if (title) document.title = `${title} | LyfeX` }, [title])
  return (
    <div className="lx-backdrop page">
      <Nav onQuiz={() => start(null)} />
      <div className="wrap">{children}<Footer /></div>
    </div>
  )
}

const mail = (subject: string) => `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`

/** The account-deletion page. The Play listing and the app both point people to a page like this one. */
export function DeleteAccount({ start }: { start: (card: string | null) => void }) {
  return (
    <Shell title="Delete your account" start={start}>
      <section className="blk first">
        <p className="eyebrow">Account</p>
        <h1 className="h-hero">Delete your account</h1>
        <p className="sub">You can delete your LyfeX account and the data tied to it at any time. There are two ways.</p>
      </section>
      <section className="blk faq">
        <p className="eyebrow">In the app</p>
        <details open><summary>Delete it yourself, now</summary>
          <p>Open LyfeX. Go to Settings, then Data and privacy. Tap Delete account. Type DELETE and confirm.</p>
          <p>This removes your account and the data we hold for it in the cloud, including synced entries, Coach conversations and uploaded files. It also wipes the app data on that phone. It cannot be undone.</p>
        </details>
        <p className="eyebrow">Without the app</p>
        <details open><summary>Ask us by email</summary>
          <p>If you no longer have the app, write to <a href={mail('Delete my LyfeX account')}>{SUPPORT_EMAIL}</a> from the email address on your account. Put "Delete my LyfeX account" in the subject. We delete the account within 30 days.</p>
        </details>
        <p className="eyebrow">Good to know</p>
        <details open><summary>Subscriptions and the launch list</summary>
          <p>Deleting your account does not cancel a Google Play subscription. Cancel it in Google Play, under Subscriptions.</p>
          <p>If you joined the launch list on this site, write to the same address and we remove your email.</p>
          <p>More on what we hold is in the <a href={PRIVACY_URL}>privacy policy</a>.</p>
        </details>
      </section>
    </Shell>
  )
}

export function Support({ start }: { start: (card: string | null) => void }) {
  return (
    <Shell start={start}>
      <section className="blk first">
        <p className="eyebrow">Support</p>
        <h1 className="h-hero">Help with LyfeX</h1>
        <p className="sub">Write to <a href={mail('LyfeX support')}>{SUPPORT_EMAIL}</a>. Say which email your account uses and what you were doing.</p>
      </section>
      <section className="blk faq">
        <p className="eyebrow">Common asks</p>
        <details open><summary>How do I cancel?</summary><p>In Google Play, under Subscriptions.</p></details>
        <details open><summary>How do I delete my account?</summary><p>In the app, go to Settings, then Data and privacy, then Delete account. Or see <a href="#/delete-account">how to delete your account</a>.</p></details>
        <details open><summary>How do I leave the launch list?</summary><p>Write to the address above and we remove your email.</p></details>
        <details open><summary>Where are the legal pages?</summary><p><a href={PRIVACY_URL}>Privacy policy</a> and <a href={TERMS_URL}>Terms of service</a>.</p></details>
      </section>
    </Shell>
  )
}
