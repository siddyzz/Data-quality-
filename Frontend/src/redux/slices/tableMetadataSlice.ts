import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import ENDPOINTS from '../../helpers/endpoints';

interface TableMetadataState {
  allTableFields: any[];
  allTableColumns: any[];

  sourceTables: any[];
  sourceColumns: any[];
  loadingFields: boolean;
  loadingColumns: boolean;
  loadingTables: boolean;
  loadingSourceTables: boolean;
  loadingSourceColumns: boolean;
  error: string | null;
}

const initialState: TableMetadataState = {
  allTableFields: [],
  allTableColumns: [],

  sourceTables: [],
  sourceColumns: [],
  loadingFields: false,
  loadingColumns: false,
  loadingTables: false,
  loadingSourceTables: false,
  loadingSourceColumns: false,
  error: null,
};

// Async thunk to fetch table fields
export const fetchTableFields = createAsyncThunk(
  'tableMetadata/fetchTableFields',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(ENDPOINTS.tableData);
      return res.data?.data || [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  },
);

// Async thunk to fetch column fields by table name
export const fetchColumnFields = createAsyncThunk(
  'tableMetadata/fetchColumnFields',
  async (objectName: string, { rejectWithValue }) => {
    try {
      const tableName = objectName.replace(/_/g, '%5F');
      const res = await axios.get(ENDPOINTS.tableColumns(tableName));
      return res.data?.data || [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  },
);

// Fetch all source tables from dataquality-dev
export const fetchSourceTables = createAsyncThunk(
  'tableMetadata/fetchSourceTables',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(ENDPOINTS.sourceTables);
      return Array.isArray(res.data) ? res.data : res.data?.data || [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  },
);

// Fetch source columns from selfservice-dev for a given table
export const fetchSourceColumns = createAsyncThunk(
  'tableMetadata/fetchSourceColumns',
  async (tableName: string, { rejectWithValue }) => {
    try {
      const tablename = tableName.replace(/_/g, '%5F');

      const res = await axios.get(ENDPOINTS.sourceColumns(tablename));
      return res.data?.data || [];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || err.message);
    }
  },
);

const tableMetadataSlice = createSlice({
  name: 'tableMetadata',
  initialState,
  reducers: {
    clearColumns(state) {
      state.allTableColumns = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Table Fields
      .addCase(fetchTableFields.pending, (state) => {
        state.loadingFields = true;
        state.error = null;
      })
      .addCase(
        fetchTableFields.fulfilled,
        (state, action: PayloadAction<any[]>) => {
          state.loadingFields = false;
          state.allTableFields = action.payload;
        },
      )
      .addCase(fetchTableFields.rejected, (state, action) => {
        state.loadingFields = false;
        state.error = action.payload as string;
      })

      // Column Fields
      .addCase(fetchColumnFields.pending, (state) => {
        state.loadingColumns = true;
        state.error = null;
      })
      .addCase(
        fetchColumnFields.fulfilled,
        (state, action: PayloadAction<any[]>) => {
          state.loadingColumns = false;
          state.allTableColumns = action.payload;
        },
      )
      .addCase(fetchColumnFields.rejected, (state, action) => {
        state.loadingColumns = false;
        state.error = action.payload as string;
      })

      // Source Tables
      .addCase(fetchSourceTables.pending, (state) => {
        state.loadingSourceTables = true;
        state.error = null;
      })
      .addCase(
        fetchSourceTables.fulfilled,
        (state, action: PayloadAction<any[]>) => {
          state.loadingSourceTables = false;
          state.sourceTables = action.payload;
        },
      )
      .addCase(fetchSourceTables.rejected, (state, action) => {
        state.loadingSourceTables = false;
        state.error = action.payload as string;
      })

      // Source Columns
      .addCase(fetchSourceColumns.pending, (state) => {
        state.loadingSourceColumns = true;
        state.error = null;
      })
      .addCase(
        fetchSourceColumns.fulfilled,
        (state, action: PayloadAction<any[]>) => {
          state.loadingSourceColumns = false;
          state.sourceColumns = action.payload;
        },
      )
      .addCase(fetchSourceColumns.rejected, (state, action) => {
        state.loadingSourceColumns = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearColumns } = tableMetadataSlice.actions;

export default tableMetadataSlice.reducer;
