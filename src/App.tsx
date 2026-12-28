import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type PointerEvent } from 'react'

const items = [
  { id: 'forma', category: 'Project', title: 'Forma Studio', detail: 'Visual identity', art: 'forma' },
  { id: 'branding', category: 'Skill', title: 'Brand Identity', detail: 'Strategy & visual systems' },
  { id: 'type', category: 'Skill', title: 'Typography', detail: 'Type & layout' },
  { id: 'digital', category: 'Skill', title: 'Digital Design', detail: 'Interfaces & graphics' },
  { id: 'sola', category: 'Project', title: 'Sola Editorial', detail: 'Art direction', art: 'sola' },
  { id: 'hackathon', category: 'Certificate', title: 'Design Hackathon', detail: 'Certificate of participation' },
] as const

type Item = typeof items[number]
type Category = Item['category']
const filters = ['Overview', 'Projects', 'Skills', 'Certificates'] as const
type Filter = typeof filters[number]
const trackOrder = ['Project', 'Skill', 'Certificate'] as const
const tracks = {
  Project: { label: 'Projects', radiusX: 1, radiusY: 203, width: 'var(--card-width)', dash: '7 7', angles: [210, 24] },
  Skill: { label: 'Skills', radiusX: .84, radiusY: 160, width: '192px', dash: '2 5', angles: [272, 322, 86] },
  Certificate: { label: 'Certificates', radiusX: .67, radiusY: 111, width: '216px', dash: undefined, angles: [148] },
} as const

function trackStyle(category: Category): CSSProperties {
  const track = tracks[category]
  return { '--track-x': track.radiusX, '--track-y': `${track.radiusY}px`, '--track-card-width': track.width } as CSSProperties
}
const designerName = 'Saurab Bhagat'
// Set this to the portrait asset URL when it is ready.
const portrait = { src: '', alt: `Portrait of ${designerName}` }

// The ribbon is built from a twisted surface and lit in 3D, then rendered as SVG.
type Vector = [number, number, number]
function ribbonPoint(t: number, u: number): Vector {
  const radius = 1.02 + .13 * Math.cos(2 * t + .5) + u * Math.cos(t / 2 + .6)
  const x = radius * Math.cos(t)
  const y = radius * Math.sin(t)
  const z = .16 * Math.sin(2 * t - .5) + u * Math.sin(t / 2 + .6)
  return [.86 * x - .31 * y + .34 * z, .43 * x + .71 * y - .57 * z, -.066 * x + .63 * y + .75 * z]
}

const ribbon = (() => {
  const faces: { d: string; fill: string; depth: number }[] = []
  const steps = 152
  const strips = 12
  const tau = Math.PI * 2
  const project = ([x, y, z]: Vector) => {
    const scale = 135 / (1 - z * .12)
    return `${(220 + x * scale).toFixed(2)},${(165 - y * scale).toFixed(2)}`
  }
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < strips; j++) {
      const t = i * tau / steps
      const v = -.33 + j * .66 / strips
      const w = v + .66 / strips
      const a = ribbonPoint(t, v)
      const b = ribbonPoint(t + tau / steps, v)
      const c = ribbonPoint(t + tau / steps, w)
      const d = ribbonPoint(t, w)
      const [ax, ay, az] = b.map((n, k) => n - a[k])
      const [bx, by, bz] = d.map((n, k) => n - a[k])
      let nx = ay * bz - az * by
      let ny = az * bx - ax * bz
      let nz = ax * by - ay * bx
      const norm = Math.hypot(nx, ny, nz) * (nz < 0 ? -1 : 1)
      nx /= norm; ny /= norm; nz /= norm
      const light = Math.max(0, -.46 * nx + .48 * ny + .74 * nz)
      const reflection = Math.pow(Math.max(0, -.22 * nx + .32 * ny + .92 * nz), 17)
      const streak = .5 + .5 * Math.cos(7 * nx + 10 * ny + 3 * v)
      const rim = Math.pow(Math.abs((v + w) / .66), 13)
      const shine = Math.min(1, .10 + .53 * light + .29 * reflection + .12 * streak + .16 * rim)
      const fill = `rgb(${Math.round(82 + 173 * shine)},${Math.round(47 + 199 * shine)},${Math.round(13 + 197 * shine * shine)})`
      faces.push({ d: `${project(a)} ${project(b)} ${project(c)} ${project(d)}`, fill, depth: (a[2] + b[2] + c[2] + d[2]) / 4 })
    }
  }
  return faces.sort((a, b) => a.depth - b.depth)
})()

