import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Breadcrumb from '../../components/Breadcrumbs/Breadcrumb';
import DataQualityTable from '../../components/Tables/DataQualityTable';
import { AppDispatch, RootState } from '../../redux/store';

import { fetchConnections } from '../../redux/slices/connectionSlice';

import { fetchColumnFields, fetchSourceColumns, fetchSourceTables, fetchTableFields } from '../../redux/slices/tableMetadataSlice';
import { fetchDataQualityConfigs, fetchValidationTypes } from '../../redux/slices/dataQualitySlice';
import { AudioUtils } from '../../utils/AudioUtils';

const DataConfiguration = () => {
  const dispatch = useDispatch<AppDispatch>();

  const [selectedDQ, setSelectedDQ] = useState<'Completeness' | 'Uniqueness' | 'Timeliness' | 'Validity'>('Completeness');

  const { list: connections } = useSelector((state: RootState) => state.connections);
  const { configs: dataQualityConfigs, validationTypes } = useSelector((state: RootState) => state.dataQuality);
  const tableMetadata = useSelector((state: RootState) => state.tableMetadata);

  // Fetch connections and initial data on mount
  useEffect(() => {
    dispatch(fetchConnections());
    fetchDQData(selectedDQ);
  }, []);

  // Fetch data whenever selectedDQ changes
  useEffect(() => {
    fetchDQData(selectedDQ);
  }, [selectedDQ]);

  const fetchDQData = (dqType: string) => {
    dispatch(fetchDataQualityConfigs(dqType));
    dispatch(fetchValidationTypes());

    if (dqType === 'Timeliness') {
      dispatch(fetchTableFields());
    } else {
      dispatch(fetchSourceTables());
    }
  };

  const handleTableSelect = (tableName: string) => {
    if (selectedDQ === 'Timeliness') {
      dispatch(fetchColumnFields(tableName));
    } else {
      dispatch(fetchSourceColumns(tableName));
    }
  };

  // Handle radio button change with sound
  const handleRadioChange = (dq: 'Completeness' | 'Uniqueness' | 'Timeliness' | 'Validity') => {
    // Resume audio context if needed (for browser compatibility)
    AudioUtils.resumeAudioContext();
    
    // Play different sounds for different radio buttons (optional)
    const soundMap = {
      Completeness: 800,  // Higher pitch
      Uniqueness: 800,    
      Timeliness: 800,    
      Validity: 800     
    };

    // Play the sound
    AudioUtils.playRadioSound(soundMap[dq]);
    
    // Update the selected state
    setSelectedDQ(dq);
  };

  // Mapping radio selection to table IDs & titles
  const dqMap = {
    Completeness: { id: 1, title: 'Completeness' },
    Timeliness: { id: 2, title: 'Timeliness' },
    Validity: { id: 3, title: 'Validity' },
    Uniqueness: { id: 4, title: 'Uniqueness' },
  };

  return (
    <>
      <Breadcrumb pageName={`Data Configuration - ${selectedDQ}`} />

      {/* Radio Buttons with Sound Effects */}
      <div className="flex gap-4 mb-5">
        {(['Completeness', 'Uniqueness', 'Timeliness', 'Validity'] as const).map((dq) => (
          <label 
            key={dq} 
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors duration-150"
          >
            <input
              type="radio"
              name="dataQuality"
              value={dq}
              checked={selectedDQ === dq}
              onChange={() => handleRadioChange(dq)}
              className="accent-blue-500 cursor-pointer"
            />
            <span className="font-medium select-none">{dq}</span>
          </label>
        ))}
      </div>

      {/* Table */}
      <div className="flex flex-col gap-10">
        <DataQualityTable
          dataQualityId={dqMap[selectedDQ].id}
          title={dqMap[selectedDQ].title}
          connections={connections}
          dataQualityConfigs={dataQualityConfigs}
          allTables={tableMetadata.sourceTables || tableMetadata.allTableFields}
          allTableColumns={tableMetadata.sourceColumns || tableMetadata.allTableColumns}
          validationTypes={validationTypes}
          onRefresh={() => dispatch(fetchDataQualityConfigs(selectedDQ))}
          onTableSelect={handleTableSelect}
        />
      </div>
    </>
  );
};

export default DataConfiguration;
