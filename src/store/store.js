import { configureStore } from '@reduxjs/toolkit'
import { productsApi } from './productsApi.js'
import { authApi } from './authApi.js'

export const store = configureStore({
  reducer: {
    [productsApi.reducerPath]: productsApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(productsApi.middleware, authApi.middleware),
})
