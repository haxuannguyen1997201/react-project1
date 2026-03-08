import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useProducts } from '../context/useProducts.js'
import '../App.css'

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

function formatDDMMYYYY(value) {
  if (!value) return ''
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yyyy = String(date.getFullYear())
  return `${dd}/${mm}/${yyyy}`
}

function formatGBP(amount) {
  const numberAmount = Number(amount)
  if (!Number.isFinite(numberAmount)) return '£0.00'
  return `£${numberAmount.toFixed(2)}`
}

export default function ProductPage() {
  const navigate = useNavigate()
  const { rawData, isLoading, error, deleteError, deletingIds, onConfirmDelete } = useProducts()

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

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const hasColorFilter = selectedColors.size > 0

    return products.filter((p) => {
      const matchesSearch = query.length === 0 || p.name.toLowerCase().includes(query)
      const matchesColor = !hasColorFilter || selectedColors.has(p.color)
      return matchesSearch && matchesColor
    })
  }, [products, search, selectedColors])

  const sortedProducts = useMemo(() => {
    return [...visibleProducts].sort((a, b) => {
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
  }, [visibleProducts, sortKey, sortDir])

  function onToggleColor(color) {
    setSelectedColors((prev) => {
      const next = new Set(prev)
      if (next.has(color)) next.delete(color)
      else next.add(color)
      return next
    })
  }

  function onReset() {
    setSearch('')
    setSelectedColors(new Set())
  }

  function onSort(key) {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir(key === 'createdAt' ? 'desc' : 'asc')
    }
  }

  function sortIcon(key) {
    if (sortKey !== key) return ' ↕'
    return sortDir === 'asc' ? ' ↑' : ' ↓'
  }

  return (
    <div className="shopPage">
      <div className="shopHeader">
        <h1 className="shopTitle">Shop</h1>
      </div>

      <div className="shopLayout">
        <main className="shopMain">
          <div className="shopToolbar">
            <label className="shopSearch">
              <span className="shopSearchLabel">Search:</span>
              <input
                className="shopSearchInput"
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
              />
            </label>
            <button type="button" className="shopReset" onClick={onReset}>
              Reset
            </button>
            <Link to="/add" className="primaryButton shopAddButton">
              Add product
            </Link>
          </div>

          {isLoading && <p className="shopStatus">Loading...</p>}
          {error && <p className="shopStatus shopStatusError">Failed to load products.</p>}
          {deleteError && <p className="shopStatus shopStatusError">Failed to delete product.</p>}

          {!isLoading && !error && (
            <div className="shopTableWrap">
              <table className="shopTable">
                <thead>
                  <tr>
                    <th className="colImage">Image</th>
                    <th style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => onSort('name')}>Name{sortIcon('name')}</th>
                    <th className="colSummary">Summary</th>
                    <th className="colCreated" style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => onSort('createdAt')}>Created{sortIcon('createdAt')}</th>
                    <th className="colPrice" style={{ cursor: 'pointer', userSelect: 'none' }} onClick={() => onSort('price')}>Price{sortIcon('price')}</th>
                    <th className="colBuy">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedProducts.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="shopEmpty">
                        No products match your filters.
                      </td>
                    </tr>
                  ) : (
                    sortedProducts.map((product) => (
                      <tr
                        key={product.id}
                        className="shopRowClickable"
                        onClick={() => {
                          const id = String(product.id ?? '')
                          if (id.length > 0) navigate(`/detail/${encodeURIComponent(id)}`)
                        }}
                      >
                        <td>
                          <div className="productThumbWrap">
                            {product.image ? (
                              <img className="productThumb" src={product.image} alt={product.name} loading="lazy" />
                            ) : (
                              <div className="productThumbFallback" aria-hidden="true" />
                            )}
                          </div>
                        </td>
                        <td className="productName">{product.name}</td>
                        <td className="productSummary">{product.summary}</td>
                        <td className="productCreated">{formatDDMMYYYY(product.createdAt)}</td>
                        <td className="productPrice">{formatGBP(product.price)}</td>
                        <td className="productBuy">
                          <button
                            type="button"
                            className="deleteProduct"
                            onClick={(e) => {
                              e.stopPropagation()
                              onConfirmDelete(product)
                            }}
                            disabled={deletingIds.has(String(product.id ?? ''))}
                          >
                            {deletingIds.has(String(product.id ?? '')) ? 'Deleting...' : 'Delete'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>

        <aside className="shopSidebar" aria-label="Filters">
          <div className="filterCard">
            <h2 className="filterTitle">Filter by</h2>
            <div className="filterList" role="group" aria-label="Filter by color">
              {colorOptions.map(({ color, count }) => (
                <label key={color} className="filterItem">
                  <input
                    type="checkbox"
                    checked={selectedColors.has(color)}
                    onChange={() => onToggleColor(color)}
                  />
                  <span className="filterColor">{color}</span>
                  <span className="filterCount">({count})</span>
                </label>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
