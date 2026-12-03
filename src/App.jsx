import { lazy, Suspense, useEffect, useState } from "react"
import { motion, AnimatePresence, useScroll } from "framer-motion"
// Lazy-loaded: three.js is the heaviest dependency, so defer it off the critical
// path for a faster first paint (better LCP / Core Web Vitals → better SEO).
const Vinyl3D = lazy(() => import("./components/Vinyl3D.jsx"))
import Intro from "./components/Intro.jsx"
import { Obj, BflyMark } from "./components/Scatter.jsx"
import NowPlaying from "./components/NowPlaying.jsx"
import Playlists from "./components/Playlists.jsx"
import Timeline from "./components/Timeline.jsx"
import Passions from "./components/Passions.jsx"
import RisingBubbles from "./components/RisingBubbles.jsx"
import ToolboxPills from "./components/ToolboxPills.jsx"
import DiscoMode, { DISCO_EVENT } from "./components/DiscoMode.jsx"
import Terminal from "./components/Terminal.jsx"
import CVSheet from "./components/CVSheet.jsx"
import { useTopArtists } from "./hooks/useTopArtists.js"

const reveal = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 }
}

const CREDITS = [
  [
    "A1",
    "Engineering & Automation",
    "A developer first. I write code to remove manual security work, and build small internal tools that people actually use."
  ],
  [
    "A2",
    "Platform Security",
    "The platform itself: CI/CD pipeline security, branch protection, and cloud infrastructure (AWS, Azure) written as code, so issues get caught before anything ships."
  ],
  [
    "A3",
    "Identity & Access",
    "Who can access what: SSO, onboarding/offboarding, and regular access reviews, automated as much as possible so it stays correct on its own."
  ],
  ["A4", "Detection & Response", "Monitoring and alerts so we see problems early, plus runbooks so incidents get handled calmly and the same way every time."],
  [
    "A5",
    "Internal Security",
    "The everyday basics: devices, workspace, and people, kept solid."
  ],
  [
    "A6",
    "AI Security",
    "Testing our AI tools and integrations for weaknesses, and writing simple rules for using them safely."
  ]
]

const PRINCIPLES = [
  [
    "01 · Plan first",
    "Write it down before you build it",
    "Every build starts with a written plan: what we're solving and what done looks like. I use AI to help me think it through, then I write code from that."
  ],
  [
    "02 · Start from the problem",
    "Not from the tool",
    "I build from the problem and what it actually needs, not from whatever tool or trend is new."
  ],
  [
    "03 · Keep it clean",
    "Security built in, no shortcuts",
    "Clear code with security built in from the start. Pragmatic, never sloppy."
  ],
  ["04 · Keep learning", "Get a bit better every week", "I keep looking for better ways to work, with AI and without, and practice them as I go."]
]

// The toolbox, kept deliberately separate from the expertise above. The tools
// serve the problem, they aren't the point: multilingual by habit, mainly Go.
const STACK = ["Go", "TypeScript", "Python", "Bash", "Terraform", "AWS", "Azure", "Docker", "Kubernetes", "Helm", "ArgoCD", "kubectl", "Grafana"]

