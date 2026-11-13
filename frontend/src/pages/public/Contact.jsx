import { Helmet } from 'react-helmet-async'
import { Clock, ThumbsUp, Camera, MapPin, MessageCircle, Music2, Phone } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'
import { whatsappLink } from '../../utils/format'

export default function Contact() {
  const { get } = useSettings()
  const storeName = get('store_name', 'Ziyad_Choco Shop')
  const whatsapp = get('whatsapp_number')
  const phone = get('phone')
  const address = get('address')
  const hours = get('opening_hours')
  const fb = get('facebook_url')
  const ig = get('instagram_url')
  const tt = get('tiktok_url')

  const cards = [
    whatsapp && {
      icon: MessageCircle,
      title: 'WhatsApp',
      value: whatsapp,
      href: whatsappLink(whatsapp),
      accent: true,
    },
    phone && phone !== 'À DÉFINIR' && {
      icon: Phone,
      title: 'Téléphone',
      value: phone,
      href: `tel:${phone.replace(/\s/g, '')}`,
    },
    address && {
      icon: MapPin,
      title: 'Adresse',
      value: address,
    },
    hours && {
      icon: Clock,
      title: 'Horaires',
      value: hours,
    },
  ].filter(Boolean)

  const socials = [
    ig && { icon: Camera, label: 'Instagram', href: ig },
    fb && { icon: ThumbsUp, label: 'Facebook', href: fb },
    tt && { icon: Music2, label: 'TikTok', href: tt },
  ].filter(Boolean)

  return (
    <>
      <Helmet>
        <title>Contact — {storeName}</title>
        <meta name="description" content={`Contactez ${storeName} au Togo : WhatsApp, téléphone, adresse et horaires.`} />
      </Helmet>

      <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <header className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Nous sommes là pour vous</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink">Contact</h1>
          <p className="mx-auto mt-3 max-w-lg text-ink/60">
            Une question sur un produit, une commande ou une disponibilité ? Écrivez-nous, nous répondons vite.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2">
          {cards.map(({ icon: Icon, title, value, href, accent }) => {
            const inner = (
              <>
                <div className={`mb-3 flex h-11 w-11 items-center justify-center rounded-full ${accent ? 'bg-[#25D366]/15 text-[#128C4B]' : 'bg-gold/15 text-gold'}`}>
                  <Icon size={20} />
                </div>
                <h2 className="text-sm font-semibold uppercase tracking-wider text-ink/50">{title}</h2>
                <p className="mt-1.5 font-medium text-ink">{value}</p>
              </>
            )
            const cls = 'block rounded-2xl border border-beige/40 bg-white p-6 transition-shadow hover:shadow-md'
            return href ? (
              <a key={title} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={cls}>
                {inner}
              </a>
            ) : (
              <div key={title} className={cls}>{inner}</div>
            )
          })}
        </div>

        {socials.length > 0 && (
          <div className="mt-10 rounded-2xl border border-beige/40 bg-white p-6 text-center">
            <h2 className="font-display text-lg font-semibold text-ink">Suivez-nous</h2>
            <div className="mt-4 flex justify-center gap-4">
              {socials.map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-cocoa/5 text-cocoa transition-colors hover:bg-cocoa hover:text-cream"
                >
                  <Icon size={20} />
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
