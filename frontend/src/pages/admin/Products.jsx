import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { adminDeleteProduct, adminGetProducts, adminToggleAvailability, adminTogglePublish } from '../../api/admin'
import { getCategories } from '../../api/catalog'
import { formatPrice } from '../../utils/format'
import Loader from '../../components/common/Loader'
import Pagination from '../../components/common/Pagination'
import ProductImage from '../../components/common/ProductImage'

const STATUS_FILTERS = [
  { value: '', label: 'Tous' },
  { value: 'published', label: 'Publiés' },
  { value: 'draft', label: 'Brouillons' },
  { value: 'available', label: 'Disponibles' },
  { value: 'unavailable', label: 'Indisponibles' },
]

export default function Products() {
  const [products, setProducts] = useState({ data: [], current_page: 1, last_page: 1 })
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    getCategories().then((r) => setCategories(r.data || [])).catch(() => {})
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true)
      adminGetProducts({
        search: search || undefined,
        category_id: categoryId || undefined,
        status: status || undefined,
        page,
        per_page: 15,
      })
        .then(setProducts)
        .catch(() => {})
        .finally(() => setLoading(false))
    }, 300)
    return () => clearTimeout(timer)
  }, [search, categoryId, status, page])

  const togglePublish = async (p) => {
    const res = await adminTogglePublish(p.id, !p.is_published)
    setProducts((prev) => ({
      ...prev,
      data: prev.data.map((x) => (x.id === p.id ? { ...x, is_published: res.data.is_published } : x)),
    }))
  }

  const toggleAvailability = async (p) => {
    const res = await adminToggleAvailability(p.id, !p.is_available)
    setProducts((prev) => ({
      ...prev,
      data: prev.data.map((x) => (x.id === p.id ? { ...x, is_available: res.data.is_available } : x)),
    }))
  }

  const handleDelete = async (p) => {
    if (!window.confirm(`Supprimer définitivement « ${p.name} » et toutes ses images ?`)) return
    setDeleting(p.id)
    try {
      await adminDeleteProduct(p.id)
      setProducts((prev) => ({ ...prev, data: prev.data.filter((x) => x.id !== p.id) }))
    } catch {
      alert('Erreur lors de la suppression.')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Produits</h1>
          <p className="mt-1 text-sm text-ink/50">{products.total ?? 0} produit(s) au total.</p>
        </div>
        <Link
          to="/admin/produits/nouveau"
          className="flex items-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-sm font-medium text-cream hover:bg-ink"
        >
          <Plus size={16} /> Ajouter un produit
        </Link>
      </div>

      {/* Filtres */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-beige/40 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
          <input
            type="search"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Rechercher…"
            className="w-full rounded-full border border-beige/50 bg-cream/40 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-cocoa"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => { setCategoryId(e.target.value); setPage(1) }}
          className="rounded-full border border-beige/50 bg-cream/40 px-4 py-2.5 text-sm outline-none focus:border-cocoa"
        >
          <option value="">Toutes catégories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1) }}
          className="rounded-full border border-beige/50 bg-cream/40 px-4 py-2.5 text-sm outline-none focus:border-cocoa"
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : products.data.length === 0 ? (
        <div className="rounded-2xl border border-beige/40 bg-white py-16 text-center">
          <p className="text-ink/50">Aucun produit trouvé.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-beige/40 bg-white">
          <table className="w-full min-w-[800px] text-sm">
            <thead>
              <tr className="border-b border-beige/40 text-left text-xs uppercase tracking-wider text-ink/45">
                <th className="px-5 py-3.5">Produit</th>
                <th className="px-4 py-3.5">Catégorie</th>
                <th className="px-4 py-3.5">Prix</th>
                <th className="px-4 py-3.5">Statut</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige/25">
              {products.data.map((p) => (
                <tr key={p.id} className="hover:bg-cream/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <ProductImage src={p.image} alt="" className="h-11 w-11 shrink-0 rounded-lg" />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{p.name}</p>
                        <p className="text-xs text-ink/40">{p.reference || `#${p.id}`}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink/60">{p.category?.name}</td>
                  <td className="px-4 py-3 font-medium text-ink">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        onClick={() => togglePublish(p)}
                        title={p.is_published ? 'Dépublier' : 'Publier'}
                        className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                          p.is_published ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'bg-ink/10 text-ink/50 hover:bg-ink/20'
                        }`}
                      >
                        {p.is_published ? <Eye size={12} /> : <EyeOff size={12} />}
                        {p.is_published ? 'Publié' : 'Brouillon'}
                      </button>
                      <button
                        onClick={() => toggleAvailability(p)}
                        title={p.is_available ? 'Marquer indisponible' : 'Marquer disponible'}
                        className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                          p.is_available ? 'bg-cocoa/10 text-cocoa hover:bg-cocoa/20' : 'bg-red-50 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        {p.is_available ? 'Dispo' : 'Indispo'}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link
                        to={`/admin/produits/${p.id}`}
                        className="rounded-lg p-2 text-ink/50 transition-colors hover:bg-sand hover:text-cocoa"
                        title="Modifier"
                      >
                        <Pencil size={16} />
                      </Link>
                      <button
                        onClick={() => handleDelete(p)}
                        disabled={deleting === p.id}
                        className="rounded-lg p-2 text-ink/50 transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                        title="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination pagination={products} onPageChange={setPage} />
    </div>
  )
}
