import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import ProductPage from './product_page/ProductPage.jsx'
// import EditProductScreen from './edit/EditProductScreen.jsx'
import ProductDetailScreen from './detail/ProductDetailScreen.jsx'
import AddProductScreen from './add/AddProductScreen.jsx'
import { ProductsProvider } from './context/ProductsContext.jsx'


function App() {
  return (
    <ProductsProvider>
      <div className="App">
        <Routes>
          <Route path="*" element={<Navigate to="/" replace />} />
          <Route path="/" element={<ProductPage />} />
          <Route path="/add" element={<AddProductScreen />} />
          <Route path="/detail/:productId" element={<ProductDetailScreen />} />
        </Routes>
      </div>
    </ProductsProvider>
  )
}

export default App

