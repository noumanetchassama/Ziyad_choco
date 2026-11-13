import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronLeft, ChevronRight, ImagePlus, Star, Trash2, Upload } from 'lucide-react'
import {
  adminCreateProduct,
  adminDeleteImage,
  adminGetProduct,
  adminReorderImages,
  adminSetPrimaryImage,
  adminUpdateProduct,
  adminUploadImages,
} from '../../api/admin'
import { getCategories } from '../../api/catalog'
import Loader from '../../components/common/Loader'
import ProductImage from '../../components/common/ProductImage'

const emptyForm = {
  category_id: '',
  name: '',
  description: '',
  price: '',
  old_price: '',
  color: '',
  size: '',
  dimensions: '',
  reference: '',
  is_available: true,
  is_published: false,
  is_featured: false,
}

const inputCls =
  'w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2.5 text-sm outline-none transition-colors focus:border-cocoa'

export default function ProductForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const fileInput = useRef(null)

  const [form, setForm] = useState(emptyForm)
  const [categories, setCategories] = useState([])
  const [images, setImages] = useState([])
  const [newFiles, setNewFiles] = useState([])
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }))

  useEffect(() => {
    getCategories().then((r) => setCategories(r.data || [])).catch(() => {})
    if (isEdit) {
      adminGetProduct(id)
        .then((res) => {
          const p = res.data
          setForm({
            category_id: p.category?.id || '',
            name: p.name,
            description: p.description || '',
            price: p.price,
            old_price: p.old_price ?? '',
            color: p.color || '',
            size: p.size || '',
            dimensions: p.dimensions || '',
            reference: p.reference || '',
            is_available: p.is_available,
            is_published: p.is_published,
            is_featured: p.is_featured,
          })
          setImages(p.images || [])
        })
        .catch(() => setError('Produit introuvable.'))
        .finally(() => setLoading(false))
    }
  }, [id, isEdit])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    const payload = {
      ...form,
      price: Number(form.price),
      old_price: form.old_price === '' ? null : Number(form.old_price),
      category_id: Number(form.category_id),
    }

    try {
      let productId = id
      if (isEdit) {
        await adminUpdateProduct(id, payload)
      } else {
        const res = await adminCreateProduct(payload)
        productId = res.data.id
      }

      // Upload des nouvelles images si présentes
      if (newFiles.length > 0 && productId) {
        setUploading(true)
        await adminUploadImages(productId, newFiles)
      }

      setSuccess(isEdit ? 'Produit mis à jour.' : 'Produit créé avec succès.')
      if (!isEdit) {
        setTimeout(() => navigate(`/admin/produits/${productId}`), 800)
      } else {
        const res = await adminGetProduct(id)
        setImages(res.data.images || [])
        setNewFiles([])
      }
    } catch (err) {
      const errs = err.response?.data?.errors
      setError(errs ? Object.values(errs).flat().join(' ') : 'Erreur lors de l\'enregistrement.')
    } finally {
      setSaving(false)
      setUploading(false)
    }
  }

  const handleUploadNow = async () => {
    if (!newFiles.length || !id) return
    setUploading(true)
    setError('')
    try {
      await adminUploadImages(id, newFiles)
      const res = await adminGetProduct(id)
      setImages(res.data.images || [])
      setNewFiles([])
      setSuccess('Images ajoutées.')
    } catch {
      setError('Erreur lors de l\'upload des images.')
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteImage = async (imageId) => {
    if (!window.confirm('Supprimer cette image ?')) return
    try {
      const res = await adminDeleteImage(id, imageId)
      setImages(res.data.images || [])
    } catch {
      setError('Erreur lors de la suppression de l\'image.')
    }
  }

  const handleSetPrimary = async (imageId) => {
    try {
      const res = await adminSetPrimaryImage(id, imageId)
      setImages(res.data.images || [])
    } catch {
      setError('Erreur.')
    }
  }

  const handleMove = async (index, direction) => {
    const target = index + direction
    if (target < 0 || target >= images.length) return
    const reordered = [...images]
    ;[reordered[index], reordered[target]] = [reordered[target], reordered[index]]
    try {
      const res = await adminReorderImages(id, reordered.map((img) => img.id))
      setImages(res.data.images || [])
    } catch {
      setError('Erreur lors du réordonnancement.')
    }
  }

  if (loading) return <Loader label="Chargement du produit…" />

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/admin/produits" className="mb-6 inline-flex items-center gap-2 text-sm text-ink/50 hover:text-cocoa">
        <ArrowLeft size={15} /> Retour aux produits
      </Link>

      <h1 className="mb-8 font-display text-3xl font-semibold text-ink">
        {isEdit ? 'Modifier le produit' : 'Nouveau produit'}
      </h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* ===== Informations ===== */}
        <section className="rounded-2xl border border-beige/40 bg-white p-6">
          <h2 className="mb-5 font-display text-lg font-semibold text-ink">Informations</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Nom du produit *</label>
              <input required value={form.name} onChange={(e) => set('name', e.target.value)} className={inputCls} placeholder="Ex : Wax Élégance Or" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Catégorie *</label>
              <select required value={form.category_id} onChange={(e) => set('category_id', e.target.value)} className={inputCls}>
                <option value="">Choisir…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Prix (FCFA) *</label>
              <input required type="number" min="0" value={form.price} onChange={(e) => set('price', e.target.value)} className={inputCls} placeholder="15000" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Ancien prix (promo, FCFA)</label>
              <input type="number" min="0" value={form.old_price} onChange={(e) => set('old_price', e.target.value)} className={inputCls} placeholder="18000" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Référence</label>
              <input value={form.reference} onChange={(e) => set('reference', e.target.value)} className={inputCls} placeholder="ZC-0001" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Description</label>
              <textarea rows={5} value={form.description} onChange={(e) => set('description', e.target.value)} className={inputCls} placeholder="Décrivez le produit : matière, usage, finitions…" />
            </div>
          </div>
        </section>

        {/* ===== Variantes ===== */}
        <section className="rounded-2xl border border-beige/40 bg-white p-6">
          <h2 className="mb-5 font-display text-lg font-semibold text-ink">Variantes & dimensions</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Couleur</label>
              <input value={form.color} onChange={(e) => set('color', e.target.value)} className={inputCls} placeholder="Ex : Rouge" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Taille</label>
              <input value={form.size} onChange={(e) => set('size', e.target.value)} className={inputCls} placeholder="Ex : M/L ou 6 yards" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink/70">Dimensions</label>
              <input value={form.dimensions} onChange={(e) => set('dimensions', e.target.value)} className={inputCls} placeholder="Ex : 55 x 40 cm" />
            </div>
          </div>
        </section>

        {/* ===== Visibilité ===== */}
        <section className="rounded-2xl border border-beige/40 bg-white p-6">
          <h2 className="mb-5 font-display text-lg font-semibold text-ink">Visibilité</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { key: 'is_available', label: 'Disponible', hint: 'Le produit peut être commandé' },
              { key: 'is_published', label: 'Publié', hint: 'Visible dans le catalogue public' },
              { key: 'is_featured', label: 'Populaire', hint: 'Mis en avant (section populaires)' },
            ].map(({ key, label, hint }) => (
              <label key={key} className="flex cursor-pointer items-start gap-3 rounded-xl border border-beige/40 p-4 transition-colors hover:border-cocoa/40">
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => set(key, e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#684B3C]"
                />
                <span>
                  <span className="block text-sm font-medium text-ink">{label}</span>
                  <span className="block text-xs text-ink/45">{hint}</span>
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* ===== Images (édition uniquement) ===== */}
        {isEdit && (
          <section className="rounded-2xl border border-beige/40 bg-white p-6">
            <h2 className="mb-1 font-display text-lg font-semibold text-ink">Photos du produit</h2>
            <p className="mb-5 text-sm text-ink/50">
              JPG, PNG ou WebP — 2 Mo max par image, jusqu'à 10 par envoi (répétez « Ajouter » pour plus).
              Survolez une photo pour la définir principale, la réordonner ou la supprimer.
              La galerie de la fiche produit affiche toutes les photos dans cet ordre.
            </p>

            <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
              {images.map((img, i) => (
                <div key={img.id} className="group relative aspect-square overflow-hidden rounded-xl border border-beige/40">
                  <ProductImage src={img.url} alt="" className="h-full w-full" />
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-ink/50 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {i + 1}
                  </span>
                  {img.is_primary && (
                    <span className="absolute right-1.5 top-1.5 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold text-white">PRINCIPALE</span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-ink/60 p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <div className="flex gap-0.5">
                      <button type="button" onClick={() => handleMove(i, -1)} disabled={i === 0} title="Déplacer à gauche" className="rounded p-1 text-cream hover:bg-white/20 disabled:opacity-30">
                        <ChevronLeft size={14} />
                      </button>
                      <button type="button" onClick={() => handleMove(i, 1)} disabled={i === images.length - 1} title="Déplacer à droite" className="rounded p-1 text-cream hover:bg-white/20 disabled:opacity-30">
                        <ChevronRight size={14} />
                      </button>
                    </div>
                    <div className="flex gap-1">
                      {!img.is_primary && (
                        <button type="button" onClick={() => handleSetPrimary(img.id)} title="Définir principale" className="rounded p-1 text-gold hover:bg-white/20">
                          <Star size={14} />
                        </button>
                      )}
                      <button type="button" onClick={() => handleDeleteImage(img.id)} title="Supprimer" className="rounded p-1 text-red-300 hover:bg-white/20">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => fileInput.current?.click()}
                className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-beige text-ink/40 transition-colors hover:border-cocoa hover:text-cocoa"
              >
                <ImagePlus size={20} />
                <span className="text-xs">Ajouter</span>
              </button>
            </div>

            {newFiles.length > 0 && (
              <div className="mt-4 flex items-center justify-between rounded-xl bg-sand/60 px-4 py-3">
                <p className="text-sm text-ink/70">{newFiles.length} nouvelle(s) image(s) sélectionnée(s)</p>
                <button
                  type="button"
                  onClick={handleUploadNow}
                  disabled={uploading}
                  className="flex items-center gap-2 rounded-full bg-cocoa px-4 py-2 text-xs font-medium text-cream disabled:opacity-60"
                >
                  <Upload size={14} /> {uploading ? 'Envoi…' : 'Envoyer maintenant'}
                </button>
              </div>
            )}

            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="hidden"
              onChange={(e) => setNewFiles(Array.from(e.target.files || []))}
            />
          </section>
        )}

        {/* Alertes + submit */}
        {error && <p className="rounded-xl bg-red-50 px-5 py-3.5 text-sm text-red-700">{error}</p>}
        {success && <p className="rounded-xl bg-emerald-50 px-5 py-3.5 text-sm text-emerald-700">{success}</p>}

        <div className="flex items-center gap-3 pb-8">
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-full bg-cocoa px-8 py-3 text-sm font-semibold text-cream transition-colors hover:bg-ink disabled:opacity-60"
          >
            {saving ? 'Enregistrement…' : isEdit ? 'Enregistrer les modifications' : 'Créer le produit'}
          </button>
          {!isEdit && newFiles.length > 0 && (
            <p className="text-xs text-ink/50">Les images seront envoyées après la création.</p>
          )}
        </div>
      </form>
    </div>
  )
}
