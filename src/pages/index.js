import React, { useEffect, useRef, useState } from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useIsBrowser from '@docusaurus/useIsBrowser';
import { useColorMode } from '@docusaurus/theme-common';
import Footer from '@theme/Footer';
import Mark from '../components/Mark';
import Header from '../components/Header';
import { CAPTIONS } from '../captions';
import { Wave, useDraw } from '../components/Drawn';
import { Note, useTerms } from '../components/Terms';
import Code from '../components/Code';
import ThemeSwitch from '../components/ThemeSwitch';
import './index.css';

// Landing page, book style (design: "APM Website Redesign", Gruvbox palette + Literata).
// Three parts: cover, overview, getting started. Layout lives in ./index.css; the book style it shares with
// other book pages, the palette, fonts and the header/footer/switch parts in src/css/custom.css and src/components.
// Everything random (mark, waves) is drawn after mount from one seed, so SSR output stays deterministic.

// The cover text, the overview lead and the overview-planning, -manager, -workers, -user and -state captions are mirrored in the APM repo's README Overview; change both together.
// Short description for search engines and link previews.
const DESCRIPTION = 'APM is a spec-driven multi-agent framework for AI-assisted software engineering, with planning documents, separate agent conversations, and involvement you choose.';
// Definitions for the cover's terms: key -> definition (the note shows it without repeating the term).
const DEFS = {
  decay: 'The longer the conversation and the more context accumulates, the less reliably the LLM recalls earlier decisions and instructions, and the less consistently it reasons about them.',
  pressure: 'Every call to the LLM resends the whole conversation. Each call costs more than the last and brings the conversation closer to the context window\'s limit, where the platform must cut or summarise it.',
  friction: 'Human–computer interaction research places friction at chosen points in an interface, as pauses that invite reflection. APM lets you choose where and how such points occur, from code reviews and manual testing to writing parts of the code yourself.',
};
const CAPTION = CAPTIONS.overview; // shared with the docs (src/captions.js)
// Overview parts, in figure order (Figure 2..6): key = diagram variant (overview-<key>-<theme>.svg). Captions: src/captions.js.
// A no-break space ties each caption's last two words, so no line ends on a lone word (Safari before 26 ignores text-wrap: pretty).
const PARTS = Object.fromEntries(['planning', 'manager', 'workers', 'state', 'user'].map((k) => [k, CAPTIONS[`overview-${k}`].replace(/ (\S+)$/, '\u00a0$1')]));

// The cover's bottom is above 40% of the viewport: the theme switch slides away.
function useAway() {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const cover = document.querySelector('.cover');
    const on = () => setAway(cover.getBoundingClientRect().bottom < window.innerHeight * 0.4);
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, []);
  return away;
}

// Stacked diagram variants that cross-fade; the active term (useTerms) picks its variant and caption.
// Touch screens (any-hover: none) get the portrait phone diagrams. Images render only in the browser: the
// theme in their URLs is unknown at build time.
function Overview() {
  const { active, ref: lead, props } = useTerms();
  const { colorMode } = useColorMode();
  const dir = useBaseUrl('/img/diagrams/overview');
  const svg = (variant = '') => `${dir}${variant}-${colorMode}.svg`; // overview[-<variant>]-<theme>.svg
  const isBrowser = useIsBrowser();
  const term = (part, text) => <button type="button" className="term" {...props(part)}>{text}</button>;
  const keys = Object.keys(PARTS);
  return (
    <div>
      <p className="lead" ref={lead}>
        An APM session starts with a conversation where you and a {term('planning', 'Planner')} decide what to build and how.
        Afterwards, in a new conversation, a {term('manager', 'Manager')} coordinates the work, using its own subagents or separate {term('workers', 'Worker')} conversations.
        The {term('state', 'session\'s state')} lives in shared files that outlast any conversation. Throughout, {term('user', 'you')} choose how you take part.
      </p>
      <figure className="plate">
        <div className="plate-images">
          {isBrowser && <picture style={{ opacity: active ? 0 : 1 }}>
            <source media="(any-hover: none)" srcSet={svg('-phone')} />
            <img src={svg()} alt="APM overview: the Planner, the Manager, and Workers, with the user and shared files" />
          </picture>}
          {isBrowser && keys.map((k) => (
            <picture key={k} style={{ opacity: active === k ? 1 : 0 }}>
              <source media="(any-hover: none)" srcSet={svg(`-phone-${k}`)} />
              <img src={svg(`-${k}`)} alt="" aria-hidden="true" />
            </picture>
          ))}
        </div>
        <figcaption aria-live="polite">
          <em>Figure {active ? keys.indexOf(active) + 2 : 1}.</em> {active ? PARTS[active] : CAPTION}
          {!active && <><span className="hover-only"> Point at an underlined term to see its part.</span><span className="touch-only-inline"> Tap an underlined term to see its part.</span></>}
        </figcaption>
      </figure>
      <p className="more">The <Link to="/docs/introduction">documentation</Link> covers the workflow and the framework's design in full.</p>
    </div>
  );
}

