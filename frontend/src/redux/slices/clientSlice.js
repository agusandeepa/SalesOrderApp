import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import clientService from '../../api/clientService'

export const fetchClients = createAsyncThunk('clients/fetchAll', async () => {
  const res = await clientService.getAll()
  return res.data
})

const clientSlice = createSlice({
  name: 'clients',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchClients.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchClients.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchClients.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export default clientSlice.reducer