// The road so far, told as life steps, not a feature list. Each point is a
// chapter (a job, a move); the things built fold in as that chapter's
// highlights. Tomorro copy is deliberately generalized, no internal
// architecture, dates, or vendor specifics beyond what Cédric's public
// LinkedIn already names; Qonto copy is from the public CV. Tomorro
// highlight groups read reverse-chronologically (Security first, Foundations
// last) on the page AND in the printed CV; Qonto groups are ordered by
// DevSecOps relevance, keep those orderings when adding entries. The printed
// CV keeps the group order but reverses each group's items (see CVSheet) so
// every section reads latest-first in print, the page ordering below stays
// untouched.
const MILESTONES = [
  {
    id: "qonto-it",
    step: "01",
    year: "2020",
    org: "Qonto",
    role: "IT Technician",
    period: "2020-2022",
    note: "Joined at 18",
    title: "Where it started",
    blurb:
      "Joined Qonto at 18 as an IT technician. I set up accounts and laptops for new hires and automated the onboarding so it barely needed me. That's where I learned to build things.",
    highlights: [
      "Automated onboarding and offboarding, keeping up with 20–40 new hires every two weeks",
      "Handled joiner/mover/leaver requests and wrote the runbooks that kept them consistent",
      "Managed SSO and app access, with regular reviews to remove access people no longer need",
      "Set up a standard, secure laptop configuration (MDM) for every device",
      "Wrote how-to guides so people could fix common problems themselves",
      "Wrote incident playbooks so problems got handled the same way every time",
      "Trained and mentored new joiners on IT ops"
    ],
    education: [
      { school: "Lycée Richelieu", degree: "Bac STI2D · SIN", years: "2018-2020" },
      { school: "H3 Hitema", degree: "BTS SIO · Software Solutions & Apps", years: "2020-2022" }
    ],
    // NOTE: best-guess from known taste, replace with Cédric's real 2020–2022 picks.
    soundtrack: ["ABBA, always", "Electro & house", "Festival pop", "Late-night radio"]
  },
  {
    id: "qonto-sec",
    step: "02",
    year: "2022",
    org: "Qonto",
    role: "Security Engineer",
    period: "2022-2026",
    note: "The pivot",
    title: "Stepped into security",
    blurb:
      "Moved from IT into security. Four years working across cloud, access, CI/CD, monitoring and devices, and helping the product and infra teams with security questions every week.",
    highlightGroups: [
      {
        group: "Platform security",
        items: [
          "Added security checks to CI/CD across hundreds of repos: branch protection and gates that stop unsafe changes",
          "Locked down GitHub Actions so only approved, pinned versions can run",
          "Wrote AWS infrastructure in Terraform, giving each part only the access it needs",
          "Got every developer signing their commits",
          "Added tests that validate logging configs before deploy",
          "Built a tool that tracks all our TLS certificates and warns before any expire",
          "Found and removed sensitive data (passwords, tokens) from logs",
          "Moved security alerts into one error-tracking tool so nothing gets missed",
          "Helped move Kubernetes apps to Helm charts"
        ]
      },
      {
        group: "IAM",
        items: [
          "Built an internal tool giving external users (auditors, contractors) the right access to our apps, 1,000+ accounts managed",
          "Automated onboarding/offboarding so access is granted and removed without manual steps",
          "Connected internal tools to SSO via SAML/SCIM"
        ]
      },
      {
        group: "Endpoint security",
        items: [
          "Replaced the VPN with zero-trust network access (ZTNA)",
          "Ran EDR on all devices and handled the alerts",
          "Brought 1,500+ devices up to the company security standard"
        ]
      },
      {
        group: "Security compliance",
        items: [
          "Checked our SaaS and AI tools for exposed sensitive data and locked down what I found",
          "Automated access-control checks so issues surface faster"
        ]
      }
    ],
    tags: ["Go", "Terraform", "Python", "AWS", "Kubernetes"],
    education: [
      { school: "Sup de Vinci", degree: "BSc · Computer Software Engineering", years: "2022-2024" },
      {
        school: "Sup de Vinci",
        degree: "MSc · Software Engineering, DevOps & Cloud",
        years: "2024-2026",
        link: "https://www.francecompetences.fr/recherche/rncp/40165/"
      }
    ],
    // NOTE: best-guess from known taste, replace with Cédric's real 2022–2026 picks.
    soundtrack: ["Techno, deeper", "ABBA", "Folk turns", "The “when we…” sets"]
  },
  {
    id: "tomorro",
    step: "03",
    year: "2026",
    org: "Tomorro",
    role: "IT & Security",
    period: "Feb 2026 - Nov 2026",
    note: "Founding",
    title: "Building from zero",
    blurb:
      "Joined Tomorro to set up IT and security from scratch: the systems, the processes, the habits. My first time building a whole function on my own.",
    highlightGroups: [
      {
        group: "Security",
        items: [
          "Set up CI that logs into AWS without stored passwords (OIDC), with minimal permissions per job",
          "Automated security tasks as serverless AWS functions, all defined in Terraform",
          "Tested our AI features for weaknesses (prompt injection, jailbreaks) with PyRIT, garak and promptfoo",
          "Found and fixed security issues in our internal apps",
          "Set up access controls and ran company-wide access reviews",
          "Automated employee onboarding/offboarding and provisioning",
          "Kept runbooks up to date so tasks stay documented and repeatable",
          "Kept ISO 27001 audits passing (tracked in Vanta) with the evidence to show for it",
          "Part of the team that re-earned Tomorro's ISO 27001 certification"
        ]
      },
      {
        group: "Foundations",
        items: [
          "Set up a supplier for buying IT equipment",
          "Standardized laptops with one secure baseline, enforced via MDM",
          "Ran EDR on all company Macs and handled the alerts",
          "Automated the device inventory so every laptop is tracked",
          "Started the IT/security team from zero: workspace, runbooks, and a help knowledge base",
          "Put all internal apps behind SSO, with SCIM provisioning",
          "Set up a ticketing system for IT requests",
          "Set a simple weekly rhythm for the team's work"
        ]
      }
    ],
    tags: ["Terraform", "AWS", "TypeScript", "Python", "Google Workspace", "MDM/EDR"],
    education: [
      {
        school: "Sup de Vinci",
        degree: "MSc · Software Engineering, DevOps & Cloud",
        years: "2024-2026",
        link: "https://www.francecompetences.fr/recherche/rncp/40165/"
      }
    ],
    // Real, from stats.fm, `soundtrack` = last ~6 months, `constants` = all-time.
    soundtrack: ["Fred again..", "Chance Peña", "Harry Styles", "nimino", "ODESZA"],
    constants: ["Montell Fish", "Fred again..", "Burna Boy", "The 1975", "Brent Faiyaz"]
  }
]

