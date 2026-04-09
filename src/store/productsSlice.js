import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { fetchProducts, deleteProduct, updateProduct } from '../api/productsApi.js'

export const fetchProductsThunk = createAsyncThunk(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await fetchProducts()
    } catch (err) {
      return rejectWithValue(err?.message ?? 'Failed to fetch products')
    }
  }
)

export const deleteProductThunk = createAsyncThunk(
  'products/delete',
  async (productId, { dispatch, rejectWithValue }) => {
    try {
      await deleteProduct(productId)
      dispatch(fetchProductsThunk())
      return productId
    } catch (err) {
      return rejectWithValue(err?.message ?? 'Failed to delete product')
    }
  }
)

export const updateProductThunk = createAsyncThunk(
  'products/update',
  async ({ productId, payload }, { dispatch, rejectWithValue }) => {
    try {
      await updateProduct(productId, payload)
      dispatch(fetchProductsThunk())
      return productId
    } catch (err) {
      return rejectWithValue(err?.message ?? 'Failed to update product')
    }
  }
)

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    deleteError: null,
    updateError: null,
    deletingIds: [],
    updatingIds: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductsThunk.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProductsThunk.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchProductsThunk.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(deleteProductThunk.pending, (state, action) => {
        state.deletingIds.push(String(action.meta.arg))
        state.deleteError = null
      })
      .addCase(deleteProductThunk.fulfilled, (state, action) => {
        state.deletingIds = state.deletingIds.filter((id) => id !== String(action.payload))
      })
      .addCase(deleteProductThunk.rejected, (state, action) => {
        state.deletingIds = state.deletingIds.filter((id) => id !== String(action.meta.arg))
        state.deleteError = action.payload
      })
      .addCase(updateProductThunk.pending, (state, action) => {
        state.updatingIds.push(String(action.meta.arg))
        state.updateError = null
      })
      .addCase(updateProductThunk.fulfilled, (state, action) => {
        state.updatingIds = state.updatingIds.filter((id) => id !== String(action.payload))
      })
      .addCase(updateProductThunk.rejected, (state, action) => {
        state.updatingIds = state.updatingIds.filter((id) => id !== String(action.meta.arg))
        state.updateError = action.payload
      })
  },
})

export default productsSlice.reducer