function Ribbon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 440 330" className="h-auto w-full overflow-visible">
      <defs>
        <radialGradient id="ribbon-aura"><stop stopColor="#e8bf64" stopOpacity=".27" /><stop offset="1" stopColor="#e8bf64" stopOpacity="0" /></radialGradient>
        <radialGradient id="ribbon-shadow"><stop stopColor="#9d681d" stopOpacity=".27" /><stop offset="1" stopColor="#9d681d" stopOpacity="0" /></radialGradient>
      </defs>
      <ellipse cx="220" cy="170" rx="215" ry="149" fill="url(#ribbon-aura)" />
      <ellipse cx="226" cy="305" rx="143" ry="17" fill="url(#ribbon-shadow)" />
      {ribbon.map((face) => <polygon key={face.d} points={face.d} fill={face.fill} stroke={face.fill} strokeWidth=".7" strokeLinejoin="round" />)}
    </svg>
  )
}

function HeroVisual() {
  const [imageFailed, setImageFailed] = useState(false)
  return (
    <div className="pointer-events-none relative -my-1 w-full max-w-[415px] sm:my-0 min-[1100px]:absolute min-[1100px]:top-[calc(var(--orbit-y)_-_14px)] min-[1100px]:z-10 min-[1100px]:max-w-[410px] min-[1100px]:-translate-y-1/2">
      {portrait.src && !imageFailed ? (
        <img src={portrait.src} alt={portrait.alt} onError={() => setImageFailed(true)} className="mx-auto aspect-square w-[76%] rounded-full border border-[var(--border)] object-cover shadow-[0_12px_48px_var(--shadow)]" />
      ) : <Ribbon />}
    </div>
  )
}

function ProjectArt({ variant }: { variant: 'forma' | 'sola' }) {
  return variant === 'forma' ? (
    <svg aria-hidden="true" viewBox="0 0 264 112" preserveAspectRatio="xMidYMid slice" className="h-[108px] w-full rounded-[13px] bg-[#29251f]">
      <defs><linearGradient id="forma-bg" x2="1" y2="1"><stop stopColor="#30291f" /><stop offset="1" stopColor="#171610" /></linearGradient></defs>
      <path fill="url(#forma-bg)" d="M0 0h264v112H0z" />
      <g fill="none" stroke="#a78b52" strokeWidth=".6" opacity=".72" transform="translate(196 63) rotate(-22)">
        <circle r="55" /><circle r="44" /><circle r="33" /><ellipse rx="22" ry="55" /><ellipse rx="37" ry="55" /><path d="M-55 0H55M0-55V55" />
      </g>
      <text x="16" y="25" fill="#eee0bb" fontSize="7" letterSpacing="2.7" fontFamily="sans-serif">INDEPENDENT STUDIO</text>
      <text x="15" y="78" fill="#f6e9ce" fontSize="48" fontFamily="Georgia" fontStyle="italic">forma.</text>
    </svg>
  ) : (
    <svg aria-hidden="true" viewBox="0 0 264 112" preserveAspectRatio="xMidYMid slice" className="h-[108px] w-full rounded-[13px] bg-[#e6c797]">
      <defs><linearGradient id="sola-bg" x2="1" y2="1"><stop stopColor="#f2ddbb" /><stop offset="1" stopColor="#c88e4d" /></linearGradient></defs>
      <path fill="url(#sola-bg)" d="M0 0h264v112H0z" />
      <g transform="rotate(-12 165 56)">
        <rect x="128" y="-14" width="91" height="155" fill="#684126" opacity=".25" transform="translate(6 5)" />
        <rect x="128" y="-14" width="91" height="155" fill="#efe1c7" />
        <circle cx="173" cy="61" r="24" fill="#b76a36" />
        <path d="M146 72c16-16 33-16 56 0m-56 6c16-13 33-13 56 0m-56 6c16-10 33-10 56 0" fill="none" stroke="#efe1c7" />
        <text x="143" y="33" fill="#57381e" fontSize="27" letterSpacing="2" fontFamily="Georgia">SOLA</text>
      </g>
      <text x="17" y="92" fill="#56361e" fontSize="8" letterSpacing="2.2" fontFamily="sans-serif">THE SUN ISSUE</text>
    </svg>
  )
}

