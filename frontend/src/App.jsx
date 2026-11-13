import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { AuthProvider, useAuth } from './context/AuthContext'
import { SettingsProvider } from './context/SettingsContext'
import PublicLayout from './components/layout/PublicLayout'
import AdminLayout from './components/layout/AdminLayout'
import Loader from './components/common/Loader'

import Home from './pages/public/Home'
import Shop from './pages/public/Shop'
import ProductDetail from './pages/public/ProductDetail'
import Categories from './pages/public/Categories'
import About from './pages/public/About'
import Contact from './pages/public/Contact'
import NotFound from './pages/public/NotFound'

import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import Products from './pages/admin/Products'
import ProductForm from './pages/admin/ProductForm'
import CategoriesAdmin from './pages/admin/Categories'
import Settings from './pages/admin/Settings'

function AdminRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <Loader label="Vérification de la session…" />
  return isAuthenticated ? children : <Navigate to="/admin/connexion" replace />
}

function LoginRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  if (loading) return <Loader />
  return isAuthenticated ? <Navigate to="/admin" replace /> : children
}

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <SettingsProvider>
          <BrowserRouter>
            <Routes>
              {/* ===== Site public ===== */}
              <Route element={<PublicLayout />}>
                <Route index element={<Home />} />
                <Route path="boutique" element={<Shop />} />
                <Route path="boutique/:slug" element={<ProductDetail />} />
                <Route path="categories" element={<Categories />} />
                <Route path="a-propos" element={<About />} />
                <Route path="contact" element={<Contact />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* ===== Administration ===== */}
              <Route
                path="admin"
                element={
                  <AdminRoute>
                    <AdminLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<Dashboard />} />
                <Route path="produits" element={<Products />} />
                <Route path="produits/nouveau" element={<ProductForm />} />
                <Route path="produits/:id" element={<ProductForm />} />
                <Route path="categories" element={<CategoriesAdmin />} />
                <Route path="parametres" element={<Settings />} />
              </Route>
              <Route
                path="admin/connexion"
                element={
                  <LoginRoute>
                    <Login />
                  </LoginRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </SettingsProvider>
      </AuthProvider>
    </HelmetProvider>
  )
}
