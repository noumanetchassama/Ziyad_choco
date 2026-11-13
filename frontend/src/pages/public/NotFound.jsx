import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>Page introuvable — Ziyad_Choco Shop</title>
      </Helmet>
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6">
        <p className="font-display text-7xl font-semibold text-gold">404</p>
        <h1 className="mt-4 font-display text-3xl font-semibold text-ink">Page introuvable</h1>
        <p className="mt-3 text-ink/60">La page que vous cherchez n'existe pas ou a été déplacée.</p>
        <Link
          to="/"
          className="mt-8 inline-block rounded-full bg-cocoa px-8 py-3 text-sm font-medium text-cream transition-colors hover:bg-ink"
        >
          Retour à l'accueil
        </Link>
      </div>
    </>
  )
}
