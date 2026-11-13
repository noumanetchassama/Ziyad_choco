import { Outlet, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Header from '../common/Header'
import Footer from '../common/Footer'
import WhatsAppFloat from '../common/WhatsAppFloat'

export default function PublicLayout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  )
}
