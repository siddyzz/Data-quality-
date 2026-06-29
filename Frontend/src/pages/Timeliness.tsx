import { useEffect } from 'react';
import Breadcrumb from '../components/Breadcrumbs/Breadcrumb';
import DataQualityTable from '../components/Tables/DataQualityTable';
import { fetchConnections } from '../redux/slices/connectionSlice';
import { fetchDataQualityConfigs } from '../redux/slices/dataQualitySlice';

import { AppDispatch, RootState } from '../redux/store';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchSourceColumns,
  fetchSourceTables,
} from '../redux/slices/tableMetadataSlice';
const Timeliness = () => {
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
    dispatch(fetchDataQualityConfigs('Timeliness'));
    dispatch(fetchSourceTables());
  }, [dispatch]);
   const handleTableSelect = (tableName: string) => {
    dispatch(fetchSourceColumns(tableName));
  };

  return (
    <>
      <Breadcrumb pageName="Data Timeliness" />
      <div className="flex flex-col gap-10">
        <DataQualityTable
          dataQualityId={2}
          title="Timeliness"
          connections={connections}
          dataQualityConfigs={dataQualityConfigs}
          allTables={sourceTables}
          allTableColumns={sourceColumns}
          validationTypes={validationTypes}
          onRefresh={() => dispatch(fetchDataQualityConfigs('Timeliness'))}
           onTableSelect={handleTableSelect}
        />
      </div>
    </>
  );
};

export default Timeliness;
