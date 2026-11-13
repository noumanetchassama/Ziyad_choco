import { Helmet } from 'react-helmet-async'
import { Heart, Leaf, Users } from 'lucide-react'
import { useSettings } from '../../context/SettingsContext'

export default function About() {
  const { get } = useSettings()
  const storeName = get('store_name', 'Ziyad_Choco Shop')

  const values = get('about_values', '')
    .split('·')
    .map((v) => v.trim())
    .filter(Boolean)

  return (
    <>
      <Helmet>
        <title>À propos — {storeName}</title>
        <meta name="description" content={`Découvrez ${storeName}, boutique de mode et accessoires au Togo.`} />
      </Helmet>

      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <header className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">Notre histoire</p>
          <h1 className="mt-2 font-display text-4xl font-semibold text-ink sm:text-5xl">
            {storeName}
          </h1>
        </header>

        <section className="prose prose-stone mx-auto max-w-none">
          <div className="whitespace-pre-line rounded-2xl border border-beige/40 bg-white p-8 leading-relaxed text-ink/75 sm:p-10">
            {get('about_story', 'Texte à venir.')}
          </div>
        </section>

        <section className="mt-12 grid gap-6 sm:grid-cols-3">
          {[
            { icon: Heart, title: 'Notre mission', text: get('about_mission', '') },
            { icon: Leaf, title: 'Nos valeurs', text: values.length ? values.join(' · ') : '' },
            { icon: Users, title: 'Notre engagement', text: 'Une relation de confiance avec chaque cliente, du premier message WhatsApp à la réception de la commande.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-beige/40 bg-white p-6">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-gold/15 text-gold">
                <Icon size={20} />
              </div>
              <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/60">{text}</p>
            </div>
          ))}
        </section>
      </div>
    </>
  )
}
