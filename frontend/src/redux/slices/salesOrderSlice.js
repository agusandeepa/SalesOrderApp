import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import salesOrderService from '../../api/salesOrderService'

export const fetchSalesOrders = createAsyncThunk('salesOrders/fetchAll', async () => {
  const res = await salesOrderService.getAll()
  return res.data
})

export const saveSalesOrder = createAsyncThunk(
  'salesOrders/save',
  async ({ id, payload }) => {
    if (id) {
      await salesOrderService.update(id, payload)
      return { id, payload }
    }
    const res = await salesOrderService.create(payload)
    return res.data
  }
)

const salesOrderSlice = createSlice({
  name: 'salesOrders',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    saveStatus: 'idle',
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSalesOrders.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchSalesOrders.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchSalesOrders.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
      .addCase(saveSalesOrder.pending, (state) => {
        state.saveStatus = 'loading'
      })
      .addCase(saveSalesOrder.fulfilled, (state) => {
        state.saveStatus = 'succeeded'
      })
      .addCase(saveSalesOrder.rejected, (state, action) => {
        state.saveStatus = 'failed'
        state.error = action.error.message
      })
  },
})

export default salesOrderSlice.reducer