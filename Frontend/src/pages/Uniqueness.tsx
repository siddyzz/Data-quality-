import { useEffect } from 'react';
import Breadcrumb from '../components/Breadcrumbs/Breadcrumb';
import DataQualityTable from '../components/Tables/DataQualityTable';
import { fetchConnections } from '../redux/slices/connectionSlice';
import {
  fetchDataQualityConfigs,
  fetchValidationTypes,
} from '../redux/slices/dataQualitySlice';
import {
  fetchSourceColumns,
  fetchSourceTables,
} from '../redux/slices/tableMetadataSlice';
import { AppDispatch, RootState } from '../redux/store';
import { useDispatch, useSelector } from 'react-redux';

const Uniqueness = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { list: connections } = useSelector(
    (state: RootState) => state.connections,
  );
  const { configs: dataQualityConfigs, validationTypes } = useSelector(
    (s: RootState) => s.dataQuality,
  );
  const { sourceTables, sourceColumns } = useSelector(
    (state: RootState) => state.tableMetadata,
  );

  useEffect(() => {
    dispatch(fetchConnections());
    dispatch(fetchDataQualityConfigs('Uniqueness'));
    dispatch(fetchValidationTypes());
    dispatch(fetchSourceTables());
  }, [dispatch]);

  const handleTableSelect = (tableName: string) => {
    dispatch(fetchSourceColumns(tableName));
  };
  return (
    <>
      <Breadcrumb pageName="Data Uniqueness" />
      <div className="flex flex-col gap-10">
        <DataQualityTable
          dataQualityId={4}
          title="Uniqueness"
          connections={connections}
          dataQualityConfigs={dataQualityConfigs}
          allTables={sourceTables}
          allTableColumns={sourceColumns}
          validationTypes={validationTypes}
          onRefresh={() => dispatch(fetchDataQualityConfigs('Uniqueness'))}
          onTableSelect={handleTableSelect}
        />
      </div>
    </>
  );
};

export default Uniqueness;
