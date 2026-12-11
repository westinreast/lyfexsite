import { CARDS } from '../quiz/data'

/** Question 1, on the home page. Tapping an answer opens the quiz on the next screen. */
export function QuizCard({ start }: { start: (card: string) => void }) {
  return (
    <div className="lx-card qcard" id="quiz">
      <p className="qz-eb">Question 1 of 6</p>
      <div className="qz-prog" aria-hidden="true"><i className="on" /><i /><i /><i /><i /><i /></div>
      <h2 className="qz-t">Which sounds most like you?</h2>
      <div className="qz-opts">
        {CARDS.map((c) => (
          <button key={c.id} className={`qo chk${c.id === 'S' || c.id === 'L' ? ' quiet' : ''}`} type="button" aria-pressed="false" onClick={() => start(c.id)}>
            <i className="dot" aria-hidden="true" /><span>{c.t}</span>
          </button>
        ))}
      </div>
      <p className="qsmall">Pick one to start. Takes about a minute.</p>
    </div>
  )
}
