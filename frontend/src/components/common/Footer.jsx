import { Link } from 'react-router-dom'
import { ThumbsUp, Camera, MapPin, MessageCircle, Music2, Phone } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import { whatsappLink } from '../../utils/format'

export default function Footer() {
  const { get } = useSettings()
  const storeName = get('store_name', 'Ziyad_Choco Shop')
  const phone = get('phone')
  const whatsapp = get('whatsapp_number')
  const address = get('address')
  const hours = get('opening_hours')
  const fb = get('facebook_url')
  const ig = get('instagram_url')
  const tt = get('tiktok_url')

  return (
    <footer className="mt-20 bg-cocoa text-cream">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {/* Marque */}
        <div>
          <p className="font-display text-2xl font-semibold">
            Ziyad<span className="text-gold">_Choco</span>{' '}
            <span className="font-body text-xs font-light uppercase tracking-widest text-cream/60">shop</span>
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cream/70">
            {get('store_description', 'Boutique de mode et accessoires au Togo.')}
          </p>
          <div className="mt-5 flex gap-3">
            {ig && (
              <a href={ig} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="rounded-full bg-cream/10 p-2.5 transition-colors hover:bg-gold">
                <Camera size={18} />
              </a>
            )}
            {fb && (
              <a href={fb} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="rounded-full bg-cream/10 p-2.5 transition-colors hover:bg-gold">
                <ThumbsUp size={18} />
              </a>
            )}
            {tt && (
              <a href={tt} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="rounded-full bg-cream/10 p-2.5 transition-colors hover:bg-gold">
                <Music2 size={18} />
              </a>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-widest text-gold">Navigation</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            {[
              ['/', 'Accueil'],
              ['/boutique', 'Boutique'],
              ['/categories', 'Catégories'],
              ['/a-propos', 'À propos'],
              ['/contact', 'Contact'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className="text-cream/70 transition-colors hover:text-cream">{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-widest text-gold">Contact</h4>
          <ul className="mt-4 space-y-3 text-sm text-cream/70">
            {phone && phone !== 'À DÉFINIR' && (
              <li className="flex items-start gap-2.5">
                <Phone size={16} className="mt-0.5 shrink-0 text-gold" />
                <a href={`tel:${phone.replace(/\s/g, '')}`} className="hover:text-cream">{phone}</a>
              </li>
            )}
            {whatsapp && (
              <li className="flex items-start gap-2.5">
                <MessageCircle size={16} className="mt-0.5 shrink-0 text-gold" />
                <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" className="hover:text-cream">
                  {whatsapp}
                </a>
              </li>
            )}
            {address && (
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-gold" />
                <span>{address}</span>
              </li>
            )}
          </ul>
        </div>

        {/* Horaires */}
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-widest text-gold">Horaires</h4>
          <p className="mt-4 text-sm leading-relaxed text-cream/70">
            {hours || 'Nous contacter pour les horaires.'}
          </p>
          <p className="mt-4 text-xs text-cream/50">
            Commandes & questions via WhatsApp, rapidement et sans frais.
          </p>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-cream/50 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {storeName}. Tous droits réservés.</p>
          <p>Fait avec soin à Lomé, Togo.</p>
        </div>
      </div>
    </footer>
  )
}
