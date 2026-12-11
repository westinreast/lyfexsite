import { Footer, Nav } from './components/Chrome'
import { Plans } from './components/Plans'
import { FAQ } from './content'

export function Pricing({ start }: { start: (card: string | null) => void }) {
  return (
    <div className="lx-backdrop page">
      <Nav onQuiz={() => start(null)} />
      <div className="wrap">
        <section className="blk first">
          <p className="eyebrow">Plans</p>
          <h1 className="h-hero">Works. Adapts. Proves.</h1>
          <p className="sub">Start free. The numbers from the quiz are free in every plan. You subscribe inside the app, through Google Play.</p>
          <Plans />
          <div className="cta-row" style={{ marginTop: 18 }}><button className="lx-gel" type="button" onClick={() => start(null)}>Get my numbers first</button></div>
        </section>
        <section className="blk faq">
          <p className="eyebrow">Questions</p>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>
        <Footer />
      </div>
    </div>
  )
}