// Cover text with its two problems and its closing term as italic terms (useTerms). Their
// definitions show in a note line below, which keeps its height when empty (nothing shifts) and keeps
// the last definition while fading out.
function Cover({ draw }) {
  const { active, ref, props } = useTerms();
  const last = useRef('decay');
  if (active) last.current = active;
  const term = (key, text) => <button type="button" className="term" aria-controls="cover-note" {...props(key)}>{text}</button>;
  return (
    <div ref={ref}>
      <p>
        APM is an open-source framework for AI-assisted software development. As an agent&apos;s conversation grows, its LLM
        suffers from {term('decay', <em>context decay</em>)} and <span className="nobr">{term('pressure', <em>context pressure</em>)}.</span> APM counters the first by recording the project&apos;s intent in planning documents, and the second by
        splitting the work among agents in separate conversations.
      </p>
      <p>
        The workflow is flexible. You can let the agents carry
        most of the work, or step in wherever and however you see fit, as {term('friction', <em>productive friction</em>)} that helps you keep authority over, and
        understanding of, the software being built.
      </p>
      <Note id="cover-note" active={!!active} wave={draw?.note}>{DEFS[last.current]}</Note>
    </div>
  );
}

function GettingStarted() {
  const [target, setTarget] = useState('agents');
  const assistants = useBaseUrl('/img/assistants/');
  return (
    <>
      <div className="steps hover-only">
        <h3>1. Install the CLI</h3>
        <p>Requires Node.js 18.17+ (18.x) or 20.5+.</p>
        <Code>npm install -g agentic-pm</Code>
        <h3>2. Initialise your project</h3>
        <p>Choose an installation target, then run its command in your project directory:</p>
        <div className="install-targets" role="group" aria-label="Installation target">
          <button type="button" aria-pressed={target === 'agents'} onClick={() => setTarget('agents')}>
            <span className="target-icons" aria-hidden="true">
              {['codex', 'opencode'].map((name) => (
                <span className={`target-icon${name === 'codex' ? ' target-icon-codex' : ''}`} key={name}>
                  <img className="target-icon-light" src={`${assistants}${name}-light.svg`} alt="" />
                  <img className="target-icon-dark" src={`${assistants}${name}-dark.svg`} alt="" />
                </span>
              ))}
              <img className="target-icon" src={`${assistants}antigravity.png`} alt="" />
              <svg className="target-icon target-more" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
            </span>
            <span>Any agent that uses <code>.agents/</code> and <code>AGENTS.md</code></span>
          </button>
          <button type="button" aria-pressed={target === 'claude'} onClick={() => setTarget('claude')}>
            <span className="target-icons" aria-hidden="true"><img className="target-icon" src={`${assistants}claude.svg`} alt="" /></span>
            <span>Claude Code</span>
          </button>
        </div>
        <Code key={target}>{`apm init -a ${target}`}</Code>
        <h3>3. Start the Planner</h3>
        <p>Open a new chat in your assistant, start the Planner and describe what you want to build or change.</p>
        <p>For example, in Claude Code:</p>
        <Code>/apm-1-initiate-planner Plan the Jira ticket I owe.</Code>
        <p>Follow the full walkthrough in <Link to="/docs/getting-started">Getting Started</Link>.</p>
      </div>
      <div className="steps touch-only">
        <p>APM runs inside your AI assistant. From your terminal, install the <code>agentic-pm</code> CLI and run <code>apm init</code> in your project directory.</p>
        <p>Then open a new chat in your assistant and start the Planner with <code>apm-1-initiate-planner</code>.</p>
        <p>For the full walkthrough, see <Link to="/docs/getting-started">Getting Started</Link>.</p>
      </div>
    </>
  );
}

export default function Home() {
  const draw = useDraw('home');
  const away = useAway();
  return (
    <Layout description={DESCRIPTION} noFooter>
      <div className="landing-page book">
        <Header seed={draw?.seed} home />

        <section className="cover wrap">
          <div className="cover-body">
            <div>
              <h1>Agentic Project Management</h1>
              <p className="subtitle">A Spec-Driven Multi-Agent Framework for AI-Assisted Software Engineering</p>
            </div>
            <div className="cover-mark">{draw && <Mark seed={draw.seed} size={144} intro />}</div>
            <Cover draw={draw} />
          </div>
          <Wave w={draw?.wave(0)} />
        </section>

        <section className="wrap">
          <div className="grid2">
            <h2 className="label">Overview</h2>
            <Overview />
          </div>
          <Wave w={draw?.wave(1)} />
        </section>

        <section className="wrap">
          <div className="grid2">
            <h2 className="label">Getting started</h2>
            <GettingStarted />
          </div>
        </section>

        <Footer />
        <ThemeSwitch away={away} toTop />
      </div>
    </Layout>
  );
}