const TRACKS = [
  "when we're on the edge of tomorrow",
  "when I became myself",
  "when we reach the stars",
  "when we adventure one day",
  "when we see flowers bloom",
  "when we dream at night",
  "when we start a new beginning",
  "when we fly",
  "when we energize in euphoric addiction"
]

const REST = [
  ["In motion", ["The mountains", "Trail days", "Climbing", "Running", "Surf", "Skate & bike", "Snow", "Lake days", "The next trip"]],
  [
    "At the table",
    [
      "Wine, always",
      "Cocktails & mixology",
      "Apéro · gin · rhum",
      "Coffee, properly",
      "Good bread & pastries",
      "Japanese & Korean",
      "Filipino adobo",
      "Wine bars",
      "Dinners with friends & family"
    ]
  ],
  [
    "Tuned in",
    [
      "Phil Odd",
      "Techno",
      "ABBA, unironically",
      "DJ sets",
      "Live shows",
      "The next playlist",
      "Discovering new tech",
      "Markets & IPOs",
      "Finance & investing"
    ]
  ]
]

const TICKER = [
  "Plan first",
  "Start from the problem",
  "Keep it clean",
  "Keep learning",
  "Build things that last",
  "Stay grounded",
  "Curate the sound",
  "Build + defend"
]

// Spotify (no backend, live listening data comes from stats.fm).
// SPOTIFY_PROFILE: the full profile URL (open.spotify.com/user/<id>).
// PLAYLISTS[].id: the part after /playlist/ in a playlist's share URL.
// Empty values render nothing (no broken players / dead links).
const SPOTIFY_PROFILE = "https://open.spotify.com/user/cedric.gautier"
const PLAYLISTS = [
  { title: "when we're on the edge of tomorrow", id: "" },
  { title: "when I became myself", id: "" },
  { title: "when we reach the stars", id: "" }
]

const HERO_CONTOURS = [
  "M0,90 C220,40 430,150 640,95 S1010,30 1200,95",
  "M0,170 C240,115 440,225 660,170 S1030,110 1200,175",
  "M0,255 C220,200 450,310 660,255 S1040,195 1200,260",
  "M0,345 C240,290 430,400 650,345 S1020,285 1200,350",
  "M0,435 C220,380 450,495 660,440 S1040,380 1200,445",
  "M0,525 C240,470 430,585 650,530 S1020,470 1200,535"
]

const prefersReducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

