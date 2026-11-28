import { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, ImagePlus, Plus, Trash2 } from 'lucide-react'
import { adminGetSettings, adminUpdateSettings } from '../../api/admin'
import { useSettings } from '../../context/SettingsContext'
import Loader from '../../components/common/Loader'

const FIELDS = [
  { section: 'Général', fields: [
    { key: 'store_name', label: 'Nom de la boutique', type: 'text' },
    { key: 'store_description', label: 'Description courte', type: 'textarea' },
    { key: 'logo', label: 'Logo', type: 'image', accept: 'image/jpeg,image/png,image/webp,image/svg+xml' },
  ]},
  { section: 'Contact', fields: [
    { key: 'whatsapp_number', label: 'Numéro WhatsApp (format international, ex : 22890000000)', type: 'text' },
    { key: 'phone', label: 'Numéro de téléphone', type: 'text' },
    { key: 'address', label: 'Adresse', type: 'text' },
    { key: 'opening_hours', label: 'Horaires d\'ouverture', type: 'text' },
  ]},
  { section: 'Réseaux sociaux', fields: [
    { key: 'facebook_url', label: 'URL Facebook', type: 'text' },
    { key: 'instagram_url', label: 'URL Instagram', type: 'text' },
    { key: 'tiktok_url', label: 'URL TikTok', type: 'text' },
  ]},
  { section: 'Page À propos', fields: [
    { key: 'about_story', label: "Histoire de la boutique", type: 'textarea' },
    { key: 'about_mission', label: 'Mission', type: 'textarea' },
    { key: 'about_values', label: 'Valeurs (séparées par ·)', type: 'textarea' },
  ]},
]

const inputCls =
  'w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2.5 text-sm outline-none transition-colors focus:border-cocoa'

