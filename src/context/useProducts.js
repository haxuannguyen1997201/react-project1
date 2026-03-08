import { useContext } from 'react'
import { createContext } from 'react'

export function useProducts() {
  const context = useContext(ProductsContext)
  if (context === null) {
    throw new Error('useProducts must be used within a <ProductsProvider>')
  }
  return context
}

export const ProductsContext = createContext(null)
