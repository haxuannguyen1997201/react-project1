import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import ProductPage from './product_page/ProductPage.jsx'
import ProductDetailScreen from './detail/ProductDetailScreen.jsx'
import AddProductScreen from './add/AddProductScreen.jsx'
import LoginScreen from './login/LoginScreen.jsx'
import { ProductsProvider } from './context/ProductsContext.jsx'

function isAuthenticated() {
  try {
    const user = JSON.parse(localStorage.getItem('auth_user'))
    return !!(user && user.id)
  } catch {
    return false
  }
}

function RequireAuth({ children }) {
  if (!isAuthenticated()) return <Navigate to="/login" replace />
  return children
}

function RedirectIfLoggedIn({ children }) {
  if (isAuthenticated()) return <Navigate to="/" replace />
  return children
}

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path="/login" element={<RedirectIfLoggedIn><LoginScreen /></RedirectIfLoggedIn>} />
        <Route
          path="/*"
          element={
            <RequireAuth>
              <ProductsProvider>
                <Routes>
                  <Route path="*" element={<Navigate to="/" replace />} />
                  <Route path="/" element={<ProductPage />} />
                  <Route path="/add" element={<AddProductScreen />} />
                  <Route path="/detail/:productId" element={<ProductDetailScreen />} />
                </Routes>
              </ProductsProvider>
            </RequireAuth>
          }
        />
      </Routes>
    </div>
  )
}

export default App

