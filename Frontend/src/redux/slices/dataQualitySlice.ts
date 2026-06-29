import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';
import ENDPOINTS from '../../helpers/endpoints';

export interface DataQualityConfig {
  id: number;
  connectionId: number;
  database: string;
  objectname: string;
  attribute: string;
  quality?: number;
  type?: string;
  validationParams?: string | object;
  rule_name?: string;
  severity?: string;
}
export interface ValidationType {
  id: number;
  type: string;
  pattern: string;
}

interface DataQualityState {
  configs: DataQualityConfig[];
  validationTypes: ValidationType[];
  loading: boolean;
  error: string | null;
}

const initialState: DataQualityState = {
  configs: [],
  validationTypes: [],
  loading: false,
  error: null,
};

export const fetchValidationTypes = createAsyncThunk<ValidationType[]>(
  'dataQuality/fetchValidationTypes',
  async (_, { rejectWithValue }) => {
    try {
      const res = await axios.get(ENDPOINTS.datavalidationtypes);
      return Array.isArray(res.data) ? res.data : res.data?.data ?? [];
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data || 'Failed to fetch validation types',
      );
    }
  },
);
export const fetchDataQualityConfigs = createAsyncThunk<
  DataQualityConfig[],
  string
>('dataQuality/fetchConfigs', async (title: string, { rejectWithValue }) => {
  try {
    const res = await axios.get(ENDPOINTS.dataQualityId);
    const configs = res.data.data;

    let allConfigs: DataQualityConfig[] = [];
    for (const paramObj of configs) {
      if (paramObj.quality === title) {
        const secondRes = await axios.get(
          ENDPOINTS.dataQuality(paramObj.id.toString()),
        );

        // ✅ Normalize: always use `id`
        const mapped = secondRes.data.data.map((c: any) => ({
  ...c,
  id: c.configId ?? c.id,
  severity: c.severity ?? null, // ✅ ADD THIS LINE
}));


        allConfigs = mapped;
      }
    }

    return allConfigs;
  } catch (err: any) {
    return rejectWithValue(err.message);
  }
});

const dataQualitySlice = createSlice({
  name: 'dataQuality',
  initialState,
  reducers: {
    updateConfig: (state, action: PayloadAction<DataQualityConfig>) => {
      const index = state.configs.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) {
        state.configs[index] = action.payload;
      }
    },
    clearConfigs: (state) => {
      state.configs = [];
    },
  },
  extraReducers: (builder) => {
    builder

      .addCase(fetchDataQualityConfigs.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchDataQualityConfigs.fulfilled,
        (state, action: PayloadAction<DataQualityConfig[]>) => {
          state.loading = false;
          state.configs = action.payload;
        },
      )
      .addCase(fetchDataQualityConfigs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(fetchValidationTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchValidationTypes.fulfilled,
        (state, action: PayloadAction<ValidationType[]>) => {
          state.loading = false;
          state.validationTypes = action.payload;
        },
      )
      .addCase(fetchValidationTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { updateConfig, clearConfigs } = dataQualitySlice.actions;
export default dataQualitySlice.reducer;
