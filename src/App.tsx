import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Check,
  Globe,
  MagnifyingGlass,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Timer,
  Trash,
  Truck,
  X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n.ts'

/* ---------- data ---------- */

type Colorway = { id: string; upper: string; sole: string; accent: string; lace: string }
type Product = {
  id: string
  brand: string
  price: number
  rating: number
  reviews: number
  outSizes: number[]
  colorways: Colorway[]
}

const SIZES = [40, 41, 42, 43, 44, 45, 46]

const PRODUCTS: Product[] = [
  {
    id: 'voltRunner',
    brand: 'VOLT',
    price: 129,
    rating: 4.8,
    reviews: 214,
    outSizes: [41, 45],
    colorways: [
      { id: 'voltGreen', upper: '#a3e635', sole: '#f4f4f5', accent: '#111113', lace: '#111113' },
      { id: 'shadowBlack', upper: '#27272a', sole: '#a3e635', accent: '#a3e635', lace: '#a3e635' },
      { id: 'crimsonRush', upper: '#dc2626', sole: '#f4f4f5', accent: '#111113', lace: '#f4f4f5' },
    ],
  },
  {
    id: 'airGlide',
    brand: 'STRIDE',
    price: 149,
    rating: 4.9,
    reviews: 186,
    outSizes: [40],
    colorways: [
      { id: 'glacierWhite', upper: '#e4e4e7', sole: '#a3e635', accent: '#65a30d', lace: '#3f3f46' },
      { id: 'voltGreen', upper: '#a3e635', sole: '#18181b', accent: '#f4f4f5', lace: '#18181b' },
      { id: 'midnightNavy', upper: '#1e3a5f', sole: '#f4f4f5', accent: '#a3e635', lace: '#a3e635' },
    ],
  },
  {
    id: 'courtClassic',
    brand: 'HERITAGE',
    price: 99,
    rating: 4.7,
    reviews: 342,
    outSizes: [44, 46],
    colorways: [
      { id: 'classicWhite', upper: '#fafafa', sole: '#d6a860', accent: '#166534', lace: '#3f3f46' },
      { id: 'forestGreen', upper: '#166534', sole: '#f4f4f5', accent: '#a3e635', lace: '#f4f4f5' },
      { id: 'blackRed', upper: '#18181b', sole: '#f4f4f5', accent: '#dc2626', lace: '#f4f4f5' },
    ],
  },
  {
    id: 'trailBeast',
    brand: 'TERRA',
    price: 169,
    rating: 4.8,
    reviews: 128,
    outSizes: [42, 43],
    colorways: [
      { id: 'mossGreen', upper: '#4d7c0f', sole: '#292524', accent: '#a3e635', lace: '#d9f99d' },
      { id: 'desertSand', upper: '#d6b98c', sole: '#44403c', accent: '#78350f', lace: '#44403c' },
      { id: 'slateBlack', upper: '#1c1917', sole: '#a3e635', accent: '#a3e635', lace: '#a3e635' },
    ],
  },
  {
    id: 'streetFlex',
    brand: 'VOLT',
    price: 89,
    rating: 4.6,
    reviews: 256,
    outSizes: [],
    colorways: [
      { id: 'voltGreen', upper: '#84cc16', sole: '#f4f4f5', accent: '#18181b', lace: '#18181b' },
      { id: 'solarOrange', upper: '#ea580c', sole: '#18181b', accent: '#fde68a', lace: '#f4f4f5' },
      { id: 'jetBlack', upper: '#18181b', sole: '#f4f4f5', accent: '#a3e635', lace: '#a3e635' },
    ],
  },
  {
    id: 'neonRush',
    brand: 'STRIDE',
    price: 139,
    rating: 4.9,
    reviews: 173,
    outSizes: [45],
    colorways: [
      { id: 'neonLime', upper: '#d9f99d', sole: '#18181b', accent: '#65a30d', lace: '#18181b' },
      { id: 'electroPink', upper: '#ec4899', sole: '#f4f4f5', accent: '#18181b', lace: '#f4f4f5' },
      { id: 'iceBlue', upper: '#7dd3fc', sole: '#f4f4f5', accent: '#0369a1', lace: '#f4f4f5' },
    ],
  },
]

type CartItem = { productId: string; colorwayId: string; size: number; qty: number }

