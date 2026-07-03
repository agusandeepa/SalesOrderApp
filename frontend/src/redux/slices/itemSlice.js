import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import itemService from '../../api/itemService'

export const fetchItems = createAsyncThunk('items/fetchAll', async () => {
  const res = await itemService.getAll()
  return res.data
})

const itemSlice = createSlice({
  name: 'items',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchItems.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchItems.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchItems.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export default itemSlice.reducer