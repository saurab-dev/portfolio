import { useEffect, useRef, useState } from 'react'

type IconName = 'spark' | 'pen' | 'type' | 'layers' | 'award' | 'arrow' | 'down' | 'moon' | 'sun' | 'close'

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    spark: <path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z" />,
    pen: <><path d="m12 3 8 8-3 8-8 2-6-6 2-8 7-4Z" /><path d="m3 21 8-8m3-3a2 2 0 1 1-3 3 2 2 0 0 1 3-3Z" /></>,
    type: <><path d="m3 19 6-14 6 14M5 14h8m3-3h5m-2.5 0v8" /></>,
    layers: <><path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" /></>,
    award: <><circle cx="12" cy="9" r="5.5" /><path d="m8 13-2 8 6-3 6 3-2-8m-6-4 1.5 1.5L14 8" /></>,
    arrow: <path d="M6 18 18 6M8 6h10v10" />,
    down: <path d="M12 4v15m-6-6 6 6 6-6" />,
    moon: <path d="M20.5 15A8.5 8.5 0 0 1 9 3.5 8.6 8.6 0 1 0 20.5 15Z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
  }
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

const items = [
  { id: 'forma', category: 'Project', title: 'Forma Studio', detail: 'Visual identity', art: 'forma' },
  { id: 'branding', category: 'Skill', title: 'Brand Identity', detail: 'Strategy & visual systems', icon: 'pen' },
  { id: 'type', category: 'Skill', title: 'Typography', detail: 'Type & layout', icon: 'type' },
  { id: 'digital', category: 'Skill', title: 'Digital Design', detail: 'Interfaces & graphics', icon: 'layers' },
  { id: 'sola', category: 'Project', title: 'Sola Editorial', detail: 'Art direction', art: 'sola' },
  { id: 'hackathon', category: 'Certificate', title: 'Design Hackathon', detail: 'Certificate of participation', icon: 'award' },
] as const

type Item = typeof items[number]
const filters = ['Overview', 'Projects', 'Skills', 'Certificates'] as const
type Filter = typeof filters[number]
const categories = { Projects: 'Project', Skills: 'Skill', Certificates: 'Certificate' } as const
const slots = [
  'min-[1100px]:left-[5%] min-[1100px]:top-[112px]',
  'min-[1100px]:left-0 min-[1100px]:top-[339px]',
  'min-[1100px]:left-[10%] min-[1100px]:top-[497px]',
  'min-[1100px]:right-[6%] min-[1100px]:top-[109px]',
  'min-[1100px]:right-0 min-[1100px]:top-[263px]',
  'min-[1100px]:right-[7%] min-[1100px]:top-[495px]',
]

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
      <g fill="none" stroke="#b98829" strokeWidth="1">
        <path d="M367 54v18m-9-9h18M69 227v14m-7-7h14M102 70v8m-4-4h8" />
        <circle cx="377" cy="207" r="2" /><circle cx="61" cy="127" r="2" />
      </g>
    </svg>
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

function OrbitLines() {
  return (
    <svg aria-hidden="true" viewBox="0 0 1240 660" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden size-full text-[var(--line)] min-[1100px]:block">
      <g fill="none" stroke="currentColor">
        <ellipse cx="620" cy="344" rx="545" ry="177" transform="rotate(-10 620 344)" strokeDasharray="3 7" />
        <ellipse cx="620" cy="344" rx="511" ry="190" transform="rotate(12 620 344)" strokeDasharray="3 7" />
        <ellipse cx="620" cy="345" rx="352" ry="237" strokeDasharray="2 8" />
      </g>
      <g fill="var(--gold-mark)">
        <circle cx="353" cy="180" r="3" /><circle cx="374" cy="522" r="3.5" /><circle cx="884" cy="187" r="3" /><circle cx="878" cy="501" r="3.5" /><circle cx="1055" cy="215" r="2.5" /><circle cx="201" cy="462" r="2.5" />
        <path d="M314 258h15m-7.5-7.5v15M920 434h16m-8-8v16M443 94h10m-5-5v10M792 569h10m-5-5v10" stroke="var(--gold-mark)" />
      </g>
    </svg>
  )
}

