import { useEffect, useRef, useState } from 'react'
import { Footer, Nav } from './components/Chrome'
import { Plans } from './components/Plans'
import { QuizCard } from './components/QuizCard'
import { Shot } from './components/Shots'
import { FAQ, HERO, PHASE, PRIVACY_URL, PURPOSE, SECTIONS, STEPS, TAGLINE, THREE } from './content'

export function Home({ start }: { start: (card: string | null) => void }) {
  const toQuiz = () => document.getElementById('quiz')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  // The quiz is the call to action: the bar's quiz button waits until it has scrolled away.
  const quiz = useRef<HTMLDivElement>(null)
  const [quizInView, setQuizInView] = useState(true)
  useEffect(() => {
    if (!quiz.current) return
    const io = new IntersectionObserver(([e]) => setQuizInView(e.isIntersecting), { rootMargin: '-70px 0px 0px 0px' })
    io.observe(quiz.current)
    return () => io.disconnect()
  }, [])
  return (
    <>
      <div className="lx-backdrop">
        <Nav onQuiz={toQuiz} home hideQuiz={quizInView} />
        <div className="wrap">
          <section className="hero" id="top">
            <div className="hero-top">
              <h1 className="h-hero">{HERO.a}<span className="acc">{HERO.b}</span></h1>
            </div>
            <div className="hero-quiz" ref={quiz}>
              <QuizCard start={start} />
              <p className="proof calc-link"><a href={`${import.meta.env.BASE_URL}macro-calculator/`}>Just want the numbers? Use the calculator</a></p>
              <p className="proof">{HERO.small}</p>
            </div>
            <Shot id="patterns" className="hero-shot" />
          </section>
        </div>
      </div>

      <div className="wrap">
        <section className="blk after">
          <div>
            <p className="eyebrow">{SECTIONS.afterEyebrow}</p>
            <h2 className="h2">{SECTIONS.afterHead}</h2>
            <p className="sub flat">{SECTIONS.afterSub}</p>
          </div>
          <div className="cluster"><Shot id="pace" /><Shot id="ready" className="mid" /><Shot id="coach" /></div>
        </section>

        <section className="blk">
          <p className="eyebrow">{SECTIONS.doesEyebrow}</p>
          <h2 className="h2">{SECTIONS.doesHead}</h2>
          <div className="three">
            {THREE.map((t) => (
              <div key={t.n} className="lx-card th">
                <Shot id={t.img} className="crop" card />
                <p className="eyebrow">{t.n}</p>
                <p className="thx">{t.t}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="blk">
          <div className="lx-card strip">
            <div><div className="strip-t">Start with your numbers.</div><div className="qsmall">Six questions. Calories and macros on this page.</div></div>
            <button className="lx-gel" type="button" onClick={toQuiz}>Take the quiz</button>
          </div>
        </section>

        <section className="blk" id="how">
          <p className="eyebrow">{SECTIONS.howEyebrow}</p>
          <h2 className="h2">{SECTIONS.howHead}</h2>
          <div className="steps">
            {STEPS.map((s) => <div key={s.b} className="step"><span className="n">{s.n}</span><b>{s.b}</b><span>{s.s}</span></div>)}
          </div>
          <p className="proof"><a href={`${import.meta.env.BASE_URL}macro-calculator/`}>Or use the calorie and macro calculator</a></p>
        </section>

        <section className="blk" id="plans">
          <p className="eyebrow">Plans</p>
          <h2 className="h2">Works. Adapts. Proves.</h2>
          <Plans />
          <p className="proof"><a href={`${import.meta.env.BASE_URL}pricing/`}>Pricing page</a></p>
        </section>

        <section className="blk two" id="about">
          <div className="priv">
            <p className="eyebrow">Privacy</p>
            <h2 className="h2">Your records live on your phone first.</h2>
            <p>Logs, labs and weigh-ins are saved on your phone. A backup syncs to your account so you can restore it on a new phone. We do not sell your health data. When you ask the Coach, your message and a summary of recent data go through our server to an AI provider.</p>
            <p className="proof"><a href={PRIVACY_URL}>Privacy policy</a></p>
          </div>
          <div className="fdr">
            <p className="eyebrow">Why LyfeX</p>
            <p className="why">{PURPOSE}</p>
            <div style={{ height: 18 }} />
            <p className="eyebrow">Founder</p>
            <h2 className="h2">Made by Westin East.</h2>
            <p>One person, no investors. Your goals start from published formulas, such as Mifflin-St Jeor.</p>
          </div>
        </section>

        <section className="blk faq">
          <p className="eyebrow">Questions</p>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>

        <section className="final">
          <h2 className="h2">{TAGLINE} Find out free.</h2>
          <button className="lx-gel" type="button" onClick={toQuiz}>Take the quiz</button>
          <p className="proof" style={{ marginTop: 14 }}>{PHASE.homeProof}</p>
        </section>
        <Footer home />
      </div>
    </>
  )
}
