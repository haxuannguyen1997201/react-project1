import { useCallback, useState } from 'react'
import { fetchProducts, deleteProduct } from '../api/productsApi.js'
import { ProductsContext } from './useProducts.js'

export function ProductsProvider({ children }) {
  const [productsPromise, setProductsPromise] = useState(() => fetchProducts())

  const [deleteError, setDeleteError] = useState(null)
  const [deletingIds, setDeletingIds] = useState(() => new Set())

  const reloadProducts = useCallback(() => {
    setProductsPromise(fetchProducts())
  }, [])

  const onDeleteProduct = useCallback(async (productId) => {
    const id = String(productId ?? '')
    if (id.length === 0) return

    setDeleteError(null)
    setDeletingIds((prev) => {
      const next = new Set(prev)
      next.add(id)
      return next
    })

    try {
      await deleteProduct(id)
      reloadProducts()
    } catch (err) {
      setDeleteError(err)
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }, [reloadProducts])

  const onConfirmDelete = useCallback((product) => {
    const id = String(product?.id ?? '')
    if (id.length === 0) return

    const name = String(product?.name ?? '').trim()
    const confirmed = window.confirm(name.length > 0 ? `Delete "${name}"?` : 'Delete this product?')
    if (!confirmed) return

    onDeleteProduct(id)
  }, [onDeleteProduct])

  return (
    <ProductsContext.Provider
      value={{ productsPromise, deleteError, deletingIds, onConfirmDelete, reloadProducts }}
    >
      {children}
    </ProductsContext.Provider>
  )
}