const glass = 'border border-[var(--border)] bg-[var(--glass)] shadow-[0_8px_26px_var(--shadow),inset_0_1px_0_var(--shine)] backdrop-blur-xl'

function OrbitCard({ item, slot, onClick }: { item: Item; slot: number; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-haspopup="dialog" className={`group relative w-full cursor-pointer rounded-[20px] text-left transition hover:-translate-y-1 hover:border-[var(--gold-mark)] min-[1100px]:absolute min-[1100px]:w-[242px] min-[1350px]:w-[260px] ${glass} ${slots[slot]} ${'art' in item ? 'p-2.5' : 'p-3.5'}`}>
      {'art' in item && <ProjectArt variant={item.art} />}
      <span className={`flex items-center gap-3 ${'art' in item ? 'px-1.5 pt-2.5 pb-1' : ''}`}>
        {'icon' in item && <span className="grid size-11 shrink-0 place-items-center rounded-[12px] border border-[var(--border)] bg-[var(--tint)] text-[var(--gold)]"><Icon name={item.icon} /></span>}
        <span className="min-w-0 flex-1">
          <span className="block text-[12px] font-semibold tracking-[.14em] text-[var(--gold)] uppercase">{item.category}</span>
          <span className="mt-0.5 block text-[15px] leading-tight font-semibold">{item.title}</span>
          <span className="mt-0.5 block text-sm leading-snug text-[var(--muted)]">{item.detail}</span>
        </span>
        <span className="self-start rounded-full p-1.5 text-[var(--gold)] transition group-hover:bg-[var(--tint)]"><Icon name="arrow" size={15} /></span>
      </span>
    </button>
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
    <dialog ref={dialog} aria-labelledby="sheet-title" onCancel={onClose} onClick={(event) => { if (event.target === event.currentTarget) onClose() }} className="fixed inset-x-0 top-auto bottom-0 m-0 mx-auto max-h-[90dvh] w-full max-w-[660px] animate-[sheet-up_.3s_ease-out] overflow-y-auto rounded-t-[28px] border border-[var(--border)] bg-[var(--surface)] p-0 text-[var(--ink)] shadow-2xl backdrop:bg-black/45 backdrop:backdrop-blur-[3px]">
      <div className="p-5 sm:p-8">
        <div className="mx-auto mb-5 h-1 w-9 rounded-full bg-[var(--line)]" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold tracking-[.15em] text-[var(--gold)] uppercase">{item.category} · {item.detail}</p>
            <h2 id="sheet-title" className="mt-1 font-display text-5xl leading-none">{item.title}</h2>
          </div>
          <button autoFocus type="button" onClick={onClose} aria-label="Close details" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-[var(--border)] hover:bg-[var(--tint)]"><Icon name="close" /></button>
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
  const visible = filter === 'Overview' ? items : items.filter((item) => item.category === categories[filter])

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
        <header className={`relative z-10 grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 rounded-[28px] p-2 sm:px-3 md:grid-cols-[1fr_auto_1fr] ${glass}`}>
          <button type="button" onClick={() => setFilter('Overview')} className="flex min-h-11 w-fit cursor-pointer items-center gap-2.5 rounded-full px-1.5 text-left">
            <span className="grid size-9 place-items-center rounded-full border border-[var(--border)] bg-[var(--tint)] text-[var(--gold)]"><Icon name="spark" size={18} /></span>
            <span className="text-sm font-bold tracking-[.12em] uppercase">Your Name<span className="text-[var(--gold)]">.</span></span>
          </button>
          <nav aria-label="Portfolio sections" className="col-span-2 row-start-2 flex flex-wrap justify-center gap-x-1 md:col-span-1 md:col-start-2 md:row-start-1">
            {filters.map((value) => <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={`min-h-11 cursor-pointer rounded-full px-2.5 text-sm font-medium transition sm:px-4 ${filter === value ? 'bg-[var(--tint)] text-[var(--gold)]' : 'text-[var(--muted)] hover:bg-[var(--tint)]'}`}>{value}</button>)}
          </nav>
          <button type="button" onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'} className="col-start-2 row-start-1 flex min-h-11 cursor-pointer items-center gap-2 justify-self-end rounded-full border border-[var(--border)] px-3 text-sm font-medium text-[var(--muted)] hover:bg-[var(--tint)] md:col-start-3">
            <Icon name={dark ? 'sun' : 'moon'} size={17} /><span>{dark ? 'Light' : 'Dark'}</span>
          </button>
        </header>

        <main className="relative isolate mt-4 min-[1100px]:min-h-[660px]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_49%,var(--glow),transparent_65%)]" />
          <OrbitLines />
          <section aria-labelledby="hero-title" className="relative mx-auto flex max-w-[570px] flex-col items-center px-1 pt-8 text-center sm:pt-11 min-[1100px]:pt-[49px]">
            <p className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[.23em] text-[var(--gold)] uppercase"><Icon name="spark" size={13} /> The graphic design portfolio</p>
            <h1 id="hero-title" className="mt-3 font-display text-[clamp(3.15rem,7vw,6.1rem)] leading-[.92] tracking-[-.055em]">Design in <em className="font-normal text-[var(--gold)]">Orbit.</em></h1>
            <p className="mt-4 max-w-[330px] text-[15px] leading-relaxed text-[var(--muted)]">A small universe of visual identities, thoughtful typography, and digital design.</p>
            <div className="pointer-events-none -my-1 w-full max-w-[415px] sm:my-0"><Ribbon /></div>
            <button type="button" onClick={explore} className="z-10 inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--surface)] shadow-[0_5px_12px_var(--shadow)] transition hover:-translate-y-0.5">Explore projects <Icon name="down" size={16} /></button>
            <span className="mt-3 text-sm text-[var(--muted)]">Tap any card to find out more</span>
          </section>

          <div ref={cards} tabIndex={-1} aria-label={filter === 'Overview' ? 'Portfolio cards' : filter} className="relative mt-7 grid scroll-mt-4 grid-cols-1 items-start gap-3 sm:grid-cols-2 min-[1100px]:static min-[1100px]:mt-0">
            {visible.map((item, index) => {
              const slot = filter === 'Overview' ? index : visible.length === 1 ? 4 : [0, 4, 2][index]
              return <OrbitCard key={item.id} item={item} slot={slot} onClick={() => setSelected(item)} />
            })}
          </div>
        </main>

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-[var(--border)] py-5 text-sm text-[var(--muted)] min-[1100px]:mt-0">
          <span>© {new Date().getFullYear()} Your Name <span aria-hidden="true" className="mx-1 text-[var(--gold)]">/</span> Graphic Design</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {[['Projects', 'bg-[var(--gold-mark)]'], ['Skills', 'bg-[var(--gold)]'], ['Certificates', 'border border-[var(--gold)]']].map(([label, color]) => (
              <span key={label} className="flex items-center gap-1.5"><span aria-hidden="true" className={`size-2 rounded-full ${color}`} />{label}</span>
            ))}
          </div>
          <span className="flex items-center gap-2"><Icon name="spark" size={13} /> Portfolio preview</span>
        </footer>
      </div>
      {selected && <DetailSheet key={selected.id} item={selected} copy={descriptions[selected.id] ?? ''} onClose={() => setSelected(null)} onSave={(text) => setDescriptions((current) => ({ ...current, [selected.id]: text }))} />}
    </div>
  )
}
