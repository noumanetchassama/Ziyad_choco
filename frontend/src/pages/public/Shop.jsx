import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Search, SlidersHorizontal } from 'lucide-react'
import { getCategories } from '../../api/catalog'
import { getProducts } from '../../api/public'
import ProductCard from '../../components/common/ProductCard'
import Loader from '../../components/common/Loader'
import Pagination from '../../components/common/Pagination'

const SORTS = [
  { value: '', label: 'Plus récents' },
  { value: 'price_asc', label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
]

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState({ data: [], current_page: 1, last_page: 1 })
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState(params.get('search') || '')

  const filters = useMemo(() => ({
    search: params.get('search') || '',
    category: params.get('categorie') || '',
    sort: params.get('tri') || '',
    page: Number(params.get('page') || 1),
  }), [params])

  useEffect(() => {
    getCategories().then((r) => setCategories(r.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        updateParam('search', searchInput)
      }
    }, 400)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput])

  useEffect(() => {
    setLoading(true)
    const query = {}
    if (filters.search) query.search = filters.search
    if (filters.category) query.category = filters.category
    if (filters.sort) query.sort = filters.sort
    query.page = filters.page
    query.per_page = 12

    getProducts(query)
      .then(setProducts)
      .catch(() => setProducts({ data: [], current_page: 1, last_page: 1 }))
      .finally(() => setLoading(false))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [filters])

  const updateParam = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key === 'categorie' ? 'categorie' : key, value)
    else next.delete(key === 'categorie' ? 'categorie' : key)
    if (key !== 'page') next.delete('page')
    setParams(next)
  }

  const setPage = (page) => {
    const next = new URLSearchParams(params)
    next.set('page', page)
    setParams(next)
  }

  return (
    <>
      <Helmet>
        <title>Boutique — Ziyad_Choco Shop</title>
        <meta name="description" content="Découvrez tout le catalogue Ziyad_Choco Shop : pagnes, sacs, voiles, bijoux et accessoires de mode au Togo." />
      </Helmet>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Catalogue</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-ink">La Boutique</h1>
          <p className="mt-2 text-ink/60">
            {products.total ? `${products.total} produit${products.total > 1 ? 's' : ''}` : 'Nos produits'}
          </p>
        </header>

        {/* Barre d'outils */}
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-beige/40 bg-white p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Rechercher un produit…"
              className="w-full rounded-full border border-beige/50 bg-cream/50 py-2.5 pl-10 pr-4 text-sm outline-none transition-colors focus:border-cocoa"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-ink/50" />
            <select
              value={filters.category}
              onChange={(e) => updateParam('categorie', e.target.value)}
              className="rounded-full border border-beige/50 bg-cream/50 px-4 py-2.5 text-sm outline-none focus:border-cocoa"
            >
              <option value="">Toutes les catégories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>

            <select
              value={filters.sort}
              onChange={(e) => updateParam('tri', e.target.value)}
              className="rounded-full border border-beige/50 bg-cream/50 px-4 py-2.5 text-sm outline-none focus:border-cocoa"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Grille */}
        {loading ? (
          <Loader label="Recherche en cours…" />
        ) : products.data.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display text-xl text-ink/60">Aucun produit ne correspond à votre recherche.</p>
            <button
              onClick={() => { setSearchInput(''); setParams({}) }}
              className="mt-4 text-sm font-medium text-cocoa underline"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.data.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            <Pagination pagination={products} onPageChange={setPage} />
          </>
        )}
      </div>
    </>
  )
}
