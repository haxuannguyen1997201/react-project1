import { useCallback, useEffect, useState } from 'react'
import { fetchProducts, deleteProduct } from '../api/productsApi.js'
import { ProductsContext } from './useProducts.js'

export function ProductsProvider({ children }) {
  const [rawData, setRawData] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)

  const [deleteError, setDeleteError] = useState(null)
  const [deletingIds, setDeletingIds] = useState(() => new Set())

  const reloadProducts = useCallback(async ({ signal } = {}) => {
    try {
      setIsLoading(true)
      setError(null)
      const json = await fetchProducts({ signal })
      setRawData(json)
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setError(err)
        throw err
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    reloadProducts({ signal: controller.signal })
    return () => controller.abort()
  }, [reloadProducts])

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
      setRawData((prev) => prev.filter((p) => String(p?.id) !== id))
    } catch (err) {
      setDeleteError(err)
    } finally {
      setDeletingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }, [])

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
      value={{ rawData, isLoading, error, deleteError, deletingIds, onConfirmDelete, reloadProducts }}
    >
      {children}
    </ProductsContext.Provider>
  )
}
