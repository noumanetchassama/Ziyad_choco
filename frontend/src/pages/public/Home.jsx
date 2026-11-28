import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { ArrowRight, Award, MessageCircle, ShieldCheck, Sparkles, Truck } from 'lucide-react'
import { getCategories } from '../../api/catalog'
import { getFeaturedProducts, getPromotions, getProducts } from '../../api/public'
import { useSettings } from '../../context/SettingsContext'
import { whatsappLink } from '../../utils/format'
import ProductCard from '../../components/common/ProductCard'
import ProductImage from '../../components/common/ProductImage'
import HeroSlider from '../../components/common/HeroSlider'
import SectionHeading from '../../components/common/SectionHeading'
import Loader from '../../components/common/Loader'

const ADVANTAGES = [
  { icon: Sparkles, title: 'Sélection soignée', text: 'Chaque pièce est choisie avec soin pour allier qualité et élégance.' },
  { icon: ShieldCheck, title: 'Achat en confiance', text: 'Commande directe via WhatsApp, échange simple et accompagnement personnalisé.' },
  { icon: Truck, title: 'Livraison au Togo', text: 'Nous organisons la livraison de vos commandes partout au Togo.' },
  { icon: Award, title: 'Prix justes', text: 'Des prix transparents en FCFA, sans frais cachés.' },
]

export default function Home() {
  const { get } = useSettings()
  const [categories, setCategories] = useState([])
  const [recent, setRecent] = useState([])
  const [popular, setPopular] = useState([])
  const [promos, setPromos] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loadingRecent, setLoadingRecent] = useState(true)
  const [loadingPopular, setLoadingPopular] = useState(true)
  const [loadingPromos, setLoadingPromos] = useState(true)

  const storeName = get('store_name', 'Ziyad_Choco Shop')
  const whatsapp = get('whatsapp_number')

  // Diaporama hero : l'image « bannière » (hero_image) ouvre le carrousel,
  // suivie des slides configurées dans l'admin (sans doublon si identiques).
  const heroSlides = (() => {
    const raw = get('hero_slides', [])
    const slides = (Array.isArray(raw) ? raw : []).filter((s) => s?.image)
    const heroImage = get('hero_image')
    const merged = []
    if (heroImage && !slides.some((s) => s.image === heroImage)) {
      merged.push({ image: heroImage, title: '', subtitle: '' })
    }
    return [...merged, ...slides]
  })()

  useEffect(() => {
    getCategories()
      .then((cats) => setCategories((cats.data || []).slice(0, 6)))
      .catch(() => {})
      .finally(() => setLoadingCategories(false))

    getProducts({ per_page: 8 })
      .then((products) => setRecent(products.data || []))
      .catch(() => {})
      .finally(() => setLoadingRecent(false))

    getFeaturedProducts('popular')
      .then((featured) => setPopular(featured.data || []))
      .catch(() => {})
      .finally(() => setLoadingPopular(false))

    getPromotions()
      .then((promotions) => setPromos(promotions.data || []))
      .catch(() => {})
      .finally(() => setLoadingPromos(false))
  }, [])

  return (
    <>
      <Helmet>
        <title>{storeName} — Mode & Accessoires au Togo</title>
        <meta name="description" content={get('store_description')} />
      </Helmet>

      {/* ===== Bannière hero (diaporama) ===== */}
      {heroSlides.length > 0 ? (
        <HeroSlider slides={heroSlides} whatsapp={whatsapp} />
      ) : (
        <section className="relative overflow-hidden bg-cocoa">
          <div className="absolute inset-0 bg-gradient-to-br from-cocoa to-ink" />
          <div className="relative mx-auto flex max-w-7xl flex-col items-start gap-6 px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              Boutique indépendante — Togo
            </p>
            <h1 className="max-w-2xl font-display text-4xl font-semibold leading-tight text-cream sm:text-5xl lg:text-6xl">
              L'élégance africaine, <span className="italic text-gold">à portée de main</span>
            </h1>
            <p className="max-w-xl text-cream/80">
              {storeName} vous propose pagnes wax & bazin, sacs, voiles, bijoux et accessoires.
              Découvrez notre collection et commandez en quelques clics via WhatsApp.
            </p>
          </div>
        </section>
      )}

      {/* ===== Catégories ===== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Nos univers"
          title="Explorez nos catégories"
          subtitle="De la pagne wax aux bijoux fins, trouvez l'inspiration qui vous ressemble."
        />
        {loadingCategories ? (
          <Loader />
        ) : categories.length === 0 ? (
          <p className="text-center text-ink/60">Catégories bientôt disponibles.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/boutique?categorie=${cat.slug}`}
                className="group overflow-hidden rounded-2xl border border-beige/40 bg-white text-center transition-shadow hover:shadow-md"
              >
                <ProductImage
                  src={cat.image}
                  alt={cat.name}
                  className="aspect-square w-full"
                />
                <div className="p-3">
                  <p className="text-sm font-medium text-ink group-hover:text-cocoa">{cat.name}</p>
                  <p className="text-xs text-ink/50">{cat.products_count ?? 0} produit{(cat.products_count ?? 0) > 1 ? 's' : ''}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
        <div className="mt-8 text-center">
          <Link to="/categories" className="inline-flex items-center gap-2 text-sm font-medium text-cocoa hover:text-gold">
            Voir toutes les catégories <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* ===== Promotions ===== */}
      {!loadingPromos && promos.length > 0 && (
        <section className="bg-sand/60 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionHeading eyebrow="Offres" title="Promotions en cours" />
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {promos.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== Nouveautés ===== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Fraîchement arrivés" title="Nouveautés" />
        {loadingRecent ? (
          <Loader />
        ) : recent.length === 0 ? (
          <p className="text-center text-ink/60">Nos nouveautés arrivent bientôt.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {recent.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* ===== Produits populaires ===== */}
      <section className="bg-sand/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Les préférés" title="Produits populaires" />
          {loadingPopular ? (
            <Loader />
          ) : popular.length === 0 ? (
            <p className="text-center text-ink/60">Nos produits populaires arrivent bientôt.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {popular.slice(0, 8).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ===== Avantages ===== */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Pourquoi nous" title="La promesse Ziyad_Choco Shop" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-beige/40 bg-white p-6 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold">
                <Icon size={22} />
              </div>
              <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ===== CTA WhatsApp ===== */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-cocoa px-6 py-14 text-center sm:px-12">
          <div className="absolute inset-0 opacity-10">
            <div className="h-full w-full bg-[radial-gradient(circle_at_top_right,_#C6A15B,_transparent_60%)]" />
          </div>
          <div className="relative">
            <h2 className="font-display text-3xl font-semibold text-cream sm:text-4xl">
              Une question ? Une commande ?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-cream/75">
              Notre équipe vous répond rapidement sur WhatsApp. Dites-nous ce que vous cherchez,
              nous vous orientons vers la pièce idéale.
            </p>
            {whatsapp && (
              <a
                href={whatsappLink(whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-8 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-105"
              >
                <MessageCircle size={18} /> Discuter sur WhatsApp
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
