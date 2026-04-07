import { Component, Suspense, use, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/useProducts.js'
import '../App.css'
import FilterView from '../component/FilterView.jsx'
import ProductTable from '../component/ProductTable.jsx'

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

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return <p className="shopStatus shopStatusError">Failed to load products.</p>
    }
    return this.props.children
  }
}

function ProductContent({ search, selectedColors, onToggleColor, sortKey, sortDir, onSort }) {
  const { productsPromise, deleteError, deletingIds, onConfirmDelete } = useProducts()
  const rawData = use(productsPromise)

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

  return (
    <>
      {deleteError && <p className="shopStatus shopStatusError">Failed to delete product.</p>}
      <div className="shopLayout">
        <main className="shopMain">
          <ProductTable
            sortedProducts={sortedProducts}
            deletingIds={deletingIds}
            onConfirmDelete={onConfirmDelete}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={onSort}
          />
        </main>
        <FilterView colorOptions={colorOptions} selectedColors={selectedColors} onToggleColor={onToggleColor} />
      </div>
    </>
  )
}

export default function ProductPage() {
  const [search, setSearch] = useState('')
  const [selectedColors, setSelectedColors] = useState(() => new Set())
  const [sortKey, setSortKey] = useState('createdAt')
  const [sortDir, setSortDir] = useState('desc')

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

  return (
    <div className="shopPage">
      <div className="shopHeader">
        <h1 className="shopTitle">Shop</h1>
      </div>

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

      <ErrorBoundary>
        <Suspense fallback={<p className="shopStatus">Loading...</p>}>
          <ProductContent
            search={search}
            selectedColors={selectedColors}
            onToggleColor={onToggleColor}
            sortKey={sortKey}
            sortDir={sortDir}
            onSort={onSort}
          />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
