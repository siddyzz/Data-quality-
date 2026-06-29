import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import ENDPOINTS from '../../helpers/endpoints';
export type Connection = {
  id: number;
  filename: string;
  type: string;
  status: string;
};

type ConnectionState = {
  list: Connection[];
  loading: boolean;
  error: string | null;
  lastFetchedAt: number | null; // optional cache metadata
};

const initialState: ConnectionState = {
  list: [],
  loading: false,
  error: null,
  lastFetchedAt: null,
};

// Async thunk to fetch connections
export const fetchConnections = createAsyncThunk<Connection[]>(
  'connections/fetchAll',
  async () => {
    const { data } = await axios.get(ENDPOINTS.connection);
    // assuming backend returns { data: { data: Connection[] } }
    return data.data as Connection[];
  },
);

const connectionSlice = createSlice({
  name: 'connections',
  initialState,
  reducers: {
    // (optional) allow manual clear/reset
    resetConnections(state) {
      state.list = [];
      state.error = null;
      state.loading = false;
      state.lastFetchedAt = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConnections.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchConnections.fulfilled,
        (state, action: PayloadAction<Connection[]>) => {
          state.loading = false;
          state.list = action.payload;
          state.lastFetchedAt = Date.now();
        },
      )
      .addCase(fetchConnections.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch connections';
      });
  },
});

export const { resetConnections } = connectionSlice.actions;
export default connectionSlice.reducer;
