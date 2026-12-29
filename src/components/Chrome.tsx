import { Lockup } from './Lockup'
import { Menu } from './Menu'
import { PHASE, PRIVACY_URL, TAGLINE, TERMS_URL } from '../content'

const BASE = import.meta.env.BASE_URL
/** Set by the build once a post is published. */
const BLOG = !!import.meta.env.VITE_BLOG_LIVE
/** Home sections: a plain anchor on the home page, the home page's address from anywhere else. */
const section = (home: boolean, id: string) => (home ? `#${id}` : `${BASE}#${id}`)

export function Nav({ onQuiz, home = false, hideQuiz = false }: { onQuiz: () => void; home?: boolean; hideQuiz?: boolean }) {
  return (
    <header className="nav"><div className="wrap"><div className="nav-in">
      <a className="lockup" href={BASE} aria-label="LyfeX home"><img alt="" src={`${import.meta.env.BASE_URL}crest.svg`} /><span>LYFE<span className="x">X</span></span></a>
      <nav className="links" aria-label="Sections"><a href={section(home, 'how')}>Method</a><a href={`${BASE}macro-calculator/`}>Calculator</a><a href={`${BASE}pricing/`}>Pricing</a>{BLOG && <a href={`${BASE}blog/`}>Blog</a>}<a href={section(home, 'about')}>About</a></nav>
      <button className="lx-outline gel-sm" type="button" style={hideQuiz ? { visibility: 'hidden' } : undefined} onClick={onQuiz}>Take the quiz</button>
      <Menu links={[
        [`${BASE}macro-calculator/`, 'Macro calculator'], [section(home, 'how'), 'Method'], [`${BASE}pricing/`, 'Pricing'],
        ...(BLOG ? [[`${BASE}blog/`, 'Blog'] as [string, string]] : []), [section(home, 'about'), 'About'], [`${BASE}support/`, 'Support'],
      ]} />
    </div></div></header>
  )
}

export function Footer({ home = false }: { home?: boolean }) {
  return (
    <footer className="ft">
      <div className="top">
        <div><Lockup /><div className="tag">{TAGLINE}</div></div>
        <div className="fl">
          <a href={section(home, 'how')}>Method</a><a href={`${BASE}macro-calculator/`}>Calculator</a><a href={`${BASE}pricing/`}>Pricing</a><a href={section(home, 'about')}>About</a>
          {BLOG && <a href={`${BASE}blog/`}>Blog</a>}
          <a href={`${BASE}support/`}>Support</a><a href="#/delete-account">Delete account</a>
          <a href={PRIVACY_URL}>Privacy</a><a href={TERMS_URL}>Terms</a>
        </div>
      </div>
      <div>{PHASE.footerStore}</div>
      <div>LyfeX is not a medical device and does not diagnose, treat, cure or prevent any condition. Talk to a healthcare professional for medical advice.</div>
      <div>LyfeX by Westin East. © 2026 Vitalshield Solutions LLC dba LyfeX.</div>
    </footer>
  )
}
