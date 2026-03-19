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

export default function ProductTable({ sortedProducts, deletingIds, onConfirmDelete, sortKey, sortDir, onSort }) {
  const navigate = useNavigate()

  function sortIcon(key) {
    if (sortKey !== key) return ' ↕'
    return sortDir === 'asc' ? ' ↑' : ' ↓'
  }

  return (
    <div className="shopTableWrap">
      <table className="shopTable">
        <thead>
          <tr>
            <th className="colImage">Image</th>
            <th>
              <button type="button" className="sortableHeader" onClick={() => onSort('name')}>
                Name{sortIcon('name')}
              </button>
            </th>
            <th className="colSummary">Summary</th>
            <th className="colCreated">
              <button type="button" className="sortableHeader" onClick={() => onSort('createdAt')}>
                Created{sortIcon('createdAt')}
              </button>
            </th>
            <th className="colPrice">
              <button type="button" className="sortableHeader" onClick={() => onSort('price')}>
                Price{sortIcon('price')}
              </button>
            </th>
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
                tabIndex={0}
                role="link"
                onClick={() => {
                  const id = String(product.id ?? '')
                  if (id.length > 0) navigate(`/detail/${encodeURIComponent(id)}`)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const id = String(product.id ?? '')
                    if (id.length > 0) navigate(`/detail/${encodeURIComponent(id)}`)
                  }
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
  )
}
