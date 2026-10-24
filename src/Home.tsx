import { useState } from 'react'
import { Lockup } from './components/Lockup'
import { FAQ, GOALS, PURPOSE, STEPS, STORE_TITLE, TAGLINE, TIERS, type HomeGoal } from './content'
import type { GoalId } from './quiz/data'

interface Props {
  start: (mode: 'cards' | 'goal', goal: GoalId | null) => void
}

export function Home({ start }: Props) {
  const [goal, setGoal] = useState<HomeGoal>(GOALS[0])
  return (
    <>
      <div className="lx-backdrop">
        <header className="nav"><div className="wrap"><div className="nav-in">
          <a className="lockup" href="#top" aria-label="LyfeX home"><img alt="" src="./crest.svg" /><span>LYFE<span className="x">X</span></span></a>
          <nav className="links" aria-label="Sections"><a href="#how">Method</a><a href="#plans">Pricing</a><a href="#about">About</a></nav>
          <button className="lx-outline gel-sm" type="button" onClick={() => start('cards', null)}>Get my plan</button>
        </div></div></header>

        <div className="wrap">
          <section className="hero" id="top">
            <div>
              <p className="eyebrow">Android health coach</p>
              <h1 className="h-hero"><span className="acc">{goal.h}</span> One thing at a time.</h1>
              <p className="sub">Pick a goal. LyfeX builds the training and the food, then tells you the one next thing.</p>
              <p className="goals-label">Pick a goal</p>
              <div className="goals" role="group" aria-label="Goal">
                {GOALS.map((g) => (
                  <button key={g.id} className="goal" type="button" aria-pressed={g.id === goal.id} onClick={() => setGoal(g)}>{g.b}</button>
                ))}
              </div>
              <div className="reply">
                <p>{goal.r}</p>
                {goal.c && <p className="cite">{goal.c}</p>}
                <div className="cta-row">
                  <button className="lx-gel" type="button" onClick={() => start('goal', goal.id)}>Get my plan</button>
                  <button className="lx-outline" type="button" onClick={() => start('cards', null)}>Not sure? Answer a few questions</button>
                </div>
                <div className="proof">Free to start. Android first. Works with Health Connect.</div>
              </div>
            </div>
            <div className="phone" aria-hidden="true"><div className="screen">
              <div className="t">{goal.b}</div>
              <div className="lx-card"><div className="t">The one thing</div><p className="big">{goal.n}</p><div className="meta">Example. Checked Monday</div></div>
              <div className="row2">
                <div className="lx-card mini"><div className="t">Readiness</div><div className="num">76</div></div>
                <div className="lx-card mini"><div className="t">Week</div><div className="num">3 of 4</div></div>
              </div>
              <div className="lx-card mini"><div className="t">Monday verdict</div><div className="meta" style={{ marginTop: 6 }}>Example</div></div>
              <div className="tab"><i /><i /><img alt="" src="./crest.svg" /><i /><i /></div>
            </div></div>
          </section>
        </div>
      </div>

      <div className="wrap">
        <section className="blk" id="how">
          <p className="eyebrow">How it works</p>
          <h2 className="h2">Three steps. Then one thing a week.</h2>
          <div className="steps">
            {STEPS.map((s) => <div key={s.b} className="step"><b>{s.b}</b><span>{s.s}</span></div>)}
          </div>
        </section>

        <section className="blk" id="plans">
          <p className="eyebrow">Plans</p>
          <h2 className="h2">Works. Adapts. Proves.</h2>
          <div className="tiers">
            {TIERS.map((t) => (
              <div key={t.n} className="lx-card tier">
                {t.badge && <span className="badge">{t.badge}</span>}
                <div className="word">{t.word}</div>
                <div className="name">{t.n}</div>
                <div className="line">{t.l}</div>
                <div className="price">{t.p}</div>
                <div className="pm">{t.pm}{t.save && <>, <span className="save">{t.save}</span></>}{t.alt && <><br />{t.alt}</>}</div>
              </div>
            ))}
          </div>
          <p className="terms">Yearly plans start with a free month. Monthly plans start with 7 free days. Google Play emails you a reminder before any trial ends. Cancel in Google Play, under Subscriptions.</p>
        </section>

        <section className="blk two" id="about">
          <div className="priv">
            <p className="eyebrow">Privacy</p>
            <h2 className="h2">Your records live on your phone first.</h2>
            <p>Logs, labs and weigh-ins are saved on your phone. A backup syncs to your account so you can restore it on a new phone. We do not sell your health data. When you ask the Coach, your message and a summary of recent data go through our server to an AI provider.</p>
            <p className="proof"><a href="https://westinreast.github.io/lyfexprivacy/">Privacy policy</a></p>
          </div>
          <div className="fdr">
            <p className="eyebrow">Why LyfeX</p>
            <p className="why">{PURPOSE}</p>
            <div style={{ height: 18 }} />
            <p className="eyebrow">Founder</p>
            <h2 className="h2">Made by Westin East.</h2>
            <p>One person, no investors. Your targets start from published formulas, such as Mifflin-St Jeor.</p>
          </div>
        </section>

        <section className="blk faq">
          <p className="eyebrow">Questions</p>
          {FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </section>

        <section className="final">
          <h2 className="h2">{TAGLINE} Start free.</h2>
          <button className="lx-gel" type="button" onClick={() => start('cards', null)}>Get my plan</button>
        </section>

        <footer className="ft">
          <div className="top">
            <div>
              <Lockup />
              <div className="tag">{TAGLINE}</div>
            </div>
            <div className="fl">
              <a href="#how">Method</a><a href="#plans">Pricing</a><a href="#about">About</a>
              <a href="mailto:westinreast@lyfex.ai">Support</a>
            </div>
          </div>
          <div>Coming to Google Play: {STORE_TITLE}</div>
          <div>LyfeX is not a medical device and does not diagnose, treat, cure or prevent any condition. Talk to a healthcare professional for medical advice.</div>
          <div>LyfeX by Westin East. © 2026 Vitalshield Solutions LLC dba LyfeX.</div>
          <div className="legal"><a href="https://westinreast.github.io/lyfexprivacy/">Privacy</a><a href="https://westinreast.github.io/lyfexprivacy/terms.html">Terms</a></div>
        </footer>
      </div>
    </>
  )
}
