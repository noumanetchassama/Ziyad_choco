import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react'

const DURATION = 6000

/**
 * Diaporama hero : images en fond (zoom léger), texte par slide,
 * flèches + indicateurs, défilement automatique.
 * Mobile : photo entière visible (object-contain) sur fond flouté.
 * Desktop : rendu plein écran (object-cover).
 */
export default function HeroSlider({ slides = [], whatsapp }) {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const timer = useRef(null)

  const count = slides.length

  const go = useCallback(
    (i) => setIndex((prev) => ((prev + i) % count + count) % count),
    [count]
  )

  useEffect(() => {
    if (count <= 1 || paused) return
    timer.current = setInterval(() => go(1), DURATION)
    return () => clearInterval(timer.current)
  }, [count, paused, go])

  if (count === 0) return null

  return (
    <section
      className="relative h-[70vh] min-h-[480px] max-h-[720px] overflow-hidden bg-cocoa"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Slides */}
      {slides.map((slide, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === index ? 'opacity-100' : 'opacity-0'}`}
        >
          {/* Fond flouté mobile : remplit les bandes de object-contain */}
          <img
            src={slide.image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl sm:hidden"
          />
          <img
            src={slide.image}
            alt={slide.title || ''}
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={i === 0 ? 'high' : 'auto'}
            className={`absolute inset-0 h-full w-full object-contain object-center sm:object-cover ${i === index ? 'animate-kenburns' : ''}`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/40 to-ink/10" />
        </div>
      ))}

      {/* Contenu */}
      <div className="relative mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {slides.map((slide, i) => (
          <div
            key={i}
            className={`absolute inset-0 flex items-center transition-all duration-700 ${
              i === index ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0 pointer-events-none'
            }`}
          >
            <div className="w-full max-w-2xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
                Ziyad_Choco Shop — Togo
              </p>
              <h1 className="font-display text-4xl font-semibold leading-tight text-cream sm:text-5xl lg:text-6xl">
                {slide.title || "L'élégance africaine, à portée de main"}
              </h1>
              <p className="mt-4 max-w-xl text-base text-cream/80 sm:text-lg">
                {slide.subtitle || "Pagnes wax & bazin, sacs, voiles, bijoux et accessoires. Commandez en quelques clics via WhatsApp."}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to="/boutique"
                  className="inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3 text-sm font-semibold text-ink transition-colors hover:bg-cream"
                >
                  Découvrir la boutique <ArrowRight size={16} />
                </Link>
                {whatsapp && (
                  <a
                    href={`https://wa.me/${String(whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent('Bonjour Ziyad_Choco Shop !')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-cream/40 px-7 py-3 text-sm font-semibold text-cream transition-colors hover:bg-cream/10"
                  >
                    <MessageCircle size={16} /> Commander sur WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Flèches */}
      {count > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            aria-label="Slide précédente"
            className="absolute left-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/30 bg-ink/20 text-cream backdrop-blur-sm transition-colors hover:bg-ink/40"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => go(1)}
            aria-label="Slide suivante"
            className="absolute right-4 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/30 bg-ink/20 text-cream backdrop-blur-sm transition-colors hover:bg-ink/40"
          >
            <ChevronRight size={20} />
          </button>

          {/* Indicateurs */}
          <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Aller à la slide ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? 'w-8 bg-gold' : 'w-2 bg-cream/50 hover:bg-cream/80'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  )
}
