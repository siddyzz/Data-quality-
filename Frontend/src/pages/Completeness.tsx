import Breadcrumb from '../components/Breadcrumbs/Breadcrumb';
import DataQualityTable from '../components/Tables/DataQualityTable';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState, AppDispatch } from '../redux/store';
import { fetchConnections } from '../redux/slices/connectionSlice';
import {
  fetchDataQualityConfigs,
  fetchValidationTypes,
} from '../redux/slices/dataQualitySlice';
import {
  fetchSourceTables,
  fetchSourceColumns,
} from '../redux/slices/tableMetadataSlice';

const Completeness = () => {
  const dispatch = useDispatch<AppDispatch>();

  const { list: connections } = useSelector(
    (state: RootState) => state.connections,
  );

  const { configs: dataQualityConfigs, validationTypes } = useSelector(
    (state: RootState) => state.dataQuality,
  );

  const { sourceTables, sourceColumns } = useSelector(
    (state: RootState) => state.tableMetadata,
  );

  useEffect(() => {
    dispatch(fetchConnections());
    dispatch(fetchDataQualityConfigs('Completeness'));
    dispatch(fetchValidationTypes());
    dispatch(fetchSourceTables());
  }, [dispatch]);

  const handleTableSelect = (tableName: string) => {
    dispatch(fetchSourceColumns(tableName));
  };

  return (
    <>
      <Breadcrumb pageName="Completeness" />

      <div className="flex flex-col gap-10">
        <DataQualityTable
          dataQualityId={1}
          connections={connections}
          title="Completeness"
          dataQualityConfigs={dataQualityConfigs}
          allTables={sourceTables}
          allTableColumns={sourceColumns}
          validationTypes={validationTypes}
          onRefresh={() => dispatch(fetchDataQualityConfigs('Completeness'))}
          onTableSelect={handleTableSelect}
        />
      </div>
    </>
  );
};

export default Completeness;
