import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLoginMutation } from '../store/authApi.js'
import FormField from '../component/FormField.jsx'

export default function LoginScreen() {
  const navigate = useNavigate()
  const [login] = useLoginMutation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [isLoading, setIsLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setIsLoading(true)
    try {
      const user = await login({ username, password }).unwrap()
      localStorage.setItem('auth_user', JSON.stringify(user))
      navigate('/')
    } catch (err) {
      const code = err?.code ?? err?.data?.code
      if (code === 'USER_NOT_FOUND') {
        setError('No user found.')
      } else if (code === 'WRONG_PASSWORD') {
        setError('Incorrect password.')
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="loginPage">
      <div className="loginCard">
        <h1 className="shopTitle loginTitle">Sign in</h1>

        <form className="productForm" onSubmit={handleSubmit} noValidate>
          <div className="formGrid">
            <FormField label="Username">
              <input
                className="formInput"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                disabled={isLoading}
                required
              />
            </FormField>

            <FormField label="Password">
              <input
                className="formInput"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                disabled={isLoading}
                required
              />
            </FormField>
          </div>

          {error && <p className="shopStatus shopStatusError">{error}</p>}

          <div className="formActions">
            <button type="submit" className="primaryButton loginButton" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