const CART_KEY = 'sneakers-store-cart'
const DROP_KEY = 'sneakers-store-drop'

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function loadDropTarget(): number {
  try {
    const raw = localStorage.getItem(DROP_KEY)
    const n = raw ? Number(raw) : NaN
    if (Number.isFinite(n) && n > Date.now()) return n
  } catch {
    // ignore
  }
  const target = Date.now() + 7 * 24 * 60 * 60 * 1000
  try {
    localStorage.setItem(DROP_KEY, String(target))
  } catch {
    // ignore
  }
  return target
}

/* ---------- sneaker SVG (CSS/SVG only, no photos) ---------- */

function SneakerSVG({ cw, className }: { cw: Colorway; className?: string }) {
  return (
    <svg viewBox="0 0 320 170" className={className} role="img" aria-label="sneaker">
      {/* shadow */}
      <ellipse cx="160" cy="146" rx="128" ry="9" fill="#000" opacity="0.45" />
      {/* upper */}
      <path
        d="M48 106 C52 74 80 58 114 50 C138 44 154 38 168 26 C178 17 194 16 202 27 C214 41 228 59 250 75 C270 89 288 97 294 101 L294 106 Z"
        fill={cw.upper}
      />
      {/* heel + toe shading */}
      <path d="M48 106 C52 74 80 58 114 50 C104 66 96 84 94 106 Z" fill="#000" opacity="0.14" />
      <path d="M250 75 C270 89 288 97 294 101 L294 106 L262 106 C266 94 260 84 250 75 Z" fill="#000" opacity="0.12" />
      {/* swoosh-like accent */}
      <path d="M66 92 C110 100 176 96 238 66 C206 96 152 108 92 102 Z" fill={cw.accent} />
      {/* collar */}
      <path d="M168 26 C178 17 194 16 202 27 C206 33 206 38 204 43 C196 36 182 34 172 38 C168 34 166 30 168 26 Z" fill="#000" opacity="0.18" />
      {/* laces */}
      <g stroke={cw.lace} strokeWidth="5" strokeLinecap="round">
        <line x1="122" y1="54" x2="134" y2="64" />
        <line x1="136" y1="48" x2="148" y2="58" />
        <line x1="150" y1="42" x2="162" y2="52" />
        <line x1="164" y1="36" x2="176" y2="46" />
      </g>
      {/* sole */}
      <path
        d="M30 108 L294 108 C302 108 306 114 304 121 C302 129 296 133 286 133 L48 133 C36 133 28 127 28 119 C28 112 28 110 30 108 Z"
        fill={cw.sole}
      />
      <path d="M28 116 L304 116" stroke="#000" strokeWidth="2" opacity="0.15" />
      {/* sole tread */}
      <g stroke="#000" strokeWidth="3" strokeLinecap="round" opacity="0.25">
        <line x1="52" y1="124" x2="58" y2="130" />
        <line x1="88" y1="124" x2="94" y2="130" />
        <line x1="124" y1="124" x2="130" y2="130" />
        <line x1="160" y1="124" x2="166" y2="130" />
        <line x1="196" y1="124" x2="202" y2="130" />
        <line x1="232" y1="124" x2="238" y2="130" />
        <line x1="266" y1="124" x2="272" y2="130" />
      </g>
    </svg>
  )
}