export default function Settings() {
  const { get: publicGet } = useSettings()
  const [values, setValues] = useState({})
  const [files, setFiles] = useState({})
  const [slides, setSlides] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

 useEffect(() => {
  adminGetSettings()
    .then((r) => {
      const obj = {}
      ;(r.data || []).forEach((s) => {
        obj[s.key] = s.value
      })
      setValues(obj)

      // Diaporama hero : JSON vers état éditable
      try {
        const raw = obj.hero_slides ? JSON.parse(obj.hero_slides) : []

        setSlides(
        (Array.isArray(raw) ? raw : []).map((s) => ({
          title: s.title || '',
          subtitle: s.subtitle || '',
          image: s.image || s.path || null,
          preview: s.image || s.path || null,
          public_id: s.public_id ?? null,
          file: null,
        }))
      )
      } catch {
        setSlides([])
      }
    })
    .catch(() => {})
    .finally(() => setLoading(false))
  }, [])

  const setValue = (key, value) => setValues((v) => ({ ...v, [key]: value }))
  const setFile = (key, file) => setFiles((f) => ({ ...f, [key]: file }))

  // ===== Diaporama hero =====
  const updateSlide = (i, field, val) =>
    setSlides((s) => s.map((sl, idx) => (idx === i ? { ...sl, [field]: val } : sl)))

  const setSlideFile = (i, file) => {
    if (!file) return
    if (file.size > 10 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Photo trop lourde (max 10 Mo) : ' + file.name })
      return
    }

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage({ type: 'error', text: 'Format non supporte (JPG, PNG ou WebP) : ' + file.name })
      return
    }
  updateSlide(i, 'file', file)
  updateSlide(i, 'preview', URL.createObjectURL(file))
  updateSlide(i, 'public_id', null)
  }

  const moveSlide = (i, dir) => {
    setSlides((s) => {
      const j = i + dir
      if (j < 0 || j >= s.length) return s
      const copy = [...s]
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
      return copy
    })
  }

  const removeSlide = (i) => setSlides((s) => s.filter((_, idx) => idx !== i))
  const addSlide = () =>
  setSlides((s) => [
    ...s,
    {
      title: '',
      subtitle: '',
      image: null,
      preview: null,
      public_id: null,
      file: null,
    },
  ])
  const buildSlidesPayload = () => {
    const valid = slides.filter((s) => s.image || s.file || s.preview)
    const slideFiles = []
    const payload = valid.map((s) => {
          const entry = {
        title: s.title,
        subtitle: s.subtitle,
        image: s.file ? null : s.image,
        public_id: s.file ? null : (s.public_id ?? null),
      }
      if (s.file) {
        entry.new_image = slideFiles.length
        slideFiles.push(s.file)
      }
      return entry
    })
    return { payload, slideFiles }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setMessage({ type: '', text: '' })
    try {
      const { payload: heroSlides, slideFiles } = buildSlidesPayload()
      await adminUpdateSettings(
        { ...values, hero_slides: heroSlides },
        { ...files, slide_files: slideFiles }
      )
      setMessage({ type: 'success', text: 'Paramètres enregistrés avec succès.' })
      setFiles({})
      // Recharger les settings publics du site
      window.location.reload()
    } catch (err) {
      const errs = err.response?.data?.errors
      const detail = errs ? Object.values(errs).flat().join(' ') : null
      setMessage({
        type: 'error',
        text: detail || err.response?.data?.message || 'Erreur lors de l\'enregistrement.',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader />

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-2 font-display text-3xl font-semibold text-ink">Paramètres de la boutique</h1>
      <p className="mb-8 text-sm text-ink/50">
        Nom actuel affiché : <strong>{publicGet('store_name', 'Ziyad_Choco Shop')}</strong>
      </p>

      <form onSubmit={handleSubmit} className="space-y-8">
        {FIELDS.map(({ section, fields }) => (
          <section key={section} className="rounded-2xl border border-beige/40 bg-white p-6">
            <h2 className="mb-5 font-display text-lg font-semibold text-ink">{section}</h2>
            <div className="space-y-5">
              {fields.map(({ key, label, type, accept }) => (
                <div key={key}>
                  <label className="mb-1.5 block text-sm font-medium text-ink/70">{label}</label>
                  {type === 'textarea' ? (
                    <textarea
                      rows={type === 'textarea' && key === 'store_description' ? 2 : 4}
                      value={values[key] || ''}
                      onChange={(e) => setValue(key, e.target.value)}
                      className={inputCls}
                    />
                  ) : type === 'image' ? (
                    <div className="flex items-center gap-4">
                      {(values[key] || files[key]) && (
                        <img
                          src={files[key] ? URL.createObjectURL(files[key]) : values[key]}
                          alt={label}
                          className="h-16 w-16 rounded-xl border border-beige/40 object-cover"
                        />
                      )}
                      <input
                        type="file"
                        accept={accept}
                        onChange={(e) => setFile(key, e.target.files?.[0] || null)}
                        className="w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cocoa file:px-4 file:py-1.5 file:text-xs file:font-medium file:text-cream"
                      />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={values[key] || ''}
                      onChange={(e) => setValue(key, e.target.value)}
                      className={inputCls}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* ===== Diaporama hero ===== */}
        <section className="rounded-2xl border border-beige/40 bg-white p-6">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">Diaporama d'accueil (hero)</h2>
            <button
              type="button"
              onClick={addSlide}
              disabled={slides.length >= 8}
              className="flex items-center gap-1.5 rounded-full bg-cocoa px-4 py-2 text-xs font-medium text-cream disabled:opacity-50"
            >
              <Plus size={14} /> Ajouter une diapositive
            </button>
          </div>
          <p className="mb-5 text-sm text-ink/50">
            La bannière ci-dessous est toujours affichée en 1re diapositive ; les diapositive ajoutées ici s'enchaînent après.
            Photos JPG/PNG/WebP jusqu'à 10 Mo, défilement automatique toutes les 6 secondes.
          </p>

          {/* Bannière principale : 1re diapositive du carrousel */}
          <div className="mb-5 flex items-center gap-4 rounded-xl border border-beige/40 bg-cream/30 p-4">
            {(values.hero_image || files.hero_image) && (
              <img
                src={files.hero_image ? URL.createObjectURL(files.hero_image) : values.hero_image}
                alt="Bannière d'accueil"
                className="h-16 w-28 shrink-0 rounded-lg border border-beige/40 object-cover"
              />
            )}
            <div className="min-w-0 flex-1">
              <label className="mb-1.5 block text-sm font-medium text-ink/70">
                Bannière d'accueil — 1re diapositive
              </label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setFile('hero_image', e.target.files?.[0] || null)}
                className="w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cocoa file:px-4 file:py-1.5 file:text-xs file:font-medium file:text-cream"
              />
            </div>
          </div>

          {slides.length === 0 ? (
            <p className="rounded-xl bg-sand/50 px-4 py-6 text-center text-sm text-ink/50">
              Aucun diaporama configuré — la bannière d'accueil utilise l'image unique ci-dessus.
            </p>
          ) : (
            <div className="space-y-4">
              {slides.map((slide, i) => (
                <div key={i} className="flex flex-col gap-4 rounded-xl border border-beige/40 p-4 sm:flex-row">
                  {/* Aperçu + actions */}
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-sand sm:aspect-auto sm:h-28 sm:w-44">
                    {slide.preview ? (
                      <img src={slide.preview} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-ink/30">
                        <ImagePlus size={22} />
                      </div>
                    )}
                    <span className="absolute left-2 top-2 rounded-full bg-ink/60 px-2 py-0.5 text-[10px] font-bold text-white">
                      {i + 1}
                    </span>
                  </div>

                  <div className="flex-1 space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={slide.title}
                        onChange={(e) => updateSlide(i, 'title', e.target.value)}
                        placeholder="Titre (ex : Nouveau arrive)"
                        className={inputCls}
                      />
                      <input
                        type="text"
                        value={slide.subtitle}
                        onChange={(e) => updateSlide(i, 'subtitle', e.target.value)}
                        placeholder="Sous-titre (optionnel)"
                        className={inputCls}
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="cursor-pointer rounded-full border border-beige/60 px-4 py-2 text-xs font-medium text-ink/60 transition-colors hover:border-cocoa hover:text-cocoa">
                        {slide.file ? 'Changer la photo' : slide.image ? 'Remplacer la photo' : 'Choisir une photo'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(e) => setSlideFile(i, e.target.files?.[0])}
                        />
                      </label>
                      {slide.file && <span className="text-xs text-gold">{slide.file.name}</span>}
                      {!slide.image && !slide.file && !slide.preview && (
                        <span className="text-xs text-red-600">Photo requise pour afficher cette diapositive.</span>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-row gap-1 sm:flex-col">
                    <button type="button" onClick={() => moveSlide(i, -1)} disabled={i === 0} className="rounded-lg p-2 text-ink/40 hover:bg-sand disabled:opacity-30" title="Monter">
                      <ChevronUp size={16} />
                    </button>
                    <button type="button" onClick={() => moveSlide(i, 1)} disabled={i === slides.length - 1} className="rounded-lg p-2 text-ink/40 hover:bg-sand disabled:opacity-30" title="Descendre">
                      <ChevronDown size={16} />
                    </button>
                    <button type="button" onClick={() => removeSlide(i)} className="rounded-lg p-2 text-ink/40 hover:bg-red-50 hover:text-red-700" title="Supprimer">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {message.text && (
          <p className={`rounded-xl px-5 py-3.5 text-sm ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {message.text}
          </p>
        )}

        <div className="flex items-center gap-3 pb-10">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-full bg-cocoa px-8 py-3 text-sm font-semibold text-cream transition-colors hover:bg-ink disabled:opacity-60"
          >
            <ImagePlus size={16} /> {saving ? 'Enregistrement…' : 'Enregistrer les paramètres'}
          </button>
        </div>
      </form>
    </div>
  )
}
