import { configureStore } from '@reduxjs/toolkit';
import connectionReducer from './slices/connectionSlice';
import tableMetadataReducer from './slices/tableMetadataSlice';
import dataQualityReducer from './slices/dataQualitySlice';
export const store = configureStore({
  reducer: {
    connections: connectionReducer,
    tableMetadata: tableMetadataReducer,
    dataQuality: dataQualityReducer,
  },
  // optional: add devTools only in dev
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