export default function App() {
  const [showIntro, setShowIntro] = useState(true)
  const [entering, setEntering] = useState(false)
  const [clock, setClock] = useState("--:--")
  const { scrollYProgress } = useScroll()
  const topArtists = useTopArtists()

  useEffect(() => {
    document.body.classList.toggle("locked", showIntro)
  }, [showIntro])

  // The intro plays itself, a short title sequence, then it dissolves into the
  // page. No button, no music (browser autoplay policy blocks sound without a
  // gesture anyway; music starts only when the visitor hits play).
  useEffect(() => {
    if (prefersReducedMotion()) {
      setShowIntro(false)
      return
    }
    const toExit = setTimeout(() => setEntering(true), 2600)
    const toDone = setTimeout(() => setShowIntro(false), 3900)
    return () => {
      clearTimeout(toExit)
      clearTimeout(toDone)
    }
  }, [])

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" }))
    tick()
    const id = setInterval(tick, 15000)
    return () => clearInterval(id)
  }, [])

  // Let an impatient visitor skip the title sequence.
  const skipIntro = () => {
    if (entering) return
    setEntering(true)
    setTimeout(() => setShowIntro(false), 700)
  }

  return (
    <>
      <div className="grain" />
      <motion.div className="progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <DiscoMode />
      <Terminal />
      <CVSheet credits={CREDITS} milestones={MILESTONES} stack={STACK} />

      <div className="topchips">
        <button className="chip-cv" onClick={() => window.print()} title="Save as PDF from the print dialog">
          Download CV ↓
        </button>
        <a className="chip-chat" href="https://calendar.app.google/Ms5TShbKUfKJw7yt5" target="_blank" rel="noopener noreferrer">
          Let’s chat
        </a>
      </div>
      <AnimatePresence>{showIntro && <Intro entering={entering} onSkip={skipIntro} />}</AnimatePresence>

      {/* HERO */}
      <header className="hero">
        <svg className="contours" viewBox="0 0 1200 600" preserveAspectRatio="none" aria-hidden="true">
          {HERO_CONTOURS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </svg>
        <Obj icon="headphones" style={{ top: "15%", left: "3%" }} rot={-8} delay={0.2} />
        <Obj icon="mountain" style={{ bottom: "14%", left: "6%" }} rot={6} delay={0.6} />
        <Obj icon="note" am style={{ bottom: "10%", right: "5%" }} rot={10} delay={1.1} />
        <Obj icon="butterfly" style={{ top: "20%", right: "8%" }} rot={-6} delay={0.4} />
        <div className="wrap">
          <div className="hero-meta">
            <span>Cat. № CG-07</span>
            <span>Paris · {clock}</span>
            <span className="rpm-secret" onClick={() => window.dispatchEvent(new Event(DISCO_EVENT))} title="▲▲▼▼◄►◄► b a">
              33⅓ rpm
            </span>
          </div>
          <div className="hero-grid">
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 70, damping: 14, delay: 0.15 }}
            >
              <p className="eyebrow">Platform Security Engineer · Builder · Curator</p>
              <h1 className="name">
                Cédric
                <br />
                <em>Gautier</em>
              </h1>
              <p className="tagline">
                I try to build things that <b>last</b>, secure systems by day, and the soundtrack to go with them.
              </p>
              <div className="scrollcue">
                <span className="ln" /> Now playing
              </div>
            </motion.div>
            <Suspense fallback={null}>
              <Vinyl3D playing />
            </Suspense>
          </div>
        </div>
      </header>

      {/* TICKER */}
      <div className="ticker" aria-hidden="true">
        <motion.div className="row" animate={{ x: ["0%", "-50%"] }} transition={{ duration: 30, repeat: Infinity, ease: "linear" }}>
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i}>{t}</span>
          ))}
        </motion.div>
      </div>

      {/* THESIS */}
      <section className="thesis">
        <Obj icon="coffee" am style={{ top: "8%", right: "6%" }} rot={-10} delay={0.4} />
        <Obj icon="pick" style={{ bottom: "6%", left: "2%" }} rot={8} delay={1.3} />
        <div className="wrap">
          <div className="thesis-grid">
            <motion.figure className="thesis-photo" {...reveal} transition={{ duration: 0.8, delay: 0.15 }}>
              <img
                src={`${import.meta.env.BASE_URL}me-and-the-mountain.jpeg`}
                alt="Cédric outdoors with green mountains rising behind, a mountain on the horizon."
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.parentElement.style.display = "none"
                }}
              />
            </motion.figure>
            <div className="thesis-copy">
              <motion.p {...reveal} transition={{ duration: 0.8 }}>
                I like having a project in progress, music in my ears, and a mountain on the horizon. I make things and try to make them well, so
                they last.
              </motion.p>
              <motion.p className="sig" {...reveal} transition={{ duration: 0.8, delay: 0.1 }}>
               Paris · French &amp; Filipino · one project at a time, finished before the next
              </motion.p>
            </div>
          </div>
        </div>
      </section>

      {/* SIDE A */}
      <section className="pad">
        <div className="wrap">
          <motion.div className="sidetag" {...reveal} transition={{ duration: 0.7 }}>
            <span className="k">Side A: The Craft</span>
            <span className="bar" />
          </motion.div>
          <motion.p className="lead" {...reveal} transition={{ duration: 0.7 }}>
            I <em>take systems apart</em>, then rebuild from scratch what’s needed.
          </motion.p>
          <motion.p className="craft-note" {...reveal} transition={{ duration: 0.7 }}>
            <span className="y">Yellow team</span>: I take systems apart and rebuild from scratch what's needed, finishing one project before
            starting the next.
          </motion.p>

          <div className="credits">
            {CREDITS.map(([no, h, p], i) => (
              <motion.div className="credit" key={no} {...reveal} transition={{ duration: 0.6, delay: (i % 2) * 0.08 }}>
                <span className="no">{no}</span>
                <div>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.aside className="sleeve" {...reveal} transition={{ duration: 0.6 }}>
            <div className="sleeve-head">
              <span className="sleeve-tag">Toolbox</span>
              <span className="sleeve-bar" />
              <span className="sleeve-sub">what I build with</span>
            </div>
            <p className="sleeve-quote">
              Go was my main tool at Qonto, but I&rsquo;m happy to use whatever fits the job. With AI I can pick up new tools quickly.
            </p>
            <ToolboxPills items={STACK} />
          </motion.aside>

          <div className="method">
            <div className="method-head">
              <div>
                <motion.p className="eyebrow" {...reveal} transition={{ duration: 0.7 }}>
                  Ways of working
                </motion.p>
                <motion.p className="lead" {...reveal} transition={{ duration: 0.7 }}>
                  I work with AI, but <em>plans come first</em>.
                </motion.p>
              </div>
              <motion.p className="intro-p" {...reveal} transition={{ duration: 0.7 }}>
                I use AI tools in my daily work and keep learning how to use them well, but the basics haven’t changed.{" "}
                <b>Every build still starts with a written plan.</b>
              </motion.p>
            </div>
            <div className="principles">
              {PRINCIPLES.map(([pl, h, p], i) => (
                <motion.div className="principle" key={pl} {...reveal} transition={{ duration: 0.6, delay: (i % 2) * 0.08 }}>
                  <span className="pl">{pl}</span>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </motion.div>
              ))}
            </div>
          </div>

          <Timeline milestones={MILESTONES} initialId="tomorro" live={topArtists} />

          <motion.div className="ethos" {...reveal} transition={{ duration: 0.8 }}>
            <p>“I’d rather build one thing properly than ten things quickly.”</p>
          </motion.div>
        </div>
      </section>

      {/* SIDE B */}
      <section className="pad dark">
        <RisingBubbles />
        <BflyMark className="bfly-watermark" style={{ top: "4%", right: "-6%", width: "min(540px,58vw)", color: "var(--amber)", opacity: 0.08 }} />
        <Obj icon="butterfly" am style={{ top: "12%", left: "5%" }} rot={8} delay={0.5} />
        <Obj icon="sun" style={{ top: "6%", right: "5%" }} rot={-6} delay={0.3} />
        <Obj icon="surf" style={{ top: "40%", left: "2%" }} rot={10} delay={1} />
        <Obj icon="martini" am style={{ top: "64%", left: "3%" }} rot={-6} delay={1.9} />
        <Obj icon="wine" am style={{ bottom: "9%", right: "6%" }} rot={-8} delay={0.7} />
        <Obj icon="pineapple" style={{ bottom: "20%", left: "4%" }} rot={6} delay={1.6} />
        <div className="wrap">
          <motion.div className="sidetag" {...reveal} transition={{ duration: 0.7 }}>
            <span className="k">Side B: The Human</span>
            <span className="bar" />
          </motion.div>
          <motion.p className="lead" {...reveal} transition={{ duration: 0.7 }}>
            And who I am when the <em>laptop closes</em>.
          </motion.p>

          <div className="music">
            <motion.div {...reveal} transition={{ duration: 0.7 }}>
              <p className="blocklabel">In the studio</p>
              <figure className="studio-photo">
                <img
                  src={`${import.meta.env.BASE_URL}me-dj.jpeg`}
                  alt="Cédric behind the decks, mid-set."
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.parentElement.style.display = "none"
                  }}
                />
              </figure>
              <ul className="gear">
                <li>
                  <span className="g">Pioneer DDJ-FLX4</span>
                  <span className="t">decks</span>
                </li>
                <li>
                  <span className="g">Acoustic guitar</span>
                  <span className="t">six strings</span>
                </li>
                <li>
                  <span className="g">Techno → folk</span>
                  <span className="t">range</span>
                </li>
              </ul>
            </motion.div>

            <motion.div className="tracklist" {...reveal} transition={{ duration: 0.7 }}>
              <p className="th">Curated: the “when we…” series</p>
              <p className="sub">Playlists I keep adding to, one chapter at a time.</p>
              {TRACKS.map((t, i) => (
                <div className="track" key={i}>
                  <span className="tn">{String(i + 1).padStart(2, "0")}</span>
                  <span className="nm">{t}</span>
                </div>
              ))}
            </motion.div>
          </div>

          <Playlists items={PLAYLISTS} reveal={{ ...reveal, transition: { duration: 0.7 } }} />

          <motion.div className="nowspin" {...reveal} transition={{ duration: 0.7 }}>
            <p className="np">Now spinning lately</p>
            <NowPlaying />
            {SPOTIFY_PROFILE && (
              <a className="spotify-follow" href={SPOTIFY_PROFILE} target="_blank" rel="noopener noreferrer">
                Follow on Spotify ↗
              </a>
            )}
          </motion.div>

          <Passions groups={REST} />

          <motion.p className="roots" {...reveal} transition={{ duration: 0.8 }}>
            What I love most: <b>dinners with friends</b>. I bring my culture to the table, paired with a nice bottle of wine I selected
            myself, from whites to reds, and I finish with a cocktail I mixed myself. Just good chats and time with the people around me.
          </motion.p>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="foot">
        <svg className="contours" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,80 C240,40 440,130 660,85 S1030,35 1200,90" />
          <path d="M0,170 C220,120 450,215 660,170 S1040,115 1200,175" />
          <path d="M0,260 C240,210 430,310 650,260 S1020,205 1200,265" />
          <path d="M0,350 C220,300 450,400 660,350 S1040,300 1200,355" />
        </svg>
        <Obj icon="vinyl" style={{ top: "14%", left: "4%" }} rot={8} delay={0.5} />
        <Obj icon="butterfly" am style={{ top: "46%", right: "9%" }} rot={-8} delay={1.5} />
        <Obj icon="pineapple" am style={{ bottom: "22%", right: "5%" }} rot={-10} delay={1.2} />
        <div className="wrap">
          <motion.p className="eyebrow" {...reveal} transition={{ duration: 0.7 }}>
            Find me
          </motion.p>
          <motion.h2 className="big" {...reveal} transition={{ duration: 0.7 }}>
            Let’s build something that <em>lasts</em>.
          </motion.h2>
          <motion.div className="cta-row" {...reveal} transition={{ duration: 0.7 }}>
            <a className="cta-primary" href="https://calendar.app.google/Ms5TShbKUfKJw7yt5" target="_blank" rel="noopener noreferrer">
              Let’s chat ↗
            </a>
            <span className="cta-or">or</span>
            <a className="cta-email" href="mailto:cedricgautier07@gmail.com">
              email me
            </a>
            <span className="cta-or">or</span>
            <button className="cta-cv" onClick={() => window.print()} title="Save as PDF from the print dialog">
              download CV ↓
            </button>
          </motion.div>
          <motion.p className="status" {...reveal} transition={{ duration: 0.7 }}>
            <span className="dot" /> Based in Paris · open to building
          </motion.p>
          <motion.div className="links" {...reveal} transition={{ duration: 0.7 }}>
            <a href="https://www.linkedin.com/in/cedricgautier" target="_blank" rel="noopener noreferrer">
              LinkedIn
            </a>
            <a href="https://www.instagram.com/gautier.cedric/" target="_blank" rel="noopener noreferrer">
              Instagram
            </a>
            <a href={SPOTIFY_PROFILE} target="_blank" rel="noopener noreferrer">
              Spotify
            </a>
            <a href="https://github.com/cedricgautier" target="_blank" rel="noopener noreferrer">
              GitHub
            </a>
            <a href="https://www.youtube.com/playlist?list=PL22iEbtV9pVIURt20I1lA5DrZt9bhyKv9" target="_blank" rel="noopener noreferrer">
              My gems · live music
            </a>
            <a href="https://linktr.ee/cedricgautier" target="_blank" rel="noopener noreferrer">
              All links
            </a>
          </motion.div>
          <div className="colophon">
            <span>© {new Date().getFullYear()} Cédric Gautier</span>
            <span>Built to last · Paris</span>
          </div>
        </div>
      </footer>
    </>
  )
}
