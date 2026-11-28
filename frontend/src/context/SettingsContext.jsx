import { createContext, useContext, useEffect, useState } from 'react'
import { getPublicSettings } from '../api/catalog'

const SettingsContext = createContext(null)
const SETTINGS_CACHE_KEY = 'zc_public_settings'

function readCachedSettings() {
  try {
    const cached = localStorage.getItem(SETTINGS_CACHE_KEY)
    const settings = cached ? JSON.parse(cached) : null
    return settings && typeof settings === 'object' && !Array.isArray(settings) ? settings : null
  } catch {
    return null
  }
}

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(readCachedSettings)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPublicSettings()
      .then((res) => {
        const freshSettings = res.data || {}
        setSettings(freshSettings)
        try {
          localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(freshSettings))
        } catch {
          // Public settings remain available in memory if browser storage is disabled.
        }
      })
      .catch(() => setSettings((current) => current ?? {}))
      .finally(() => setLoading(false))
  }, [])

  const get = (key, fallback = '') => settings?.[key] ?? fallback

  return (
    <SettingsContext.Provider value={{ settings, loading, get }}>
      {children}
    </SettingsContext.Provider>
  )
}

export const useSettings = () => useContext(SettingsContext)
