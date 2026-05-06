const PRODUCTS_API_URL = `${import.meta.env.VITE_API_URL}/products`

export async function fetchProducts({ signal } = {}) {
  const response = await fetch(PRODUCTS_API_URL, { method: 'GET', signal })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  const json = await response.json()
  return Array.isArray(json) ? json : []
}


export async function fetchProduct(productId, { signal } = {}) {
  const response = await fetch(`${PRODUCTS_API_URL}/${encodeURIComponent(productId)}`, {
    method: 'GET',
    signal,
  })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.json()
}

export async function createProduct(payload) {
  const response = await fetch(PRODUCTS_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.json()
}

export async function updateProduct(productId, payload) {
  const response = await fetch(`${PRODUCTS_API_URL}/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
}

export async function deleteProduct(productId) {
  const response = await fetch(`${PRODUCTS_API_URL}/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  })
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
}
