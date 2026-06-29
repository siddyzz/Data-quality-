import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import AddConfigModal from '../Modals/AddConfigModal';
import EditValidityModal from '../Modals/EditConfigModal';
import ENDPOINTS from '../../helpers/endpoints';
// import { useNavigate } from 'react-router-dom';
import { BsFilter } from 'react-icons/bs';
import { BsFillTrashFill, BsFillPencilFill } from 'react-icons/bs';
import { AppDispatch } from '../../redux/store';
import { useDispatch } from 'react-redux';
import {
  fetchDataQualityConfigs,
  ValidationType,
} from '../../redux/slices/dataQualitySlice';
import { DataQualityConfig } from '../../redux/slices/dataQualitySlice';
import { FaPlus } from 'react-icons/fa';

type Props = {
  dataQualityId: number;
  title: string;
  connections: any[];
  dataQualityConfigs: DataQualityConfig[];
  allTables: any[];
  allTableColumns: any[];
  onTableSelect?: (tableName: string) => void;
  onRefresh: () => void;
  validationTypes: ValidationType[];
};

const DataQualityTable = ({
  dataQualityId,
  title,
  connections,
  dataQualityConfigs,
  allTables,
  allTableColumns,
  validationTypes,
  onTableSelect,
}: Props) => {
  const [isEditing, setIsEditing] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const dispatch = useDispatch<AppDispatch>();

  const [selectedConnection, setSelectedConnection] = useState<number | null>(
    null,
  );
  const [selectedDatabase, setSelectedDatabase] = useState<string>('');
  const [ruleName, setRuleName] = useState<string>('');
  const [selectedObject, setSelectedObject] = useState<string>('');
  const [selectedAttribute, setSelectedAttribute] = useState<string>('');
  const [isAddConfigModalOpen, setIsAddConfigModalOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [selectedValidationTypeId, setSelectedValidationTypeId] = useState<
    number | null
  >(null);
  const [editValidationPattern, setEditValidationPattern] =
    useState<string>('');
  const [patternInput, setPatternInput] = useState<Record<string, any>>({});
  const [rawPatternText, setRawPatternText] = useState<string>('{}');

  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10; // fixed rows per page
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedConfig, setSelectedConfig] = useState<any>(null);

  const [objectSearch, setObjectSearch] = useState('');
  const [attributeSearch, setAttributeSearch] = useState('');
  const [showObjectFilter, setShowObjectFilter] = useState(false);
  const [showAttributeFilter, setShowAttributeFilter] = useState(false);
  const objectFilterInputRef = useRef<HTMLInputElement>(null);
  const attributeFilterInputRef = useRef<HTMLInputElement>(null);
  const objectFilterRef = useRef<HTMLDivElement>(null);
  const attributeFilterRef = useRef<HTMLDivElement>(null);
  const [severity, setSeverity] = useState<string>('');


  const normalizeTableName = (table: any): string => {
    if (!table) return '';
    if (typeof table === 'string') return table;
    const resolved =
      table.tableName ??
      table.name ??
      table.objectname ??
      table.ObjectName ??
      table.value;
    if (resolved) return resolved;
    return typeof table === 'object' ? JSON.stringify(table) : String(table);
  };

  const normalizeColumnName = (column: any): string => {
    if (!column) return '';
    if (typeof column === 'string') return column;
    const resolved =
      column.columnName ?? column.name ?? column.field ?? column.value;
    if (resolved) return resolved;
    return typeof column === 'object' ? JSON.stringify(column) : String(column);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        objectFilterRef.current &&
        !objectFilterRef.current.contains(event.target as Node)
      ) {
        setShowObjectFilter(false);
      }
      if (
        attributeFilterRef.current &&
        !attributeFilterRef.current.contains(event.target as Node)
      ) {
        setShowAttributeFilter(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        objectFilterRef.current &&
        !objectFilterRef.current.contains(event.target as Node)
      ) {
        setShowObjectFilter(false);
      }
      if (
        attributeFilterRef.current &&
        !attributeFilterRef.current.contains(event.target as Node)
      ) {
        setShowAttributeFilter(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (selectedObject && onTableSelect) {
      onTableSelect(selectedObject);
    }
  }, [selectedObject]);

  const handleEditClick = (config: any, index: number) => {
  if (title === 'Validity') {
    console.log('Row clicked for edit 👉', config);

    setSelectedConfig({
      ...config,
      severity: config.severity ?? '',
    });

    setSeverity(config.severity || ''); // ✅ CRITICAL FIX

    setIsEditModalOpen(true);
    setRuleName(config.rule_name || config.ruleName || '');
    setSelectedConnection(config.connectionId ?? null);

    const matchedConn = connections.find((c) => c.id === config.connectionId);
    setSelectedDatabase(matchedConn?.status || config.database || '');
    setSelectedObject(config.objectname || '');

    if (onTableSelect && config.objectname) {
      onTableSelect(config.objectname);
    }

    setSelectedAttribute(config.attribute || '');

    const currentType = config.type;
    const matchedType = validationTypes.find((vt) => vt.type === currentType);
    setSelectedValidationTypeId(matchedType ? matchedType.id : null);

    let existing: any = config.validationParams;
    try {
      if (typeof existing === 'string') existing = JSON.parse(existing);
    } catch {}

    const rawText =
      typeof existing === 'object' && existing !== null
        ? JSON.stringify(existing, null, 2)
        : typeof config.validationParams === 'string'
        ? config.validationParams
        : '{}';

    setRawPatternText(rawText);

    try {
      setPatternInput(
        typeof existing === 'object' && existing !== null
          ? existing
          : JSON.parse(rawText || '{}'),
      );
    } catch {
      setPatternInput({});
    }

  } else {
    // Non-validity (Completeness etc.)
    setIsEditing(index);
    setEditValue(dataQualityConfigs[index].attribute);
    setSelectedConnection(dataQualityConfigs[index].connectionId);
    setSelectedObject(dataQualityConfigs[index].objectname);
    setSelectedAttribute(dataQualityConfigs[index].attribute);
    setSeverity(dataQualityConfigs[index].severity || ''); // ✅ already correct
  }
};


  const handleDeleteClick = (index: number) => {
    setDeleteIndex(index);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (deleteIndex === null) return;

    const id =
      title === 'Validity'
        ? (dataQualityConfigs[deleteIndex] as any)?.configId
        : dataQualityConfigs[deleteIndex]?.id;
    if (!id) return;

    try {
      await axios.delete(ENDPOINTS.dataConfig(id.toString()));
      dispatch(fetchDataQualityConfigs(title));
    } catch (error) {
      console.error('Error deleting:', error);
    } finally {
      setShowDeleteConfirm(false);
      setDeleteIndex(null);
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirm(false);
    setDeleteIndex(null);
  };

  const handleSave = async (index: number) => {
    const id = dataQualityConfigs[index].id;
    const updatedConfig: any = {
      dataQualityId,
      connectionId:
        selectedConnection || dataQualityConfigs[index].connectionId,
      database:
        connections.find((conn) => conn.id === selectedConnection)?.status ||
        dataQualityConfigs[index].database,
      objectname: selectedObject || dataQualityConfigs[index].objectname,
      attribute: editValue,
       severity: severity,
      
    };
    if (title === 'Validity') {
      updatedConfig.type =
        selectedValidationTypeId?.toString() ||
        dataQualityConfigs[index].type?.toString();
      updatedConfig.validationParams =
        editValidationPattern.toString() ||
        dataQualityConfigs[index].validationParams?.toString();
    }
    try {
      await axios.put(ENDPOINTS.dataConfig(id.toString()), updatedConfig);
      dispatch(fetchDataQualityConfigs(title));
      setIsEditing(null);
    } catch (error) {
      console.error('❌ Failed to update data quality config:', error);
    }
  };

  const filteredConfigs = dataQualityConfigs.filter(
    (item: { objectname: any; attribute: any }) => {
      const matchesObject = (item.objectname ?? '')
        .toLowerCase()
        .includes((objectSearch ?? '').toLowerCase());

      const matchesAttribute = (item.attribute ?? '')
        .toLowerCase()
        .includes((attributeSearch ?? '').toLowerCase());

      return matchesObject && matchesAttribute;
    },
  );

  const totalPages = Math.ceil(filteredConfigs.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const currentRows = filteredConfigs.slice(
    startIndex,
    startIndex + rowsPerPage,
  );

  //pagination update
  const maxPageNumbersToShow = 5;
  let startPage = Math.max(
    1,
    currentPage - Math.floor(maxPageNumbersToShow / 2),
  );
  let endPage = startPage + maxPageNumbersToShow - 1;

  if (endPage > totalPages) {
    endPage = totalPages;
    startPage = Math.max(1, endPage - maxPageNumbersToShow + 1);
  }

  const pageNumbers = [];
  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  const EditValidityModalAny: any = EditValidityModal;
  return (
    <div className="rounded-sm border border-stroke bg-white px-5 pt-3 pb-2 shadow-default dark:border-strokedark dark:bg-boxdark sm:px-7.5 xl:pb-1">
      <div className="max-w-full overflow-x-auto">
        <button
          onClick={() => setIsAddConfigModalOpen(true)}
          className="flex items-center gap-2 bg-green-500 text-white px-3 py-2 mt-2 mb-2 rounded-md hover:bg-green-600"
        >
          <FaPlus className="text-white" />
          Add
        </button>

        <table className="w-full table-auto" style={{ tableLayout: 'auto' }}>
          <thead className="border border-gray-200 border-[0.2px]">
            <tr className="bg-gray-100 text-left dark:bg-meta-4 ">
              <th className="min-w-[180px] py-4 px-4 pl-9 font-medium text-black dark:text-white xl:pl-11">
                Connection
              </th>
              <th className="min-w-[150px] py-4 px-4 pl-6 font-medium text-black dark:text-white">
                Database
              </th>

              <th className="relative min-w-[120px] py-2 px-4 font-medium text-black dark:text-white">
                <div className="flex items-center justify-between">
                  <span>Object</span>
                  <BsFilter
                    className="cursor-pointer ml-2"
                    onClick={() => {
                      setShowObjectFilter((prev) => !prev);
                      setTimeout(() => {
                        if (!showObjectFilter) {
                          objectFilterInputRef.current?.focus();
                        }
                      }, 0);
                    }}
                  />
                </div>
                {showObjectFilter && (
                  <div
                    ref={objectFilterRef}
                    className="absolute bottom-full left-0 mb-1 bg-white dark:bg-gray-800 border rounded shadow-lg p-1 z-50"
                  >
                    <input
                      ref={objectFilterInputRef}
                      type="text"
                      placeholder="Search object..."
                      value={objectSearch}
                      onChange={(e) => {
                        setObjectSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-40 rounded border px-5 py-1 text-sm"
                    />
                  </div>
                )}
              </th>
              <th className="relative py-2 px-4 font-medium text-black dark:text-white">
                <div className="flex items-center justify-between">
                  <span>Attribute</span>
                  <BsFilter
                    className="cursor-pointer ml-2"
                    onClick={() => {
                      setShowAttributeFilter((prev) => !prev);
                      setTimeout(() => {
                        if (!showAttributeFilter) {
                          attributeFilterInputRef.current?.focus();
                        }
                      }, 0);
                    }}
                  />
                </div>
                {showAttributeFilter && (
                  <div
                    ref={attributeFilterRef}
                    className="absolute bottom-full left-0 mb-1 bg-white dark:bg-gray-800 border rounded shadow-lg p-1 z-50"
                  >
                    <input
                      ref={attributeFilterInputRef}
                      type="text"
                      placeholder="Search attribute..."
                      value={attributeSearch}
                      onChange={(e) => {
                        setAttributeSearch(e.target.value);
                        setCurrentPage(1);
                      }}
                      className="w-40 rounded border px-5 py-1 text-sm"
                    />
                  </div>
                )}
              </th>
              {title === 'Validity' && (
                <>
                  <th className="py-4 px-4 pl-8 font-medium text-black dark:text-white">
                    Rule Name
                  </th>
                  <th className="py-4 px-4 font-medium text-black dark:text-white">
                    ValidationType
                  </th>

                  <th className="py-4 px-4 font-medium text-black dark:text-white">
                    Validation Pattern
                  </th>
                </>
              )}
              


 <th className="py-4 px-4 font-medium text-black dark:text-white">
  Severity
</th>

              <th className="py-4 px-4 font-medium text-black dark:text-white">
                Actions
              </th>

            </tr>
          </thead>
          <tbody>
            {currentRows.map((item, index) => (
              <tr key={index}>
                <td className="border-b border-[#eee] py-2 px-1 pl-9 dark:border-strokedark xl:pl-11">
                  <p className="text-black dark:text-white">
                    {(connections ?? []).find((c) => c.id === item.connectionId)
                      ?.filename || 'N/A'}
                  </p>
                </td>
                <td className="border-b border-[#eee] py-2 px-4 dark:border-strokedark">
                  {isEditing === index ? (
                    <select
                      value={selectedConnection || ''}
                      onChange={(e) =>
                        setSelectedConnection(Number(e.target.value))
                      }
                      className="w-full rounded-lg border bg-transparent py-3 px-5"
                    >
                      <option value="">Select Connection</option>
                      {(connections || []).map((conn) => (
                        <option key={conn.id} value={conn.id}>
                          {conn.status}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-black dark:text-white">
                      {(connections || []).find(
                        (c) => c.id === item.connectionId,
                      )?.status || 'N/A'}
                    </p>
                  )}
                </td>
                <td className="border-b border-[#eee] py-2 px-4 dark:border-strokedark">
                  {isEditing === index ? (
                    <select
                      value={selectedObject || item.objectname}
                      onChange={(e) => {
                        const next = e.target.value;
                        setSelectedObject(next);
                        setEditValue('');
                        if (onTableSelect) onTableSelect(next);
                      }}
                      className="w-full rounded-lg border bg-transparent py-2 px-5"
                    >
                      {(allTables ?? []).map((table, idx) => {
                        const tableName = normalizeTableName(table);
                        return (
                          <option key={idx} value={tableName}>
                            {tableName || '-'}
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <p className="text-black dark:text-white">
                      {item.objectname}
                    </p>
                  )}
                </td>
                <td className="border-b border-[#eee] py-2 px-4 dark:border-strokedark">
                  {isEditing === index ? (
                    <select
                      value={editValue || item.attribute}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="w-full rounded-lg border bg-transparent py-3 px-5"
                    >
                      <option value="">Select Field</option>
                      {(allTableColumns ?? []).map((col, idx) => {
                        const columnName = normalizeColumnName(col);
                        return (
                          <option key={idx} value={columnName}>
                            {columnName || '-'}
                          </option>
                        );
                      })}
                    </select>
                  ) : (
                    <p className="text-black dark:text-white">
                      {item.attribute}
                    </p>
                  )}
                </td>



                {title === 'Validity' && (
                  <>
                    <td className="border-b border-[#eee] py-2 px-4 dark:border-strokedark max-w-[180px] truncate overflow-hidden whitespace-nowrap">
                      <p className="text-black dark:text-white">
                        {item.rule_name || '-'}
                      </p>
                    </td>
                    <td className="border-b border-[#eee] py-2 px-4 dark:border-strokedark max-w-[150px] truncate overflow-hidden whitespace-nowrap">
                      <p className="text-black dark:text-white">{item.type}</p>
                    </td>
                    <td className="border-b border-[#eee] py-2 px-4 dark:border-strokedark max-w-[250px] truncate overflow-hidden whitespace-nowrap">
                      <p
                        className="text-black dark:text-white truncate"
                        title={
                          typeof item.validationParams === 'object' &&
                          item.validationParams !== null
                            ? JSON.stringify(item.validationParams)
                            : item.validationParams || '-'
                        }
                      >
                        {typeof item.validationParams === 'object' &&
                        item.validationParams !== null
                          ? JSON.stringify(item.validationParams)
                          : item.validationParams || '-'}
                      </p>
                    </td>
                  </>
                )}
               
<td className="border-b border-[#eee] py-2 px-4 dark:border-strokedark">
  {isEditing === index ? (
    <select
      value={severity}
      onChange={(e) => setSeverity(e.target.value)}
      className="w-full rounded-lg border bg-transparent py-2 px-3"
    >
      <option value="">Select Severity</option>
      <option value="Low">Low</option>
      <option value="High">High</option>
      <option value="Medium">Medium</option>
    </select>
  ) : (
    <p className="text-black dark:text-white">
      {item.severity || '-'}
    </p>
  )}
</td>



                <td className="border-b border-[#eee] py-2 px-4 dark:border-strokedark">
                  <div className="flex items-center space-x-3.5">
                    {isEditing === index ? (
                      <>
                        <button
                          onClick={() => handleSave(index)}
                          className="text-green-600 font-medium"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setIsEditing(null);
                            setEditValue('');
                            setSelectedConnection(null);
                            setSelectedObject('');
                          }}
                          className="text-red-600 font-medium"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditClick(item, index)}
                          className="hover:text-primary"
                        >
                          <BsFillPencilFill className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(index)}
                          className="hover:text-primary"
                        >
                          <BsFillTrashFill className="h-5 w-5" />
                        </button>
                      </>
                    )}
                  </div>
                  {showDeleteConfirm && deleteIndex === index && (
                    <div className="absolute top-1/2 left-1/2 z-50 transform -translate-x-1/2 -translate-y-1/2">
                      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 w-full max-w-md">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                          Are you sure you want to delete this configuration?
                        </h2>
                        <div className="flex justify-end space-x-4">
                          <button
                            onClick={cancelDelete}
                            className="bg-gray-300 text-black px-4 py-2 rounded hover:bg-gray-400"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={confirmDelete}
                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination Controls */}
        <div className="flex justify-between items-center mt-4">
          <p className="text-sm text-gray-600">
            Showing {startIndex + 1}–
            {Math.min(startIndex + rowsPerPage, dataQualityConfigs.length)} of{' '}
            {dataQualityConfigs.length}
          </p>
          <div className="flex items-center justify-center space-x-4 mt-4 mb-4 text-sm font-medium">
            {/* Prev */}
            <span
              className={`cursor-pointer flex items-center space-x-1 ${
                currentPage === 1
                  ? 'text-gray-400 cursor-default'
                  : 'text-blue-600'
              }`}
              onClick={() => {
                if (currentPage > 1) setCurrentPage((prev) => prev - 1);
              }}
            >
              <span>&lt;</span>
              <span>Prev</span>
            </span>

            {/* Page Numbers */}
            {pageNumbers.map((page) => (
              <span
                key={page}
                onClick={() => setCurrentPage(page)}
                className={`cursor-pointer px-2 py-0.5 rounded ${
                  page === currentPage
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {page}
              </span>
            ))}

            {/* Next */}
            <span
              className={`cursor-pointer flex items-center space-x-1 ${
                currentPage === totalPages
                  ? 'text-gray-400 cursor-default'
                  : 'text-blue-600'
              }`}
              onClick={() => {
                if (currentPage < totalPages)
                  setCurrentPage((prev) => prev + 1);
              }}
            >
              <span>Next</span>
              <span>&gt;</span>
            </span>
          </div>
        </div>

        {title === 'Validity' && (
          <EditValidityModalAny
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            onSuccess={() => {
              dispatch(fetchDataQualityConfigs(title));
            }}
            configToEdit={selectedConfig}
            validationTypes={validationTypes}
            ruleName={ruleName}
            setRuleName={setRuleName}
            selectedConnection={selectedConnection}
            setSelectedConnection={setSelectedConnection}
            selectedDatabase={selectedDatabase}
            setSelectedDatabase={setSelectedDatabase}
            selectedObject={selectedObject}
            setSelectedObject={setSelectedObject}
            selectedAttribute={selectedAttribute}
            setSelectedAttribute={setSelectedAttribute}
            selectedValidationTypeId={selectedValidationTypeId}
            setSelectedValidationTypeId={setSelectedValidationTypeId}
            patternInput={patternInput}
            setPatternInput={setPatternInput}
            rawPatternText={rawPatternText}
            setRawPatternText={setRawPatternText}
            connections={connections}
            allTableFields={allTables}
            allTableColumns={allTableColumns}
          />
        )}

        <AddConfigModal
          modalType={title}
          isOpen={isAddConfigModalOpen}
          onClose={() => setIsAddConfigModalOpen(false)}
          onSuccess={() => dispatch(fetchDataQualityConfigs(title))}
          title={`Add ${title} Configuration`}
          dataQualityId={dataQualityId}
          validationTypes={validationTypes}
          allTables={allTables}
          allTableColumns={allTableColumns}
          onTableSelect={onTableSelect}
        />
      </div>
    </div>
  );
};

export default DataQualityTable;
