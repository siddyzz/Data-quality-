//Testing purpose for AG Grid community modules.

import { useEffect, useState } from 'react';
import axios from 'axios';
import { BsFillTrashFill, BsFillPencilFill } from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import AddConfigModal from '../Modals/AddConfigModal';

import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry } from 'ag-grid-community';
import { AllCommunityModule } from 'ag-grid-community';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

ModuleRegistry.registerModules([AllCommunityModule]);
// Register all community modules once
// ModuleRegistry.registerModules(AllCommunityModules);

type DataQualityConfig = {
  id: number;
  connectionId: number;
  database: string;
  objectname: string;
  attribute: string;
  quality?: number | string;
};

type Connection = {
  id: number;
  filename: string;
  type: string;
  status: string;
};

const Completenesscomponent = () => {
  // const navigate = useNavigate();
  const [dataQualityConfigs, setDataQualityConfigs] = useState<
    DataQualityConfig[]
  >([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [allTableColumns, setAllTableColumns] = useState<
    { TABLE_NAME: string; COLUMN_NAME: string }[]
  >([]);

  // Editing state
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [selectedConnection, setSelectedConnection] = useState<number | null>(
    null,
  );
  const [selectedObject, setSelectedObject] = useState<string>('');

  // Modal open flag
  const [isAddConfigModalOpen, setIsAddConfigModalOpen] = useState(false);

  useEffect(() => {
    fetchConnections();
    fetchData();
    fetchTableFields();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch all connections
  const fetchConnections = () => {
    axios
      .get('http://localhost:3000/api/connection')
      .then((response: any) => {
        setConnections(response.data.data);
      })
      .catch((error) => {
        console.error('❌ Error fetching connections:', error);
      });
  };

  // Fetch table columns metadata
  const fetchTableFields = () => {
    axios
      .get('http://localhost:3000/api/completenessDateColumns')
      .then((response: any) => {
        setAllTableColumns(response.data.data);
      })
      .catch((error) => {
        console.error('❌ Error fetching table fields:', error);
      });
  };

  // Fetch data quality configurations
  const fetchData = () => {
    axios
      .get('http://localhost:3000/api/dataqualityid')
      .then((response: any) => {
        const configs = response.data.data;
        if (configs.length > 0) {
          configs.forEach((paramObj: any) => {
            if (paramObj.quality === 'Completeness') {
              const query = new URLSearchParams({
                id: paramObj.id.toString(),
              }).toString();

              axios
                .get(`http://localhost:3000/api/dataquality?${query}`)
                .then((secondResponse: any) => {
                  setDataQualityConfigs(secondResponse.data.data);
                })
                .catch((error) => {
                  console.error('❌ Error from second API call:', error);
                });
            }
          });
        } else {
          console.log('Second API call skipped - no matching records.');
        }
      })
      .catch((error) => {
        console.error('❌ Error fetching dataqualityid:', error);
      });
  };

  // Handle new config added via modal
  const handleConfigSuccess = (config: any) => {
    console.log('New configuration added:', config);
    fetchData();
  };

  // Handle delete action
  const handleDelete = async (rowIndex: number) => {
    const id = dataQualityConfigs[rowIndex]?.id;
    if (!id) return;
    try {
      await axios.delete(`http://localhost:3000/api/dataconfig/${id}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  // Handle edit button click for a row
  const handleEdit = (rowIndex: number) => {
    setIsEditing(rowIndex);
    const item = dataQualityConfigs[rowIndex];
    setEditValue(item.attribute);
    setSelectedConnection(item.connectionId);
    setSelectedObject(item.objectname);
  };

  // Handle save after editing
  const handleSave = async (rowIndex: number) => {
    const id = dataQualityConfigs[rowIndex].id;
    const updatedConfig = {
      dataQualityId: dataQualityConfigs[rowIndex].quality,
      connectionId:
        selectedConnection || dataQualityConfigs[rowIndex].connectionId,
      database:
        connections.find((conn) => conn.id === selectedConnection)?.status ||
        dataQualityConfigs[rowIndex].database,
      objectname: selectedObject || dataQualityConfigs[rowIndex].objectname,
      attribute: editValue,
    };
    try {
      await axios.put(
        `http://localhost:3000/api/dataconfig/${id}`,
        updatedConfig,
      );
      const newConfigs = [...dataQualityConfigs];
      newConfigs[rowIndex] = {
        ...dataQualityConfigs[rowIndex],
        ...updatedConfig,
      };
      setDataQualityConfigs(newConfigs);
      setIsEditing(null);
    } catch (error) {
      console.error('❌ Failed to update data quality config:', error);
    }
  };

  // Unique tables for dropdown
  const uniqueTables = Array.from(
    new Set(allTableColumns.map((item) => item.TABLE_NAME)),
  );

  // Columns within the selected object/table
  const columnsForSelectedTable = allTableColumns
    .filter((item) => item.TABLE_NAME === selectedObject)
    .map((item) => item.COLUMN_NAME);

  // Map your data to include connection filename and database status for display
  const dataQualityConfigsMapped = dataQualityConfigs.map((config) => {
    const conn = connections.find((c) => c.id === config.connectionId);
    return {
      ...config,
      connectionFilename: conn?.filename || 'N/A',
      connectionStatus: conn?.status || 'N/A',
    };
  });

  // AG Grid column definitions
  const columnDefs = [
    {
      headerName: 'Connection',
      field: 'connectionFilename',
      flex: 1,
      cellRendererFramework: (params: any) => {
        if (isEditing === params.node.rowIndex) {
          return (
            <select
              value={selectedConnection || ''}
              onChange={(e) => setSelectedConnection(Number(e.target.value))}
              className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent py-1 px-2"
            >
              <option value="">Select Connection</option>
              {connections.map((conn) => (
                <option key={conn.id} value={conn.id}>
                  {conn.filename}
                </option>
              ))}
            </select>
          );
        }
        return <span>{params.value}</span>;
      },
    },
    {
      headerName: 'Database',
      field: 'connectionStatus',
      flex: 1,
      cellRendererFramework: (params: any) => (
        <span>{params.value}</span> // Database is not editable separately, comes from connection status
      ),
    },
    {
      headerName: 'Object',
      field: 'objectname',
      flex: 1,
      cellRendererFramework: (params: any) => {
        if (isEditing === params.node.rowIndex) {
          return (
            <select
              value={selectedObject || ''}
              onChange={(e) => {
                setSelectedObject(e.target.value);
                setEditValue(''); // reset attribute on object change
              }}
              className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent py-1 px-2"
            >
              <option value="">Select Object</option>
              {uniqueTables.map((tableName, idx) => (
                <option key={idx} value={tableName}>
                  {tableName}
                </option>
              ))}
            </select>
          );
        }
        return <span>{params.value}</span>;
      },
    },
    {
      headerName: 'Attribute',
      field: 'attribute',
      flex: 1,
      cellRendererFramework: (params: any) => {
        if (isEditing === params.node.rowIndex) {
          return (
            <select
              value={editValue || ''}
              onChange={(e) => setEditValue(e.target.value)}
              className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent py-1 px-2"
            >
              <option value="">Select Field</option>
              {columnsForSelectedTable.map((columnName, idx) => (
                <option key={idx} value={columnName}>
                  {columnName}
                </option>
              ))}
            </select>
          );
        }
        return <span>{params.value}</span>;
      },
    },
    {
      headerName: 'Actions',
      flex: 1,
      cellRendererFramework: (params: any) => {
        if (isEditing === params.node.rowIndex) {
          return (
            <>
              <button
                onClick={() => handleSave(params.node.rowIndex)}
                className="mr-2 text-green-600 hover:text-green-800 font-semibold"
              >
                Save
              </button>
              <button
                onClick={() => setIsEditing(null)}
                className="text-red-600 hover:text-red-800 font-semibold"
              >
                Cancel
              </button>
            </>
          );
        }
        return (
          <>
            <button
              onClick={() => handleEdit(params.node.rowIndex)}
              className="mr-2 hover:text-primary"
              title="Edit"
            >
              <BsFillPencilFill className="inline h-5 w-5" />
            </button>
            <button
              onClick={() => handleDelete(params.node.rowIndex)}
              className="hover:text-primary"
              title="Delete"
            >
              <BsFillTrashFill className="inline h-5 w-5" />
            </button>
          </>
        );
      },
    },
  ];

  return (
    <div className="rounded-sm border border-stroke bg-white px-5 pt-6 pb-2.5 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
      <div className="max-w-full mb-3">
        <button
          onClick={() => setIsAddConfigModalOpen(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
        >
          Add Completeness Config
        </button>
      </div>

      <div className="ag-theme-alpine" style={{ height: 400, width: '100%' }}>
        <AgGridReact
          rowData={dataQualityConfigsMapped}
          // columnDefs={columnDefs}
          defaultColDef={{ sortable: true, filter: true, resizable: true }}
          domLayout="autoHeight"
          suppressRowClickSelection
        />
      </div>

      <AddConfigModal
        isOpen={isAddConfigModalOpen}
        onClose={() => setIsAddConfigModalOpen(false)}
        onSuccess={handleConfigSuccess}
        title="Add Completeness Configuration"
        dataQualityId={1}
      />
    </div>
  );
};

export default Completenesscomponent;
