const LOGIN_API_URL = `${import.meta.env.VITE_API_URL}/login`

export async function loginUser(username, password) {
  const url = new URL(LOGIN_API_URL)
  url.searchParams.set('username', username)

  const response = await fetch(url.toString(), { method: 'GET' })
  if (response.status === 404) {
    const err = new Error('No user found.')
    err.code = 'USER_NOT_FOUND'
    throw err
  }
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)

  const users = await response.json()

  const matched = users.find((u) => u.password === password)
  if (!matched) {
    const err = new Error('Incorrect password.')
    err.code = 'WRONG_PASSWORD'
    throw err
  }

  return matched
}
