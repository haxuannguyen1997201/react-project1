import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProductsThunk, deleteProductThunk, updateProductThunk } from '../store/productsSlice.js'

export function useProducts() {
  const dispatch = useDispatch()
  const items = useSelector((state) => state.products.items)
  const status = useSelector((state) => state.products.status)
  const error = useSelector((state) => state.products.error)
  const deleteError = useSelector((state) => state.products.deleteError)
  const deletingIdsArray = useSelector((state) => state.products.deletingIds)
  const updateError = useSelector((state) => state.products.updateError)
  const updatingIdsArray = useSelector((state) => state.products.updatingIds)
  const deletingIds = new Set(deletingIdsArray)
  const updatingIds = new Set(updatingIdsArray)

  const reloadProducts = useCallback(() => {
    dispatch(fetchProductsThunk())
  }, [dispatch])

  const onDeleteProduct = useCallback(
    (productId) => {
      const id = String(productId ?? '')
      if (id.length === 0) return
      dispatch(deleteProductThunk(id))
    },
    [dispatch]
  )

  const onConfirmDelete = useCallback(
    (product) => {
      const id = String(product?.id ?? '')
      if (id.length === 0) return
      const name = String(product?.name ?? '').trim()
      const confirmed = window.confirm(name.length > 0 ? `Delete "${name}"?` : 'Delete this product?')
      if (!confirmed) return
      onDeleteProduct(id)
    },
    [onDeleteProduct]
  )

  const onUpdateProduct = useCallback(
    (productId, data) => {
      const id = String(productId ?? '')
      if (id.length === 0) return
      dispatch(updateProductThunk({ productId: id, payload: data }))
    },
    [dispatch]
  )
      

  return { items, status, error, deleteError, updateError, deletingIds, updatingIds, reloadProducts, onConfirmDelete, onUpdateProduct }
}