function OrbitLines({ categories }: { categories: readonly Category[] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden min-[1100px]:block">
      {categories.map((category) => (
        <svg key={category} style={trackStyle(category)} viewBox="0 0 1000 400" preserveAspectRatio="none" className="absolute top-[var(--orbit-y)] left-1/2 h-[calc(var(--track-y)*2)] w-[calc((100%_-_var(--card-width)_-_24px)*var(--track-x))] -translate-1/2 overflow-visible text-[var(--line)]">
          <ellipse cx="500" cy="200" rx="500" ry="200" fill="none" stroke="currentColor" strokeDasharray={tracks[category].dash} vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  )
}

const glass = 'border border-[var(--border)] bg-[var(--glass)] shadow-[0_8px_26px_var(--shadow),inset_0_1px_0_var(--shine)] backdrop-blur-xl'
const navLabel = 'inline-block motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:-translate-y-px motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105 motion-safe:group-active:scale-95'

function PortfolioNav({ filter, dark, onFilter, onToggleTheme }: { filter: Filter; dark: boolean; onFilter: (filter: Filter) => void; onToggleTheme: () => void }) {
  const header = useRef<HTMLElement>(null)
  const slider = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const previousTarget = useRef<string | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [focused, setFocused] = useState<string | null>(null)
  const target = hovered ?? focused ?? filter

  useLayoutEffect(() => {
    const bar = header.current
    const pill = slider.current
    const glassLens = lens.current
    if (!bar || !pill || !glassLens) return
    const buttons = Array.from(bar.querySelectorAll<HTMLButtonElement>('[data-nav-item]'))
    const button = buttons.find((entry) => entry.dataset.navItem === target)
    if (!button) return

    function placeLens() {
      if (!bar || !button || !pill) return
      const bounds = bar.getBoundingClientRect()
      const next = button.getBoundingClientRect()
      pill.style.transform = `translate(${next.left - bounds.left - bar.clientLeft}px, ${next.top - bounds.top - bar.clientTop}px)`
      pill.style.width = `${next.width}px`
      pill.style.height = `${next.height}px`
      pill.style.opacity = '1'
    }

    placeLens()
    const resize = new ResizeObserver(placeLens)
    resize.observe(bar)
    buttons.forEach((entry) => resize.observe(entry))
    const shouldWobble = previousTarget.current !== null && previousTarget.current !== target
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    previousTarget.current = target
    const wobble = shouldWobble ? glassLens.animate([
      { transform: 'scale(1)' },
      { transform: 'scale(1.16, .88)', offset: .33 },
      { transform: 'scale(.97, 1.06)', offset: .7 },
      { transform: 'scale(1)' },
    ], { duration: 425, easing: 'ease-out' }) : undefined
    return () => { resize.disconnect(); wobble?.cancel() }
  }, [target])

  function navEvents(id: string) {
    return {
      'data-nav-item': id,
      onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => {
        if (event.pointerType === 'mouse') setHovered(id)
      },
      onFocus: (event: FocusEvent<HTMLButtonElement>) => {
        if (event.currentTarget.matches(':focus-visible')) {
          setHovered(null)
          setFocused(id)
        }
      },
      onBlur: () => setFocused(null),
    }
  }

  return (
    <header ref={header} onPointerLeave={() => setHovered(null)} className={`relative z-10 isolate grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 rounded-[28px] p-2 sm:px-3 md:grid-cols-[1fr_auto_1fr] ${glass}`}>
      <div ref={slider} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 opacity-0 motion-safe:transition-[transform,width,height] motion-safe:duration-[390ms] motion-safe:ease-[cubic-bezier(.2,.78,.25,1)]">
        <div ref={lens} className="size-full rounded-full border border-[var(--border)] bg-linear-to-b from-[var(--shine)] to-[var(--tint)] shadow-[inset_0_1px_1px_var(--shine),0_4px_12px_var(--shadow)]" />
      </div>
      <button {...navEvents('brand')} type="button" onClick={() => onFilter('Overview')} className="group relative z-10 flex min-h-11 w-fit cursor-pointer items-center rounded-full px-2.5 text-left">
        <span className={`text-sm font-bold tracking-[.12em] uppercase ${navLabel}`}>{designerName}<span className="text-[var(--gold)]">.</span></span>
      </button>
      <nav aria-label="Portfolio sections" className="relative z-10 col-span-2 row-start-2 flex flex-wrap justify-center gap-x-1 md:col-span-1 md:col-start-2 md:row-start-1">
        {filters.map((value) => (
          <button key={value} {...navEvents(value)} type="button" onClick={() => onFilter(value)} aria-pressed={filter === value} className={`group min-h-11 cursor-pointer rounded-full px-2.5 text-sm font-medium transition-colors sm:px-4 ${filter === value ? 'text-[var(--gold)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'}`}>
            <span className={navLabel}>{value}</span>
          </button>
        ))}
      </nav>
      <button {...navEvents('theme')} type="button" onClick={onToggleTheme} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} className="group relative z-10 col-start-2 row-start-1 flex min-h-11 cursor-pointer items-center justify-self-end rounded-full border border-[var(--border)] px-3 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)] md:col-start-3">
        <span className={navLabel}>{dark ? 'Light mode' : 'Dark mode'}</span>
      </button>
    </header>
  )
}

function OrbitCard({ item, angle, index, active, onClick, onHoverChange }: { item: Item; angle: number; index: number; active: boolean; onClick: () => void; onHoverChange: (hovered: boolean) => void }) {
  return (
    <div data-orbit-card data-active={active} style={{ ...trackStyle(item.category), '--phase': `${angle}deg`, '--entry-delay': `${index * 55}ms` } as CSSProperties} className="orbit-card relative motion-safe:max-[1099px]:animate-[card-enter_.42s_ease-out_var(--entry-delay)_both] min-[1100px]:absolute min-[1100px]:w-[var(--track-card-width)] min-[1100px]:-translate-1/2 min-[1100px]:has-[:focus-visible]:z-20 min-[1100px]:data-[active=true]:z-20 min-[1100px]:motion-safe:animate-[orbit-turn_22s_linear_infinite]">
      <button
        type="button"
        onClick={onClick}
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') onHoverChange(true) }}
        onPointerLeave={(event) => { if (event.pointerType === 'mouse') onHoverChange(false) }}
        aria-haspopup="dialog"
        aria-expanded={active}
        className={`relative block w-full cursor-pointer rounded-[20px] text-left transition-[border-color,scale] hover:border-[var(--gold-mark)] motion-safe:active:scale-[.97] ${glass} ${active ? 'ring-2 ring-[var(--gold-mark)] motion-safe:animate-[orbit-pop_.29s_ease-out]' : ''} ${'art' in item ? 'p-2.5' : 'px-5 py-4 min-[1100px]:px-3.5'}`}
      >
        {'art' in item && <ProjectArt variant={item.art} />}
        <span className={`block ${'art' in item ? 'px-1.5 pt-2.5 pb-1' : ''}`}>
          <span className="block text-[12px] font-semibold tracking-[.14em] text-[var(--gold)] uppercase">{item.category}</span>
          <span className="mt-0.5 block text-[15px] leading-tight font-semibold">{item.title}</span>
          <span className="mt-0.5 block text-sm leading-snug text-[var(--muted)]">{item.detail}</span>
        </span>
      </button>
    </div>
  )
}

function DetailSheet({ item, copy, onSave, onClose }: { item: Item; copy: string; onSave: (text: string) => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [draft, setDraft] = useState(copy)
  const [editing, setEditing] = useState(false)
  useEffect(() => {
    const node = dialog.current
    node?.showModal()
    return () => node?.close()
  }, [])

  return (
    <dialog ref={dialog} aria-labelledby="sheet-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }} className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[90dvh] w-full max-w-[660px] origin-bottom overflow-y-auto rounded-t-[28px] border border-[var(--border)] border-t-[var(--gold-mark)] bg-[var(--surface)] p-0 text-[var(--ink)] shadow-2xl backdrop:bg-black/45 backdrop:backdrop-blur-[3px] motion-safe:animate-[sheet-up_.36s_ease-out] motion-safe:backdrop:animate-[sheet-backdrop_.32s_ease-out_both]">
      <div className="p-5 sm:p-8">
        <div className="mx-auto mb-5 h-1 w-9 rounded-full bg-[var(--gold-mark)]" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold tracking-[.15em] text-[var(--gold)] uppercase">{item.category} · {item.detail}</p>
            <h2 id="sheet-title" className="mt-1 font-display text-5xl leading-none">{item.title}</h2>
          </div>
          <button autoFocus type="button" onClick={onClose} className="min-h-11 shrink-0 cursor-pointer rounded-full border border-[var(--border)] px-4 text-sm font-medium hover:bg-[var(--tint)]">Close</button>
        </div>
        {'art' in item && <div className="mt-5"><ProjectArt variant={item.art} /></div>}
        {editing ? (
          <form className="mt-5" onSubmit={(event) => { event.preventDefault(); onSave(draft.trim()); setEditing(false) }}>
            <label htmlFor="description" className="mb-2 block text-sm font-semibold">Your description</label>
            <textarea autoFocus id="description" value={draft} onChange={(event) => setDraft(event.target.value)} rows={4} placeholder="Write about this in your own words…" className="w-full rounded-xl border border-[var(--border)] bg-[var(--tint)] p-3 text-base" />
            <p className="mt-1 text-sm text-[var(--muted)]">Preview edits last until you reload this page.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="submit" className="min-h-11 cursor-pointer rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--surface)]">Save for this preview</button>
              <button type="button" onClick={() => { setDraft(copy); setEditing(false) }} className="min-h-11 cursor-pointer rounded-full border border-[var(--border)] px-5 text-sm font-semibold">Cancel</button>
            </div>
          </form>
        ) : (
          <>
            <p className="mt-5 max-w-prose text-base leading-relaxed whitespace-pre-wrap text-[var(--muted)]">{copy || 'This is a sample entry. Add a description in your own words to make it yours.'}</p>
            <button type="button" onClick={() => setEditing(true)} className="mt-4 min-h-11 cursor-pointer rounded-full border border-[var(--border)] px-5 text-sm font-semibold text-[var(--gold)] hover:bg-[var(--tint)]">{copy ? 'Edit description' : 'Add your description'}</button>
          </>
        )}
      </div>
    </dialog>
  )
}

export default function App() {
  const [dark, setDark] = useState(false)
  const [filter, setFilter] = useState<Filter>('Overview')
  const [selected, setSelected] = useState<Item | null>(null)
  const [descriptions, setDescriptions] = useState<Record<string, string>>({})
  const cards = useRef<HTMLDivElement>(null)
  const cardHovered = useRef(false)
  const visibleTracks = trackOrder.filter((category) => filter === 'Overview' || tracks[category].label === filter)

  function updateOrbitSpeed(slow: boolean) {
    cardHovered.current = slow
    for (const animation of cards.current?.getAnimations({ subtree: true }) ?? []) {
      if ('animationName' in animation && animation.animationName === 'orbit-turn') {
        animation.updatePlaybackRate(slow ? 0.5 : 1)
      }
    }
  }

  function explore() {
    setFilter('Projects')
    if (window.innerWidth < 1100) {
      cards.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
    }
    cards.current?.focus({ preventScroll: true })
  }

  return (
    <div data-theme={dark ? 'dark' : 'light'} className="min-h-screen bg-[var(--page)] text-[var(--ink)] transition-colors">
      <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-8 sm:pt-6 lg:px-12 xl:px-16">
        <PortfolioNav filter={filter} dark={dark} onFilter={setFilter} onToggleTheme={() => setDark((current) => !current)} />

        <main
          onAnimationStart={(event) => { if (event.animationName === 'orbit-turn' && cardHovered.current && cards.current?.querySelector('[data-orbit-card] > button:hover')) updateOrbitSpeed(true) }}
          className="relative isolate mt-4 [--card-width:222px] [--orbit-y:490px] min-[1350px]:[--card-width:240px]"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_49%,var(--glow),transparent_65%)]" />
          <OrbitLines categories={visibleTracks} />
          <section aria-labelledby="hero-title" className="relative mx-auto flex max-w-[570px] flex-col items-center px-1 pt-8 text-center sm:pt-11 min-[1100px]:min-h-[890px] min-[1100px]:pt-[40px]">
            <p className="text-sm font-semibold tracking-[.19em] text-[var(--gold)] uppercase">The graphic design portfolio</p>
            <h1 id="hero-title" className="mt-3 font-display text-[clamp(3.15rem,7vw,6.1rem)] leading-[.92] tracking-[-.055em]">Design in <em className="font-normal text-[var(--gold)]">Orbit.</em></h1>
            <p className="mt-4 max-w-[330px] text-[15px] leading-relaxed text-[var(--muted)]">A small universe of visual identities, thoughtful typography, and digital design.</p>
            <HeroVisual />
            <div className="flex flex-col items-center gap-2 min-[1100px]:absolute min-[1100px]:bottom-5">
              <button type="button" onClick={explore} className="min-h-11 cursor-pointer rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--surface)] shadow-[0_5px_12px_var(--shadow)] transition-opacity hover:opacity-85">Explore projects</button>
              <span className="text-sm text-[var(--muted)]">Tap any card to find out more</span>
            </div>
          </section>

          <div ref={cards} tabIndex={-1} aria-label={filter === 'Overview' ? 'Portfolio cards' : filter} data-paused={!!selected} className="relative mt-7 grid scroll-mt-4 grid-cols-1 items-start gap-3 sm:grid-cols-2 min-[1100px]:static min-[1100px]:mt-0 min-[1100px]:[&:has(:focus-visible)_[data-orbit-card]]:[animation-play-state:paused] min-[1100px]:[&[data-paused=true]_[data-orbit-card]]:[animation-play-state:paused]">
            {visibleTracks.map((category) => (
              <section key={category} aria-label={tracks[category].label} className="contents">
                <h2 className="col-span-full mt-2 text-sm font-semibold tracking-[.14em] text-[var(--gold)] uppercase min-[1100px]:hidden">{tracks[category].label}</h2>
                {items.filter((item) => item.category === category).map((item, index, group) => {
                  const angle = filter === 'Overview' ? tracks[category].angles[index] : 200 + index * 360 / group.length
                  return <OrbitCard key={`${filter}-${item.id}`} item={item} angle={angle} index={index} active={selected?.id === item.id} onClick={() => setSelected(item)} onHoverChange={updateOrbitSpeed} />
                })}
              </section>
            ))}
          </div>
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-[var(--border)] py-5 text-sm text-[var(--muted)] min-[1100px]:mt-0">
          <span>© {new Date().getFullYear()} {designerName} <span aria-hidden="true" className="mx-1 text-[var(--gold)]">/</span> Graphic Design</span>
          <ul aria-label="Orbit tracks" className="hidden flex-wrap items-center gap-x-4 gap-y-2 min-[1100px]:flex">
            {visibleTracks.map((category) => (
              <li key={category} className="flex items-center gap-2">
                <svg aria-hidden="true" width="26" height="8" className="text-[var(--gold)]"><path d="M0 4h26" stroke="currentColor" strokeDasharray={tracks[category].dash} /></svg>
                {tracks[category].label}
              </li>
            ))}
          </ul>
          <span>Portfolio preview</span>
        </footer>
      </div>
      {selected && <DetailSheet key={selected.id} item={selected} copy={descriptions[selected.id] ?? ''} onClose={() => setSelected(null)} onSave={(text) => setDescriptions((current) => ({ ...current, [selected.id]: text }))} />}
    </div>
  )
}
