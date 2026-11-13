export default function Loader({ label = 'Chargement…' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-beige border-t-cocoa" />
      <p className="text-sm text-ink/60">{label}</p>
    </div>
  )
}
