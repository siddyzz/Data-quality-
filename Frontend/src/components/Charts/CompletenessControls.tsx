import React from 'react';
import { ChevronDown } from 'lucide-react';
import { AttributeStats } from '../../types/DataQualityTypes';
import DateFilter from './DateFilter';

interface Connection {
  id: number;
  status: string;
  type: string;
  filename: string;
}

interface Config {
  connectionId: string;
  database: string;
  objectname: string;
  attribute: string;
}

interface CompletenessControlsProps {
  connections: Connection[];
  objects: string[];
  attributes: AttributeStats[];
  newConfig: Config;
  setNewConfig: React.Dispatch<React.SetStateAction<Config>>;
  onLoadChart: () => void;
  onObjectChange: (objectName: string) => void;
  isChartLoaded: boolean;
  selectedDate: string;
  setSelectedDate: React.Dispatch<React.SetStateAction<string>>;
}

const CompletenessControls: React.FC<CompletenessControlsProps> = ({
  connections,
  objects,
  attributes,
  newConfig,
  setNewConfig,
  onLoadChart,
  onObjectChange,
  isChartLoaded,
  selectedDate,
  setSelectedDate,
}) => {
  // Disable date picker until required selections are made
  const dateDisabled = !newConfig.connectionId || !newConfig.objectname;

  return (
    <div className="mb-4">
      <div className="flex flex-col gap-3">
        <h1 className="text-2xl font-bold text-gray-800">Data Quality</h1>
        <div className="flex items-center flex-wrap justify-start gap-2 bg-white px-3 py-2 rounded-xl shadow-sm border border-gray-200 overflow-visible">
          {/* Connection selector */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-bold text-gray-700 whitespace-nowrap">
              Data Source <span className="text-red-500">*</span>
            </label>
            <div className="relative group">
              <select
                value={newConfig.connectionId}
                onChange={(e) =>
                  setNewConfig((prev) => ({
                    ...prev,
                    connectionId: e.target.value,
                  }))
                }
                className="w-56 appearance-none bg-transparent border border-gray-200 rounded-lg px-3 py-1 pr-10 text-sm font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-400"
                style={{
                  color: newConfig.connectionId ? '#1F2937' : '#99a8a8ff',
                }}
              >
                <option value="" disabled>
                  select connection
                </option>
                {connections.map((conn) => (
                  <option key={conn.id} value={conn.id}>
                    {conn.filename}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>

          {/* Object selector */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-bold text-gray-700 whitespace-nowrap">
              Object <span className="text-red-500">*</span>
            </label>
            <div className="relative group">
              <select
                value={newConfig.objectname}
                onChange={(e) => {
                  const objectname = e.target.value;
                  setNewConfig((prev) => ({ ...prev, objectname }));
                  onObjectChange(objectname);
                }}
                className="w-56 appearance-none bg-transparent border border-gray-200 rounded-lg px-3 py-1 pr-10 text-sm font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-400"
                style={{
                  color: newConfig.objectname ? '#1F2937' : '#99a8a8ff',
                }}
              >
                <option value="" disabled>
                  select Database
                </option>
                {objects.map((field) => (
                  <option key={field} value={field}>
                    {field}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                <ChevronDown className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>

          {/* Date picker */}
          <div className="flex items-center gap-2 relative z-50">
            <DateFilter
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
              onClear={() => setSelectedDate('')}
              disabled={dateDisabled}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompletenessControls;
