import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { Lock, Mail } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useSettings } from '../../context/SettingsContext'

export default function Login() {
  const { login } = useAuth()
  const { get } = useSettings()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/admin')
    } catch (err) {
      setError(err.response?.data?.message || 'Identifiants incorrects. Vérifiez votre email et mot de passe.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Connexion admin — {get('store_name', 'Ziyad_Choco Shop')}</title>
      </Helmet>

      <div className="flex min-h-screen items-center justify-center bg-cream px-4">
        <div className="w-full max-w-md animate-fade-up">
          <div className="rounded-3xl border border-beige/40 bg-white p-8 shadow-sm sm:p-10">
            <div className="mb-8 text-center">
              <p className="font-display text-2xl font-semibold text-cocoa">
                Ziyad<span className="text-gold">_Choco</span>{' '}
                <span className="font-body text-xs font-light uppercase tracking-widest text-ink/50">shop</span>
              </p>
              <h1 className="mt-4 text-lg font-medium text-ink">Espace administrateur</h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-ink/70">Email</label>
                <div className="relative">
                  <Mail size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-beige/60 bg-cream/40 py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-cocoa"
                    placeholder="admin@ziyadchoco.tg"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-ink/70">Mot de passe</label>
                <div className="relative">
                  <Lock size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                  <input
                    id="password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-beige/60 bg-cream/40 py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-cocoa"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-cocoa py-3.5 text-sm font-semibold text-cream transition-colors hover:bg-ink disabled:opacity-60"
              >
                {loading ? 'Connexion…' : 'Se connecter'}
              </button>
            </form>
          </div>

          <p className="mt-6 text-center">
            <a href="/" className="text-sm text-ink/50 hover:text-cocoa">← Retour au site</a>
          </p>
        </div>
      </div>
    </>
  )
}
