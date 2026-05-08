import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useGetProductsQuery, useDeleteProductMutation } from '../store/productsApi.js'
import '../App.css'
import FilterView from '../component/FilterView.jsx'
import ProductTable from '../component/ProductTable.jsx'
import Toolbar from '../component/Toolbar.jsx'

function toShopProduct(apiProduct) {
  return {
    id: apiProduct?.id,
    name: apiProduct?.productName,
    image: apiProduct?.image,
    summary: apiProduct?.summary,
    price: apiProduct.price,
    color: apiProduct?.color,
    createdAt: apiProduct?.createdAt,
  }
}

export default function ProductPage() {
  const navigate = useNavigate()
  const { data: rawData = [], isLoading, error } = useGetProductsQuery()
  const [deleteProduct, { error: deleteError }] = useDeleteProductMutation()
  const [deletingIds, setDeletingIds] = useState(() => new Set())

  const currentUser = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('auth_user')) } catch { return null }
  }, [])

  function handleLogout() {
    localStorage.removeItem('auth_user')
    navigate('/login')
  }

  const onConfirmDelete = useCallback(async (product) => {
    const id = String(product?.id ?? '')
    if (id.length === 0) return

    const name = String(product?.name ?? '').trim()
    const confirmed = window.confirm(name.length > 0 ? `Delete "${name}"?` : 'Delete this product?')
    if (!confirmed) return

    setDeletingIds((prev) => { const next = new Set(prev); next.add(id); return next })
    try {
      await deleteProduct(id).unwrap()
    } finally {
      setDeletingIds((prev) => { const next = new Set(prev); next.delete(id); return next })
    }
  }, [deleteProduct])

  const [search, setSearch] = useState('')
  const [selectedColors, setSelectedColors] = useState(() => new Set())
  const [sortKey, setSortKey] = useState('createdAt')
  const [sortDir, setSortDir] = useState('desc')

  const products = useMemo(() => rawData.map(toShopProduct), [rawData])

  const colorOptions = useMemo(() => {
    const counts = new Map()
    for (const product of products) {
      counts.set(product.color, (counts.get(product.color) ?? 0) + 1)
    }
    return [...counts.entries()]
      .map(([color, count]) => ({ color, count }))
      .sort((a, b) => b.count - a.count || a.color.localeCompare(b.color))
  }, [products])

  const sortedProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const hasColorFilter = selectedColors.size > 0

    const filtered = products.filter((p) => {
      const matchesSearch = query.length === 0 || p.name.toLowerCase().includes(query)
      const matchesColor = !hasColorFilter || selectedColors.has(p.color)
      return matchesSearch && matchesColor
    })

    return filtered.sort((a, b) => {
      let aVal = a[sortKey]
      let bVal = b[sortKey]
      if (sortKey === 'createdAt') {
        aVal = aVal ? new Date(aVal).getTime() : 0
        bVal = bVal ? new Date(bVal).getTime() : 0
      } else if (sortKey === 'price') {
        aVal = Number(aVal) || 0
        bVal = Number(bVal) || 0
      } else {
        aVal = String(aVal ?? '').toLowerCase()
        bVal = String(bVal ?? '').toLowerCase()
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [products, search, selectedColors, sortKey, sortDir])

  const onToggleColor = useCallback((color) => {
    setSelectedColors((prev) => {
      const next = new Set(prev)
      if (next.has(color)) next.delete(color)
      else next.add(color)
      return next
    })
  }, [])

  const onReset = useCallback(() => {
    setSearch('')
    setSelectedColors(new Set())
  }, [])

  const onSort = useCallback((key) => {
    setSortKey((prevKey) => {
      if (prevKey === key) {
        setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
        return prevKey
      }
      setSortDir(key === 'createdAt' ? 'desc' : 'asc')
      return key
    })
  }, [])

  return (
    <div className="shopPage">
      <div className="shopHeader">
        <div className="shopHeaderRow">
          <h1 className="shopTitle">Shop</h1>
          <div className="shopHeaderActions">
            {currentUser && <span className="userLabel">{currentUser.name ?? currentUser.username}</span>}
            <button type="button" className="logoutLabel" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="shopLayout">
        <main className="shopMain">
          <Toolbar search={search} onSearchChange={setSearch} onReset={onReset} />

          {isLoading && <p className="shopStatus">Loading...</p>}
          {error && <p className="shopStatus shopStatusError">Failed to load products.</p>}
          {deleteError && <p className="shopStatus shopStatusError">Failed to delete product.</p>}

          {!isLoading && !error && (
            <ProductTable
              sortedProducts={sortedProducts}
              deletingIds={deletingIds}
              onConfirmDelete={onConfirmDelete}
              sortKey={sortKey}
              sortDir={sortDir}
              onSort={onSort}
            />
          )}
        </main>

        <FilterView colorOptions={colorOptions} selectedColors={selectedColors} onToggleColor={onToggleColor} />
      </div>
    </div>
  )
}
