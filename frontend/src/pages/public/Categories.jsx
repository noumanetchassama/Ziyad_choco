import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight } from 'lucide-react'
import { getCategories } from '../../api/catalog'
import { useSettings } from '../../context/SettingsContext'
import ProductImage from '../../components/common/ProductImage'
import Loader from '../../components/common/Loader'

export default function Categories() {
  const { get } = useSettings()
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getCategories()
      .then((r) => setCategories(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Regroupe par univers via l'ordre de la liste (catégories triées)
  return (
    <>
      <Helmet>
        <title>Catégories — Ziyad_Choco Shop</title>
        <meta name="description" content="Parcourez les catégories de Ziyad_Choco Shop : pagnes et tissus, sacs, bagages, voiles, bijoux et plus." />
      </Helmet>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <header className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Univers</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-ink">Nos Catégories</h1>
          <p className="mx-auto mt-3 max-w-xl text-ink/60">
            Chaque univers de {get('store_name', 'Ziyad_Choco Shop')} rassemble des pièces sélectionnées pour vous.
          </p>
        </header>

        {loading ? (
          <Loader />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/boutique?categorie=${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl"
              >
                <ProductImage
                  src={cat.image}
                  alt={cat.name}
                  className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink/80 via-ink/20 to-transparent p-5">
                  <h2 className="font-display text-xl font-semibold text-white">{cat.name}</h2>
                  {cat.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-white/75">{cat.description}</p>
                  )}
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-gold">
                    {(cat.products_count ?? 0)} produit{(cat.products_count ?? 0) > 1 ? 's' : ''}
                    <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
