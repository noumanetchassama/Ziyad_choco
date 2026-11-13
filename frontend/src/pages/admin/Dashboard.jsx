import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, FolderTree, Eye, EyeOff, Plus } from 'lucide-react'
import { getDashboardStats } from '../../api/admin'
import { formatPrice } from '../../utils/format'
import Loader from '../../components/common/Loader'
import ProductImage from '../../components/common/ProductImage'

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="rounded-2xl border border-beige/40 bg-white p-5">
    <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-full ${color}`}>
      <Icon size={20} />
    </div>
    <p className="text-2xl font-semibold text-ink">{value}</p>
    <p className="mt-1 text-sm text-ink/50">{label}</p>
  </div>
)

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboardStats()
      .then((r) => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Tableau de bord</h1>
          <p className="mt-1 text-sm text-ink/50">Vue d'ensemble de votre boutique.</p>
        </div>
        <Link
          to="/admin/produits/nouveau"
          className="flex items-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-ink"
        >
          <Plus size={16} /> Nouveau produit
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="Produits totaux" value={stats?.total_products ?? 0} color="bg-cocoa/10 text-cocoa" />
        <StatCard icon={FolderTree} label="Catégories" value={stats?.total_categories ?? 0} color="bg-gold/15 text-gold" />
        <StatCard icon={Eye} label="Disponibles" value={stats?.available_products ?? 0} color="bg-emerald-100 text-emerald-700" />
        <StatCard icon={EyeOff} label="Indisponibles" value={stats?.unavailable_products ?? 0} color="bg-red-100 text-red-700" />
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-beige/40 bg-white p-5">
          <p className="text-sm text-ink/50">Publiés</p>
          <p className="mt-1 text-xl font-semibold text-ink">{stats?.published_products ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-beige/40 bg-white p-5">
          <p className="text-sm text-ink/50">Brouillons</p>
          <p className="mt-1 text-xl font-semibold text-ink">{stats?.draft_products ?? 0}</p>
        </div>
        <div className="rounded-2xl border border-beige/40 bg-white p-5">
          <p className="text-sm text-ink/50">Total catalogue</p>
          <p className="mt-1 text-xl font-semibold text-ink">{stats?.total_products ?? 0} références</p>
        </div>
      </div>

      {/* Derniers produits */}
      <div className="mt-8 rounded-2xl border border-beige/40 bg-white">
        <div className="flex items-center justify-between border-b border-beige/40 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-ink">Derniers produits ajoutés</h2>
          <Link to="/admin/produits" className="text-sm font-medium text-cocoa hover:text-gold">
            Tout voir
          </Link>
        </div>
        {stats?.recent_products?.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm text-ink/50">Aucun produit pour le moment.</p>
        ) : (
          <ul className="divide-y divide-beige/30">
            {stats?.recent_products?.map((p) => (
              <li key={p.id} className="flex items-center gap-4 px-6 py-3.5">
                <ProductImage src={null} alt="" className="h-11 w-11 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{p.name}</p>
                  <p className="text-xs text-ink/50">{p.category?.name} · {formatPrice(p.price)}</p>
                </div>
                <div className="flex gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.is_published ? 'bg-emerald-50 text-emerald-700' : 'bg-ink/10 text-ink/50'}`}>
                    {p.is_published ? 'Publié' : 'Brouillon'}
                  </span>
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${p.is_available ? 'bg-cocoa/10 text-cocoa' : 'bg-red-50 text-red-700'}`}>
                    {p.is_available ? 'Dispo' : 'Indispo'}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
