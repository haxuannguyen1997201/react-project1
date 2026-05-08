import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

const baseQuery = fetchBaseQuery({ baseUrl: `${import.meta.env.VITE_API_URL}/` })

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery,
  endpoints: (builder) => ({
    login: builder.mutation({
      queryFn: async ({ username, password }, _api, _extraOptions, fetchWithBQ) => {
        const result = await fetchWithBQ({ url: 'login', params: { username } })

        if (result.error) {
          if (result.error.status === 404) {
            return { error: { code: 'USER_NOT_FOUND', message: 'No user found.' } }
          }
          return { error: { code: 'UNKNOWN', message: `Request failed: ${result.error.status}` } }
        }

        const users = result.data
        const matched = users.find((u) => u.password === password)
        if (!matched) {
          return { error: { code: 'WRONG_PASSWORD', message: 'Incorrect password.' } }
        }

        return { data: matched }
      },
    }),
  }),
})

export const { useLoginMutation } = authApi
