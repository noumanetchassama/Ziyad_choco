import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Check, ChevronRight, MessageCircle, Ruler } from 'lucide-react'
import { getProduct, getProducts } from '../../api/public'
import { useSettings } from '../../context/SettingsContext'
import { formatPrice, whatsappProductLink } from '../../utils/format'
import Loader from '../../components/common/Loader'
import ProductImage from '../../components/common/ProductImage'
import ProductCard from '../../components/common/ProductCard'

export default function ProductDetail() {
  const { slug } = useParams()
  const { get } = useSettings()
  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [activeImage, setActiveImage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const whatsapp = get('whatsapp_number')
  const storeName = get('store_name', 'Ziyad_Choco Shop')

  useEffect(() => {
    setLoading(true)
    setNotFound(false)
    setActiveImage(0)
    getProduct(slug)
      .then((res) => {
        setProduct(res.data)
        return getProducts({ category: res.data.category.slug, per_page: 5 })
      })
      .then((res) => {
        setRelated((res.data || []).filter((p) => p.slug !== slug).slice(0, 4))
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) return <Loader label="Chargement du produit…" />

  if (notFound || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
        <h1 className="font-display text-3xl text-ink">Produit introuvable</h1>
        <p className="mt-3 text-ink/60">Ce produit n'existe pas ou n'est plus disponible.</p>
        <Link to="/boutique" className="mt-6 inline-block rounded-full bg-cocoa px-6 py-3 text-sm font-medium text-cream">
          Retour à la boutique
        </Link>
      </div>
    )
  }

  const images = product.images?.length ? product.images : []
  const hasPromo = product.old_price && product.old_price > product.price

  return (
    <>
      <Helmet>
        <title>{product.name} — {storeName}</title>
        <meta name="description" content={product.description?.slice(0, 160) || `${product.name} à ${formatPrice(product.price)} — ${storeName}`} />
      </Helmet>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Fil d'Ariane */}
        <nav className="mb-6 flex items-center gap-1.5 text-sm text-ink/50" aria-label="Fil d'Ariane">
          <Link to="/" className="hover:text-cocoa">Accueil</Link>
          <ChevronRight size={14} />
          <Link to="/boutique" className="hover:text-cocoa">Boutique</Link>
          <ChevronRight size={14} />
          <Link to={`/boutique?categorie=${product.category.slug}`} className="hover:text-cocoa">
            {product.category.name}
          </Link>
          <ChevronRight size={14} />
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Galerie */}
          <div>
            <ProductImage
              src={images[activeImage]?.url}
              alt={product.name}
              className="aspect-[4/5] w-full rounded-2xl"
            />
            {images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImage(i)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-colors ${
                      i === activeImage ? 'border-cocoa' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Infos */}
          <div className="flex flex-col">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              {product.category.name}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-cocoa">{formatPrice(product.price)}</span>
              {hasPromo && (
                <span className="text-lg text-ink/40 line-through">{formatPrice(product.old_price)}</span>
              )}
            </div>

            <div className="mt-4">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                product.is_available ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}>
                <Check size={13} />
                {product.is_available ? 'Disponible' : 'Indisponible'}
              </span>
            </div>

            {product.description && (
              <p className="mt-6 whitespace-pre-line leading-relaxed text-ink/70">
                {product.description}
              </p>
            )}

            {/* Caractéristiques */}
            <dl className="mt-8 space-y-3 border-t border-beige/40 pt-6 text-sm">
              {product.color && (
                <div className="flex gap-3">
                  <dt className="w-28 shrink-0 font-medium text-ink/50">Couleur</dt>
                  <dd className="text-ink">{product.color}</dd>
                </div>
              )}
              {product.size && (
                <div className="flex gap-3">
                  <dt className="w-28 shrink-0 font-medium text-ink/50">Taille</dt>
                  <dd className="text-ink">{product.size}</dd>
                </div>
              )}
              {product.dimensions && (
                <div className="flex gap-3">
                  <dt className="w-28 shrink-0 font-medium text-ink/50">Dimensions</dt>
                  <dd className="flex items-center gap-1.5 text-ink"><Ruler size={14} className="text-gold" />{product.dimensions}</dd>
                </div>
              )}
              {product.reference && (
                <div className="flex gap-3">
                  <dt className="w-28 shrink-0 font-medium text-ink/50">Référence</dt>
                  <dd className="text-ink">{product.reference}</dd>
                </div>
              )}
            </dl>

            {/* CTA */}
            <div className="mt-8">
              {whatsapp && product.is_available ? (
                <a
                  href={whatsappProductLink(whatsapp, product.name, product.price)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-8 py-4 text-base font-semibold text-white shadow-md transition-transform hover:scale-[1.02] sm:w-auto"
                >
                  <MessageCircle size={20} />
                  Commander sur WhatsApp
                </a>
              ) : (
                <span className="inline-flex w-full items-center justify-center rounded-full bg-ink/20 px-8 py-4 text-base font-semibold text-ink/50 sm:w-auto">
                  Produit indisponible
                </span>
              )}
              <p className="mt-3 text-xs text-ink/50">
                Le message WhatsApp est pré-rempli avec le nom et le prix du produit.
              </p>
            </div>
          </div>
        </div>

        {/* Produits similaires */}
        {related.length > 0 && (
          <section className="mt-20">
            <h2 className="mb-8 font-display text-2xl font-semibold text-ink">
              Vous aimerez aussi
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
