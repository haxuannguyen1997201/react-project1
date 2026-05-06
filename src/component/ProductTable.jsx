import { memo } from 'react'
import { useNavigate } from 'react-router-dom'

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

function SortableHeader({ label, sortKey, currentSortKey, sortDir, onSort, className }) {
  const icon = currentSortKey !== sortKey ? ' ↕' : sortDir === 'asc' ? ' ↑' : ' ↓'
  return (
    <th className={className}>
      <button type="button" className="sortableHeader" onClick={() => onSort(sortKey)}>
        {label}{icon}
      </button>
    </th>
  )
}

function ProductRow({ product, deletingIds, onConfirmDelete }) {
  const navigate = useNavigate()
  const id = String(product.id ?? '')
  const isDeleting = deletingIds.has(id)

  function goToDetail() {
    if (id.length > 0) navigate(`/detail/${encodeURIComponent(id)}`)
  }

  return (
    <tr
      className="shopRowClickable"
      tabIndex={0}
      role="link"
      onClick={goToDetail}
      onKeyDown={(e) => { if (e.key === 'Enter') goToDetail() }}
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
          onClick={(e) => { e.stopPropagation(); onConfirmDelete(product) }}
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </td>
    </tr>
  )
}

export default memo(function ProductTable({ sortedProducts, deletingIds, onConfirmDelete, sortKey, sortDir, onSort }) {
  return (
    <div className="shopTableWrap">
      <table className="shopTable">
        <thead>
          <tr>
            <th className="colImage">Image</th>
            <SortableHeader label="Name" sortKey="name" currentSortKey={sortKey} sortDir={sortDir} onSort={onSort} />
            <th className="colSummary">Summary</th>
            <SortableHeader label="Created" sortKey="createdAt" currentSortKey={sortKey} sortDir={sortDir} onSort={onSort} className="colCreated" />
            <SortableHeader label="Price" sortKey="price" currentSortKey={sortKey} sortDir={sortDir} onSort={onSort} className="colPrice" />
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
              <ProductRow
                key={product.id}
                product={product}
                deletingIds={deletingIds}
                onConfirmDelete={onConfirmDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  )
})
