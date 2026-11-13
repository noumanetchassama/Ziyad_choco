import { useState } from 'react'

/**
 * Image produit avec image par défaut si absente ou en cas d'erreur.
 */
export default function ProductImage({ src, alt, className = '' }) {
  const [error, setError] = useState(false)
  const [loaded, setLoaded] = useState(false)

  if (!src || error) {
    return (
      <div className={`flex items-center justify-center bg-sand ${className}`}>
        <span className="font-display text-4xl text-beige select-none">ZC</span>
      </div>
    )
  }

  return (
    <div className={`relative overflow-hidden bg-sand ${className}`}>
      {!loaded && <div className="absolute inset-0 animate-pulse bg-sand" />}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setError(true)}
        className={`h-full w-full object-cover transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}
