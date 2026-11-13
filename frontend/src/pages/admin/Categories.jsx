import { useEffect, useRef, useState } from 'react'
import { Pencil, Plus, Trash2, X } from 'lucide-react'
import { adminCreateCategory, adminDeleteCategory, adminGetCategories, adminUpdateCategory } from '../../api/admin'
import Loader from '../../components/common/Loader'
import ProductImage from '../../components/common/ProductImage'

const emptyForm = { name: '', description: '', is_active: true, sort_order: 0, image: null }

export default function Categories() {
  const [categories, setCategories] = useState({ data: [], current_page: 1, last_page: 1 })
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null | 'new' | category object
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reassign, setReassign] = useState(null) // { category, count }
  const [reassignTo, setReassignTo] = useState('')
  const fileRef = useRef(null)

  const load = () => {
    setLoading(true)
    adminGetCategories({ per_page: 100 })
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const openNew = () => { setEditing('new'); setForm(emptyForm); setError('') }
  const openEdit = (cat) => {
    setEditing(cat)
    setForm({
      name: cat.name,
      description: cat.description || '',
      is_active: cat.is_active,
      sort_order: cat.sort_order ?? 0,
      image: null,
    })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const data = { ...form, image: form.image || undefined }
      if (editing === 'new') {
        await adminCreateCategory(data)
      } else {
        await adminUpdateCategory(editing.id, data)
      }
      setEditing(null)
      setNotice('Catégorie enregistrée.')
      load()
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'enregistrement.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (cat) => {
    if (!window.confirm(`Supprimer la catégorie « ${cat.name} » ?`)) return
    try {
      await adminDeleteCategory(cat.id)
      setNotice('Catégorie supprimée.')
      load()
    } catch (err) {
      const res = err.response?.data
      if (res?.requires_reassignment) {
        setReassign({ category: cat, count: res.products_count })
      } else {
        alert(res?.message || 'Erreur lors de la suppression.')
      }
    }
  }

  const confirmReassign = async () => {
    if (!reassignTo) return
    try {
      await adminDeleteCategory(reassign.category.id, Number(reassignTo))
      setReassign(null)
      setReassignTo('')
      setNotice('Catégorie supprimée et produits réaffectés.')
      load()
    } catch (err) {
      alert(err.response?.data?.message || 'Erreur.')
    }
  }

  const toggleActive = async (cat) => {
    await adminUpdateCategory(cat.id, { is_active: !cat.is_active })
    load()
  }

  if (loading) return <Loader />

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-ink">Catégories</h1>
          <p className="mt-1 text-sm text-ink/50">{categories.total ?? 0} catégorie(s).</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-sm font-medium text-cream hover:bg-ink"
        >
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {notice && <p className="mb-4 rounded-xl bg-emerald-50 px-5 py-3 text-sm text-emerald-700">{notice}</p>}

      {/* ===== Modal création/édition ===== */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" onClick={() => setEditing(null)}>
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="w-full max-w-lg animate-fade-up rounded-3xl bg-white p-7"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold text-ink">
                {editing === 'new' ? 'Nouvelle catégorie' : 'Modifier la catégorie'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 text-ink/50 hover:bg-sand">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Nom *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2.5 text-sm outline-none focus:border-cocoa" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Description</label>
                <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2.5 text-sm outline-none focus:border-cocoa" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-ink/70">Ordre d'affichage</label>
                  <input type="number" min="0" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} className="w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2.5 text-sm outline-none focus:border-cocoa" />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-ink/70">
                    <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} className="h-4 w-4 accent-[#684B3C]" />
                    Active
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink/70">Image</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setForm({ ...form, image: e.target.files?.[0] || null })}
                  className="w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2.5 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-cocoa file:px-4 file:py-1.5 file:text-xs file:font-medium file:text-cream"
                />
                {form.image && <p className="mt-1 text-xs text-ink/50">{form.image.name}</p>}
              </div>
              {error && <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm text-red-700">{error}</p>}
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-beige px-6 py-2.5 text-sm font-medium text-ink/70 hover:bg-sand">
                Annuler
              </button>
              <button type="submit" disabled={saving} className="rounded-full bg-cocoa px-6 py-2.5 text-sm font-semibold text-cream disabled:opacity-60">
                {saving ? 'Enregistrement…' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ===== Liste ===== */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.data.map((cat) => (
          <div key={cat.id} className="flex items-center gap-4 rounded-2xl border border-beige/40 bg-white p-4">
            <ProductImage src={cat.image} alt={cat.name} className="h-16 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium text-ink">{cat.name}</p>
              <p className="text-xs text-ink/45">
                {cat.products_count ?? 0} produit(s) · {cat.is_active ? 'Active' : 'Inactive'}
              </p>
            </div>
            <div className="flex flex-col gap-1">
              <button onClick={() => openEdit(cat)} className="rounded-lg p-2 text-ink/50 hover:bg-sand hover:text-cocoa" title="Modifier">
                <Pencil size={15} />
              </button>
              <button onClick={() => toggleActive(cat)} className="rounded-lg px-2 py-1 text-xs font-medium text-ink/50 hover:bg-sand" title={cat.is_active ? 'Désactiver' : 'Activer'}>
                {cat.is_active ? 'ON' : 'OFF'}
              </button>
              <button onClick={() => handleDelete(cat)} className="rounded-lg p-2 text-ink/50 hover:bg-red-50 hover:text-red-700" title="Supprimer">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ===== Modal réaffectation ===== */}
      {reassign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4">
          <div className="w-full max-w-md animate-fade-up rounded-3xl bg-white p-7">
            <h2 className="font-display text-xl font-semibold text-ink">Catégorie utilisée</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/60">
              « {reassign.category.name} » contient <strong>{reassign.count} produit(s)</strong>.
              Choisissez une catégorie pour les réaffecter avant la suppression.
            </p>
            <select
              value={reassignTo}
              onChange={(e) => setReassignTo(e.target.value)}
              className="mt-4 w-full rounded-xl border border-beige/60 bg-cream/40 px-4 py-2.5 text-sm outline-none focus:border-cocoa"
            >
              <option value="">Choisir une catégorie…</option>
              {categories.data.filter((c) => c.id !== reassign.category.id).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => { setReassign(null); setReassignTo('') }} className="rounded-full border border-beige px-6 py-2.5 text-sm font-medium text-ink/70">
                Annuler
              </button>
              <button
                onClick={confirmReassign}
                disabled={!reassignTo}
                className="rounded-full bg-red-700 px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
              >
                Réaffecter et supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