/* ---------- app ---------- */

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [cart, setCart] = useState<CartItem[]>(() => loadCart())
  const [cwSel, setCwSel] = useState<Record<string, string>>({})
  const [brand, setBrand] = useState('all')
  const [price, setPrice] = useState('all')
  const [sort, setSort] = useState('featured')
  const [search, setSearch] = useState('')
  const [detailId, setDetailId] = useState<string | null>(null)
  const [detailSize, setDetailSize] = useState<number | null>(null)
  const [detailQty, setDetailQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [addedMsg, setAddedMsg] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [step, setStep] = useState<'cart' | 'form' | 'done'>('cart')
  const [form, setForm] = useState({ name: '', email: '', address: '' })
  const [formErrors, setFormErrors] = useState({ name: false, email: false, address: false })
  const [orderNo, setOrderNo] = useState('')
  const [dropTarget] = useState(() => loadDropTarget())
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('sneakers-store-lang', lang)
    } catch {
      // ignore
    }
  }, [lang])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // ignore
    }
  }, [cart])

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  const brands = useMemo(() => [...new Set(PRODUCTS.map((p) => p.brand))], [])

  const filtered = useMemo(() => {
    let list = PRODUCTS.filter((p) => {
      if (brand !== 'all' && p.brand !== brand) return false
      if (price === 'under100' && p.price >= 100) return false
      if (price === '100-150' && (p.price < 100 || p.price > 150)) return false
      if (price === 'over150' && p.price <= 150) return false
      if (search.trim()) {
        const q = search.trim().toLowerCase()
        const hay = `${p.brand} ${t(`products.${p.id}.name`)} ${t(`products.${p.id}.desc`)}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'name') list = [...list].sort((a, b) => t(`products.${a.id}.name`).localeCompare(t(`products.${b.id}.name`)))
    return list
  }, [brand, price, sort, search, t])

  const cartCount = cart.reduce((s, i) => s + i.qty, 0)
  const subtotal = cart.reduce((s, i) => {
    const p = PRODUCTS.find((x) => x.id === i.productId)
    return s + (p ? p.price * i.qty : 0)
  }, 0)

  const detail = PRODUCTS.find((p) => p.id === detailId) ?? null
  const detailCwId = detail ? cwSel[detail.id] ?? detail.colorways[0].id : ''
  const detailCw = detail?.colorways.find((c) => c.id === detailCwId) ?? detail?.colorways[0]

  const openDetail = (id: string) => {
    setDetailId(id)
    setDetailSize(null)
    setDetailQty(1)
    setSizeError(false)
    setAddedMsg(false)
  }

  const addToCart = () => {
    if (!detail || !detailCw) return
    if (detailSize === null) {
      setSizeError(true)
      return
    }
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === detail.id && i.colorwayId === detailCw.id && i.size === detailSize,
      )
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], qty: next[idx].qty + detailQty }
        return next
      }
      return [...prev, { productId: detail.id, colorwayId: detailCw.id, size: detailSize, qty: detailQty }]
    })
    setAddedMsg(true)
  }

  const changeQty = (idx: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i, j) => (j === idx ? { ...i, qty: Math.max(0, i.qty + delta) } : i))
        .filter((i) => i.qty > 0),
    )
  }

  const placeOrder = () => {
    const errs = {
      name: form.name.trim().length < 2,
      email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()),
      address: form.address.trim().length < 5,
    }
    setFormErrors(errs)
    if (errs.name || errs.email || errs.address) return
    setOrderNo(`VOLT-${Date.now().toString(36).toUpperCase().slice(-6)}`)
    setCart([])
    setStep('done')
  }

  const remaining = Math.max(0, dropTarget - now)
  const dd = Math.floor(remaining / 86400000)
  const hh = Math.floor((remaining % 86400000) / 3600000)
  const mm = Math.floor((remaining % 3600000) / 60000)
  const ss = Math.floor((remaining % 60000) / 1000)
  const pad = (n: number) => String(n).padStart(2, '0')

  const colorwayOf = (p: Product) => p.colorways.find((c) => c.id === (cwSel[p.id] ?? p.colorways[0].id)) ?? p.colorways[0]

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-zinc-100">
      {/* header */}
      <header className="sticky top-0 z-40 border-b border-zinc-800 bg-[#0a0a0b]/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <a href="#top" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-lime-400 font-black text-black">V</span>
            <span className="text-lg font-black tracking-tight">
              VOLT <span className="text-lime-400">Kicks</span>
            </span>
            <span className="rounded-full bg-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">{t('common.demo')}</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-zinc-300 md:flex">
            <a href="#shop" className="hover:text-lime-400">{t('nav.shop')}</a>
            <a href="#drops" className="hover:text-lime-400">{t('nav.drops')}</a>
            <a href="#about" className="hover:text-lime-400">{t('nav.about')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-1.5 rounded-full border border-zinc-700 px-3 py-1.5 text-sm font-semibold hover:border-lime-400 hover:text-lime-400"
            >
              <Globe size={16} /> {t('common.language')}
            </button>
            <button
              onClick={() => { setStep('cart'); setCartOpen(true) }}
              className="relative flex items-center gap-1.5 rounded-full bg-lime-400 px-4 py-1.5 text-sm font-bold text-black hover:bg-lime-300"
            >
              <ShoppingBag size={16} /> {t('nav.cart')}
              {cartCount > 0 && (
                <span className="absolute -top-2 -end-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-black text-black">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* hero */}
      <section id="top" className="mx-auto max-w-6xl px-4 pb-10 pt-10 md:pt-16">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-400/40 bg-lime-400/10 px-3 py-1 text-xs font-bold text-lime-300">
              <span className="h-2 w-2 rounded-full bg-lime-400" /> {t('hero.badge')}
            </span>
            <h1 className="mt-5 text-5xl font-black leading-[0.95] tracking-tight md:text-7xl">
              {t('hero.titleA')}
              <br />
              <span className="text-lime-400">{t('hero.titleB')}</span>
            </h1>
            <p className="mt-4 max-w-md text-zinc-400">{t('hero.sub')}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#shop"
                className="flex items-center gap-2 rounded-full bg-lime-400 px-6 py-3 font-bold text-black hover:bg-lime-300"
              >
                {t('hero.cta')} <ArrowRight size={18} />
              </a>
              <a
                href="#drops"
                className="rounded-full border border-zinc-700 px-6 py-3 font-bold hover:border-lime-400 hover:text-lime-400"
              >
                {t('hero.ctaSecondary')}
              </a>
            </div>
          </div>
          <div className="relative rounded-3xl border border-zinc-800 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6">
            <div className="absolute inset-0 rounded-3xl bg-lime-400/10 blur-2xl" />
            <div className="relative">
              <SneakerSVG cw={PRODUCTS[0].colorways[0]} className="w-full" />
              <div className="mt-2 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-lime-400">{PRODUCTS[0].brand}</p>
                  <p className="font-bold">{t('products.voltRunner.name')}</p>
                </div>
                <p className="text-xl font-black text-lime-400">$129</p>
              </div>
            </div>
          </div>
        </div>

        {/* drop countdown */}
        <div id="drops" className="mt-10 rounded-3xl border border-lime-400/30 bg-lime-400/5 p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime-400 text-black">
                <Timer size={22} weight="bold" />
              </span>
              <div>
                <p className="flex items-center gap-2 font-black">
                  {t('drop.title')}
                  <span className="rounded-full bg-lime-400 px-2 py-0.5 text-[11px] font-black text-black">{t('drop.live')}</span>
                </p>
                <p className="text-sm text-zinc-400">{t('drop.sub')}</p>
              </div>
            </div>
            <div className="flex gap-2" aria-live="off">
              {[
                { v: pad(dd), l: t('drop.days') },
                { v: pad(hh), l: t('drop.hours') },
                { v: pad(mm), l: t('drop.minutes') },
                { v: pad(ss), l: t('drop.seconds') },
              ].map((u) => (
                <div key={u.l} className="w-16 rounded-2xl bg-black/60 px-2 py-3 text-center ring-1 ring-zinc-800">
                  <p className="text-2xl font-black tabular-nums text-lime-400">{u.v}</p>
                  <p className="text-[11px] font-semibold text-zinc-400">{u.l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* shop */}
      <section id="shop" className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-3xl font-black tracking-tight">{t('filters.title')}</h2>

        {/* filters */}
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <div className="relative min-w-56 flex-1">
            <MagnifyingGlass size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('filters.search')}
              aria-label={t('filters.searchLabel')}
              className="w-full rounded-full border border-zinc-700 bg-zinc-900 py-2.5 pe-4 ps-10 text-sm outline-none placeholder:text-zinc-500 focus:border-lime-400"
            />
          </div>
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            aria-label={t('filters.brand')}
            className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold outline-none focus:border-lime-400"
          >
            <option value="all">{t('filters.allBrands')}</option>
            {brands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
          <select
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            aria-label={t('filters.price')}
            className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold outline-none focus:border-lime-400"
          >
            <option value="all">{t('filters.allPrices')}</option>
            <option value="under100">{t('filters.under100')}</option>
            <option value="100-150">{t('filters.from100to150')}</option>
            <option value="over150">{t('filters.over150')}</option>
          </select>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label={t('filters.sort')}
            className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-semibold outline-none focus:border-lime-400"
          >
            <option value="featured">{t('filters.sort')}</option>
            <option value="price-asc">{t('filters.sortPriceAsc')}</option>
            <option value="price-desc">{t('filters.sortPriceDesc')}</option>
            <option value="name">{t('filters.sortName')}</option>
          </select>
          {(brand !== 'all' || price !== 'all' || search) && (
            <button
              onClick={() => { setBrand('all'); setPrice('all'); setSearch('') }}
              className="rounded-full border border-zinc-700 px-4 py-2.5 text-sm font-semibold hover:border-lime-400 hover:text-lime-400"
            >
              {t('filters.clear')}
            </button>
          )}
          <span className="ms-auto text-sm text-zinc-400">
            {filtered.length} {t('filters.results')}
          </span>
        </div>

        {/* grid */}
        {filtered.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center text-zinc-400">
            {t('filters.noResults')}
          </p>
        ) : (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => {
              const cw = colorwayOf(p)
              return (
                <article key={p.id} className="group overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/60 transition hover:border-lime-400/50">
                  <button onClick={() => openDetail(p.id)} className="block w-full p-5 text-start" aria-label={t('detail.view')}>
                    <SneakerSVG cw={cw} className="w-full transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-[1.03]" />
                  </button>
                  <div className="px-5 pb-5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-widest text-lime-400">{p.brand}</p>
                        <h3 className="font-bold">{t(`products.${p.id}.name`)}</h3>
                      </div>
                      <p className="text-lg font-black">${p.price}</p>
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-sm text-zinc-400">
                      <Star size={15} weight="fill" className="text-lime-400" />
                      {p.rating} · {p.reviews} {t('detail.reviews')}
                    </p>
                    {/* colourways */}
                    <div className="mt-3 flex items-center gap-2">
                      {p.colorways.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => setCwSel((prev) => ({ ...prev, [p.id]: c.id }))}
                          title={t(`products.colorways.${c.id}`)}
                          aria-label={t(`products.colorways.${c.id}`)}
                          className={`h-7 w-7 rounded-full border-2 ${cw.id === c.id ? 'border-lime-400 scale-110' : 'border-zinc-700'}`}
                          style={{ background: `linear-gradient(135deg, ${c.upper} 55%, ${c.accent} 55%)` }}
                        />
                      ))}
                      <span className="text-xs text-zinc-400">{t(`products.colorways.${cw.id}`)}</span>
                    </div>
                    <button
                      onClick={() => openDetail(p.id)}
                      className="mt-4 w-full rounded-full bg-lime-400 py-2.5 font-bold text-black hover:bg-lime-300"
                    >
                      {t('detail.view')}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* about */}
      <section id="about" className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="text-3xl font-black tracking-tight">{t('about.title')}</h2>
        <p className="mt-3 max-w-2xl text-zinc-400">{t('about.sub')}</p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { icon: <Truck size={24} />, title: t('about.cards.shipping.title'), desc: t('about.cards.shipping.desc') },
            { icon: <Star size={24} />, title: t('about.cards.cushion.title'), desc: t('about.cards.cushion.desc') },
            { icon: <Check size={24} />, title: t('about.cards.returns.title'), desc: t('about.cards.returns.desc') },
          ].map((c) => (
            <div key={c.title} className="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime-400/15 text-lime-400">{c.icon}</span>
              <h3 className="mt-3 font-bold">{c.title}</h3>
              <p className="mt-1 text-sm text-zinc-400">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-zinc-800 py-8">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <p className="font-black">VOLT <span className="text-lime-400">Kicks</span> — {t('footer.tagline')}</p>
          <p className="mt-2 text-sm text-zinc-500">{t('footer.demo')}</p>
          <p className="mt-1 text-xs text-zinc-600">© 2026 {t('footer.rights')}</p>
        </div>
      </footer>

      {/* detail modal */}
      {detail && detailCw && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => setDetailId(null)}>
          <div
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-zinc-950 p-6 ring-1 ring-zinc-800 sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-lime-400">{detail.brand}</p>
                <h3 className="text-2xl font-black">{t(`products.${detail.id}.name`)}</h3>
                <p className="mt-1 flex items-center gap-1 text-sm text-zinc-400">
                  <Star size={15} weight="fill" className="text-lime-400" />
                  {detail.rating} · {detail.reviews} {t('detail.reviews')}
                </p>
              </div>
              <button onClick={() => setDetailId(null)} aria-label={t('common.close')} className="rounded-full border border-zinc-700 p-2 hover:border-lime-400 hover:text-lime-400">
                <X size={18} />
              </button>
            </div>

            <SneakerSVG cw={detailCw} className="mt-2 w-full" />
            <p className="text-zinc-400">{t(`products.${detail.id}.desc`)}</p>

            <p className="mt-4 text-sm font-bold">{t('detail.colorway')}: {t(`products.colorways.${detailCw.id}`)}</p>
            <div className="mt-2 flex items-center gap-2">
              {detail.colorways.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCwSel((prev) => ({ ...prev, [detail.id]: c.id }))}
                  title={t(`products.colorways.${c.id}`)}
                  aria-label={t(`products.colorways.${c.id}`)}
                  className={`h-9 w-9 rounded-full border-2 ${detailCw.id === c.id ? 'border-lime-400 scale-110' : 'border-zinc-700'}`}
                  style={{ background: `linear-gradient(135deg, ${c.upper} 55%, ${c.accent} 55%)` }}
                />
              ))}
            </div>

            <p className="mt-5 text-sm font-bold">{t('detail.size')}</p>
            <div className="mt-2 grid grid-cols-7 gap-2">
              {SIZES.map((s) => {
                const out = detail.outSizes.includes(s)
                return (
                  <button
                    key={s}
                    disabled={out}
                    onClick={() => { setDetailSize(s); setSizeError(false) }}
                    className={`rounded-xl py-2.5 text-sm font-bold ${
                      out
                        ? 'cursor-not-allowed bg-zinc-900 text-zinc-600 line-through'
                        : detailSize === s
                          ? 'bg-lime-400 text-black'
                          : 'bg-zinc-800 hover:bg-zinc-700'
                    }`}
                  >
                    {s}
                  </button>
                )
              })}
            </div>
            {sizeError && <p className="mt-2 text-sm font-semibold text-red-400">{t('detail.selectSizeHint')}</p>}

            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div>
                <p className="text-sm font-bold">{t('detail.qty')}</p>
                <div className="mt-1 flex items-center gap-3 rounded-full border border-zinc-700 px-2 py-1.5">
                  <button onClick={() => setDetailQty((q) => Math.max(1, q - 1))} aria-label="decrease"><Minus size={16} /></button>
                  <span className="w-5 text-center font-bold">{detailQty}</span>
                  <button onClick={() => setDetailQty((q) => Math.min(9, q + 1))} aria-label="increase"><Plus size={16} /></button>
                </div>
              </div>
              <p className="ms-auto text-2xl font-black">${detail.price * detailQty}</p>
            </div>

            <button
              onClick={addToCart}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-lime-400 py-3 font-bold text-black hover:bg-lime-300"
            >
              <ShoppingBag size={18} /> {t('detail.addToCart')}
            </button>
            {addedMsg && (
              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-sm font-semibold text-lime-400">
                <Check size={16} weight="bold" /> {t('detail.added')}
              </p>
            )}
          </div>
        </div>
      )}

      {/* cart drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" onClick={() => setCartOpen(false)}>
          <aside
            className="absolute inset-y-0 end-0 flex w-full max-w-md flex-col bg-zinc-950 shadow-2xl ring-1 ring-zinc-800"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between border-b border-zinc-800 p-5">
              <h3 className="text-xl font-black">{step === 'done' ? t('checkout.confirmTitle') : t('cart.title')}</h3>
              <button onClick={() => setCartOpen(false)} aria-label={t('common.close')} className="rounded-full border border-zinc-700 p-2 hover:border-lime-400 hover:text-lime-400">
                <X size={18} />
              </button>
            </div>

            {step === 'cart' && (
              <>
                <div className="flex-1 overflow-y-auto p-5">
                  {cart.length === 0 ? (
                    <div className="py-10 text-center">
                      <ShoppingBag size={40} className="mx-auto text-zinc-600" />
                      <p className="mt-3 font-bold">{t('cart.empty')}</p>
                      <p className="text-sm text-zinc-400">{t('cart.emptyHint')}</p>
                    </div>
                  ) : (
                    <ul className="space-y-4">
                      {cart.map((item, idx) => {
                        const p = PRODUCTS.find((x) => x.id === item.productId)!
                        const cw = p.colorways.find((c) => c.id === item.colorwayId) ?? p.colorways[0]
                        return (
                          <li key={`${item.productId}-${item.colorwayId}-${item.size}`} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3">
                            <div className="flex gap-3">
                              <div className="w-24 shrink-0 rounded-xl bg-zinc-950 p-1">
                                <SneakerSVG cw={cw} className="w-full" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[11px] font-black uppercase tracking-widest text-lime-400">{p.brand}</p>
                                <p className="truncate font-bold">{t(`products.${p.id}.name`)}</p>
                                <p className="text-xs text-zinc-400">
                                  {t(`products.colorways.${cw.id}`)} · {t('cart.size')} {item.size}
                                </p>
                                <p className="mt-1 font-black">${p.price * item.qty}</p>
                              </div>
                              <button onClick={() => setCart((prev) => prev.filter((_, j) => j !== idx))} aria-label={t('cart.remove')} className="self-start text-zinc-500 hover:text-red-400">
                                <Trash size={18} />
                              </button>
                            </div>
                            <div className="mt-2 flex items-center gap-3">
                              <button onClick={() => changeQty(idx, -1)} aria-label="decrease" className="rounded-full border border-zinc-700 p-1.5 hover:border-lime-400"><Minus size={14} /></button>
                              <span className="w-5 text-center font-bold">{item.qty}</span>
                              <button onClick={() => changeQty(idx, 1)} aria-label="increase" className="rounded-full border border-zinc-700 p-1.5 hover:border-lime-400"><Plus size={14} /></button>
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
                {cart.length > 0 && (
                  <div className="border-t border-zinc-800 p-5">
                    <div className="flex justify-between font-bold">
                      <span>{t('cart.subtotal')}</span>
                      <span>${subtotal}</span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-500">{t('checkout.demoNote')}</p>
                    <button onClick={() => setStep('form')} className="mt-3 w-full rounded-full bg-lime-400 py-3 font-bold text-black hover:bg-lime-300">
                      {t('cart.checkout')}
                    </button>
                    <button onClick={() => setCart([])} className="mt-2 w-full rounded-full border border-zinc-700 py-2.5 text-sm font-semibold hover:border-red-400 hover:text-red-400">
                      {t('cart.clear')}
                    </button>
                  </div>
                )}
              </>
            )}

            {step === 'form' && (
              <div className="flex-1 overflow-y-auto p-5">
                <p className="text-sm text-zinc-400">{t('checkout.demoNote')}</p>
                <label className="mt-4 block text-sm font-bold">{t('checkout.name')}</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-lime-400"
                />
                {formErrors.name && <p className="mt-1 text-xs font-semibold text-red-400">{t('checkout.nameError')}</p>}
                <label className="mt-4 block text-sm font-bold">{t('checkout.email')}</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-lime-400"
                />
                {formErrors.email && <p className="mt-1 text-xs font-semibold text-red-400">{t('checkout.emailError')}</p>}
                <label className="mt-4 block text-sm font-bold">{t('checkout.address')}</label>
                <textarea
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm outline-none focus:border-lime-400"
                />
                {formErrors.address && <p className="mt-1 text-xs font-semibold text-red-400">{t('checkout.addressError')}</p>}
                <div className="mt-4 flex justify-between font-bold">
                  <span>{t('cart.total')}</span>
                  <span>${subtotal}</span>
                </div>
                <button onClick={placeOrder} className="mt-4 w-full rounded-full bg-lime-400 py-3 font-bold text-black hover:bg-lime-300">
                  {t('checkout.placeOrder')}
                </button>
                <button onClick={() => setStep('cart')} className="mt-2 w-full rounded-full border border-zinc-700 py-2.5 text-sm font-semibold hover:border-lime-400 hover:text-lime-400">
                  {t('checkout.back')}
                </button>
              </div>
            )}

            {step === 'done' && (
              <div className="flex-1 overflow-y-auto p-5 text-center">
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lime-400 text-black">
                  <Check size={32} weight="bold" />
                </span>
                <p className="mt-4 text-lg font-black">{t('checkout.orderNumber')}: {orderNo}</p>
                <p className="mt-2 text-sm text-zinc-400">{t('checkout.confirmBody')}</p>
                <button
                  onClick={() => { setCartOpen(false); setStep('cart') }}
                  className="mt-6 w-full rounded-full bg-lime-400 py-3 font-bold text-black hover:bg-lime-300"
                >
                  {t('checkout.continue')}
                </button>
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  )
}
