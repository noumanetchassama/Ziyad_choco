import { Link } from 'react-router-dom'
import { formatPrice } from '../../utils/format'
import ProductImage from './ProductImage'

export default function ProductCard({ product }) {
  const hasPromo = product.old_price && product.old_price > product.price
  const discount = hasPromo ? Math.round(((product.old_price - product.price) / product.old_price) * 100) : 0

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-beige/40 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg">
      <Link to={`/boutique/${product.slug}`} className="relative block">
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-[4/5] w-full transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {hasPromo && (
          <span className="absolute left-3 top-3 rounded-full bg-cocoa px-3 py-1 text-xs font-semibold text-cream">
            -{discount}%
          </span>
        )}
        {!product.is_available && (
          <span className="absolute right-3 top-3 rounded-full bg-ink/70 px-3 py-1 text-xs font-medium text-white">
            Indisponible
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs uppercase tracking-wider text-gold">{product.category?.name}</p>
        <Link to={`/boutique/${product.slug}`}>
          <h3 className="font-display text-lg leading-snug text-ink transition-colors group-hover:text-cocoa">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="text-lg font-semibold text-cocoa">{formatPrice(product.price)}</span>
          {hasPromo && (
            <span className="text-sm text-ink/40 line-through">{formatPrice(product.old_price)}</span>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <span className={`text-xs font-medium ${product.is_available ? 'text-emerald-700' : 'text-red-700'}`}>
            {product.is_available ? 'En stock' : 'Rupture'}
          </span>
          <Link
            to={`/boutique/${product.slug}`}
            className="rounded-full border border-cocoa/30 px-4 py-1.5 text-xs font-medium text-cocoa transition-colors hover:bg-cocoa hover:text-cream"
          >
            Voir le produit
          </Link>
        </div>
      </div>
    </div>
  )
}
