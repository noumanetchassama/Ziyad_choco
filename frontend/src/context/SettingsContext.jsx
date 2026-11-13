import { createContext, useContext, useEffect, useState } from 'react'
import { getPublicSettings } from '../api/catalog'

const SettingsContext = createContext(null)

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getPublicSettings()
      .then((res) => setSettings(res.data || {}))
      .catch(() => setSettings({}))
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
