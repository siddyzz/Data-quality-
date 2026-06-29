import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import ENDPOINTS from '../../helpers/endpoints';
import { toast } from 'react-toastify';
import FormulaEditor from '../Formulas/FormulaBuilder';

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

type ValidationType = {
  id: number;
  type: string;
  pattern: string;
};

interface AddConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (config: any) => void;
  title?: string;
  dataQualityId?: number;
  modalType?: string;
  validationTypes?: ValidationType[];
  allTables?: string[];
  allTableColumns?: { name: string; type: string }[];

  onTableSelect?: (tableName: string) => void;
}

const AddConfigModal: React.FC<AddConfigModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  title = '',
  dataQualityId,
  modalType = title,
  validationTypes = [],
  allTables = [],
  allTableColumns = [],
  onTableSelect,
}) => {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [newConfig, setNewConfig] = useState<Config>({
    connectionId: '',
    database: '',
    objectname: '',
    attribute: '',
  
  });
  const [ruleName, setRuleName] = useState<string>('');
  const [selectedValidationTypeId, setSelectedValidationTypeId] = useState<
    number | null
  >(null);
  const [patternInput, setPatternInput] = useState<Record<string, any>>({});
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {},
  );
  const [severity, setSeverity] = useState<string>('');

  


  const selectedValidationType = useMemo(
    () => validationTypes.find((vt) => vt.id === selectedValidationTypeId),
    [validationTypes, selectedValidationTypeId],
  );

  const isComputational = selectedValidationType?.type === 'Computational';

  const buildExpressionString = (lhs: string, target?: string) => {
    const lhsTrimmed = typeof lhs === 'string' ? lhs.trim() : '';
    if (target && lhsTrimmed) {
      return `${lhsTrimmed} = ${target}`;
    }
    return lhsTrimmed;
  };

  useEffect(() => {
    if (isOpen) fetchConnections();
  }, [isOpen]);

  useEffect(() => {
    if (!isComputational) return;
    setPatternInput((prev) => {
      const lhs =
        typeof prev?.lhs_expression === 'string'
          ? prev.lhs_expression
          : typeof prev?.expression === 'string'
          ? prev.expression.split('=')[0]?.trim() ?? ''
          : '';
      const targetAttribute =
        prev?.target_attribute || newConfig.attribute || '';
      const nextExpression = buildExpressionString(lhs, targetAttribute);

      if (
        lhs === prev?.lhs_expression &&
        targetAttribute === prev?.target_attribute &&
        prev?.expression === nextExpression
      ) {
        return prev;
      }

      return {
        ...prev,
        lhs_expression: lhs,
        target_attribute: targetAttribute,
        expression: nextExpression,
      };
    });
  }, [isComputational, newConfig.attribute]);

  const fetchConnections = () => {
    axios
      .get<{ data: Connection[] }>(ENDPOINTS.connection)
      .then((res) => setConnections(res.data.data))
      .catch((err) => console.error('Error fetching connections:', err));
  };

  useEffect(() => {
    if (!selectedValidationTypeId || !selectedValidationType) return;

    const type = selectedValidationType.type;

    if (!patternInput || Object.keys(patternInput).length === 0) {
      switch (type) {
        case 'Range':
          setPatternInput({ min_value: '', max_value: '' });
          break;
        case 'Regex Pattern':
          setPatternInput({ pattern: '' });
          break;
        case 'Allowed values':
          setPatternInput({ allowed_values: [] });
          break;
        case 'Disallowed values':
          setPatternInput({ disallowed_values: [] });
          break;
        case 'Length Range':
          setPatternInput({ min_length: '', max_length: '' });
          break;
        case 'Chronological':
          setPatternInput({ earlier_column: '', later_column: '' });
          break;
        case 'Computational':
        setPatternInput({
          tolerance: '',
          lhs_expression: '',
          target_attribute: newConfig.attribute || '',
          expression: buildExpressionString('', newConfig.attribute || ''),
        });
          break;
        default:
          setPatternInput({});
      }
    }
  }, [selectedValidationType, selectedValidationTypeId, newConfig.attribute]);

  const handleValidationTypeChange = (id: string) => {
    const validationTypeId = Number(id);
    setSelectedValidationTypeId(validationTypeId);

    const foundType = validationTypes.find((v) => v.id === validationTypeId);
    if (foundType) {
      try {
        const parsedPattern = JSON.parse(foundType.pattern || '{}');
        // For computational type, ensure target_attribute is set from selected attribute
        if (foundType.type === 'Computational' && newConfig.attribute) {
          parsedPattern.target_attribute = newConfig.attribute;
        }
        setPatternInput(parsedPattern);
      } catch {
        setPatternInput({});
        setJsonError(null);
      }
    } else {
      setPatternInput({});
    }
    setTouchedFields({});
  };

  const handlePatternChange = (key: string, value: any) => {
    setPatternInput((prev) => ({ ...prev, [key]: value }));
    setTouchedFields((prev) => ({ ...prev, [key]: true }));
  };

  const handleAttributeSelection = (value: string) => {
    setNewConfig((prev) => ({ ...prev, attribute: value }));

    // For computational type, the selected attribute becomes the target attribute
    if (isComputational) {
      setPatternInput((prev) => {
        const lhs =
          typeof prev?.lhs_expression === 'string'
            ? prev.lhs_expression
            : typeof prev?.expression === 'string'
            ? prev.expression
            : '';

        return {
          ...prev,
          lhs_expression: lhs,
          target_attribute: value, // Set selected attribute as target attribute
          expression: buildExpressionString(lhs),
        };
      });
    }
  };

  useEffect(() => {
    if (!selectedValidationTypeId) {
      setValidationError(null);
      return;
    }

    if (!selectedValidationType) {
      setValidationError(null);
      return;
    }

    const type = selectedValidationType.type;

    if (type === 'Range' && touchedFields['max_value']) {
      const min = Number(patternInput.min_value);
      const max = Number(patternInput.max_value);
      if (!isNaN(min) && !isNaN(max) && max <= min) {
        setValidationError('Max Value should be greater than Min Value');
      } else {
        setValidationError(null);
      }
    } else if (type === 'Length Range' && touchedFields['max_length']) {
      const min = Number(patternInput.min_length);
      const max = Number(patternInput.max_length);
      if (!isNaN(min) && !isNaN(max) && max <= min) {
        setValidationError('Max Length should be greater than Min Length');
      } else {
        setValidationError(null);
      }
    } else {
      setValidationError(null);
    }
  }, [
    patternInput,
    selectedValidationType,
    selectedValidationTypeId,
    touchedFields,
  ]);

  const renderDynamicFields = () => {
    if (!selectedValidationTypeId || !selectedValidationType) return null;

    const type = selectedValidationType.type;

    switch (type) {
      case 'Allowed values':
      case 'Disallowed values':
        return (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </label>
            <input
              type="text"
              value={
                Array.isArray(
                  patternInput[
                    type === 'Allowed values'
                      ? 'allowed_values'
                      : 'disallowed_values'
                  ],
                )
                  ? (
                      patternInput[
                        type === 'Allowed values'
                          ? 'allowed_values'
                          : 'disallowed_values'
                      ] as string[]
                    ).join(',')
                  : ''
              }
              onChange={(e) =>
                handlePatternChange(
                  type === 'Allowed values'
                    ? 'allowed_values'
                    : 'disallowed_values',
                  e.target.value.split(',').map((v) => v.trim()),
                )
              }
              placeholder={`Enter comma separated values for ${type}`}
              className="w-full rounded-lg border py-2 px-3 mb-2"
            />
          </div>
        );
      case 'Range':
        return (
          <div className="grid grid-cols-2 gap-4 md:col-span-2">
            <div>
              <label className="block text-sm font-medium mb-1">
                Min Value
              </label>
              <input
                type="number"
                value={patternInput.min_value}
                onChange={(e) =>
                  handlePatternChange('min_value', e.target.value)
                }
                className="w-full rounded-lg border py-2 px-3 mb-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Max Value
              </label>
              <input
                type="number"
                value={patternInput.max_value}
                onChange={(e) =>
                  handlePatternChange('max_value', e.target.value)
                }
                className="w-full rounded-lg border py-2 px-3 mb-2"
              />
            </div>
          </div>
        );
      case 'Regex Pattern':
        return (
          <div className="md:col-span-2">
            <label className="block text-sm font-medium mb-1">Pattern</label>
            <input
              type="text"
              value={patternInput.pattern}
              onChange={(e) => handlePatternChange('pattern', e.target.value)}
              placeholder="Enter regex pattern"
              className="w-full rounded-lg border py-2 px-3 mb-2"
            />
          </div>
        );
      case 'Length Range':
        return (
          <div className="grid grid-cols-2 gap-4 md:col-span-2">
            <div>
              <label className="block text-sm font-medium mb-1">
                Min Length
              </label>
              <input
                type="number"
                value={patternInput.min_length}
                onChange={(e) =>
                  handlePatternChange('min_length', e.target.value)
                }
                className="w-full rounded-lg border py-2 px-3 mb-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Max Length
              </label>
              <input
                type="number"
                value={patternInput.max_length}
                onChange={(e) =>
                  handlePatternChange('max_length', e.target.value)
                }
                className="w-full rounded-lg border py-2 px-3 mb-2"
              />
            </div>
          </div>
        );
      case 'Chronological':
        return (
          <div className="grid grid-cols-2 gap-4 md:col-span-2">
            <div>
              <label className="block text-sm font-medium mb-1">
                Earlier Column
              </label>
              <input
                type="text"
                value={patternInput.earlier_column}
                onChange={(e) =>
                  handlePatternChange('earlier_column', e.target.value)
                }
                className="w-full rounded-lg border py-2 px-3 mb-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Later Column
              </label>
              <input
                type="text"
                value={patternInput.later_column}
                onChange={(e) =>
                  handlePatternChange('later_column', e.target.value)
                }
                className="w-full rounded-lg border py-2 px-3 mb-2"
              />
            </div>
          </div>
        );

      case 'Computational': {
        const lhsExpression =
          typeof patternInput.lhs_expression === 'string'
            ? patternInput.lhs_expression
            : typeof patternInput.expression === 'string'
            ? patternInput.expression.split('=')[0]?.trim() ?? ''
            : '';

        const targetAttribute = newConfig.attribute || patternInput.target_attribute || '';
        const expressionPreview = buildExpressionString(lhsExpression, targetAttribute);
        const handleFormulaChange = (newLhs: string) => {
          setPatternInput((prev) => {
            const rhs = newConfig.attribute || prev?.target_attribute || '';
            const fullExpression = buildExpressionString(newLhs, rhs);
            return {
              ...prev,
              lhs_expression: newLhs,
              target_attribute: rhs,
              expression: fullExpression,
            };
          });
        };

        return (
          <div className="md:col-span-2 space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                Target Attribute (RHS):{' '}
                <span className="font-semibold">
                  {newConfig.attribute || 'Select an attribute above'}
                </span>
              </p>

              <FormulaEditor
                value={patternInput.lhs_expression ?? ''}
                onChange={handleFormulaChange}
                attributes={allTableColumns.map((c) => c.name)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Expression Preview
              </label>
              <input
                type="text"
                value={expressionPreview}
                readOnly
                className="w-full rounded-lg border py-2 px-3 mb-2 bg-gray-100 font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Tolerance
              </label>
              <input
                type="text"
                value={patternInput.tolerance || ''}
                onChange={(e) =>
                  handlePatternChange('tolerance', e.target.value)
                }
                placeholder="Enter tolerance (e.g. 0.01)"
                className="w-full rounded-lg border py-2 px-3 mb-2"
              />
            </div>
          </div>
        );
      }

      default:
        return <p className="text-red-500">Unsupported validation type</p>;
    }
  };

  const handleNewConfigSubmit = async () => {
    if (
      !newConfig.connectionId ||
      !newConfig.objectname ||
      !newConfig.attribute
    )
      return;
    if (modalType === 'Validity' && !selectedValidationTypeId) return;
    if (validationError) return;

    try {
      setIsLoading(true);
      const configToSubmit = {
        dataQualityId,
        connectionId: Number(newConfig.connectionId),
        database:
          connections.find((c) => c.id === Number(newConfig.connectionId))
            ?.status || '',
        objectname: newConfig.objectname,
        attribute: newConfig.attribute,
        severity: severity || null,
      };

      const configResponse = await axios.post(
        ENDPOINTS.dataConfig(),
        configToSubmit,
      );

      if (modalType === 'Validity' && selectedValidationTypeId) {
        const newConfigId =
          configResponse.data.data?.id || configResponse.data.id;
        await axios.post(ENDPOINTS.dataValidation(), {
          dataqualityconfig_id: newConfigId,
          validation_id: selectedValidationTypeId,
          validation_params: patternInput,
          rule_name: ruleName,
          severity: severity,
          is_active: true,
        });
        toast.success('Validity Config added ');
      }

      onSuccess?.(configResponse.data);
      resetForm();
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(
        error.response?.data?.message || 'Failed to add configuration.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setNewConfig({
      connectionId: '',
      database: '',
      objectname: '',
      attribute: '',
    });
    setRuleName('');
    setSelectedValidationTypeId(null);
    setPatternInput({});
    setJsonError(null);
    setValidationError(null);
    setTouchedFields({});
  };

  if (!isOpen) return null;
  console.log(
    'ATTRIBUTES:',
    allTableColumns.map((c) => c.name),
  );
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-6"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-boxdark rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between p-4 border-b bg-blue-50">
          <h2 className="text-xl font-bold">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            X
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Connection</label>
            <select
              value={newConfig.connectionId}
              onChange={(e) =>
                setNewConfig({ ...newConfig, connectionId: e.target.value })
              }
              className="w-full rounded-lg border py-2 px-3"
            >
              <option value="">Select Connection</option>
              {connections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.filename}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Database</label>
            <select
              value={newConfig.database}
              onChange={(e) =>
                setNewConfig({ ...newConfig, database: e.target.value })
              }
              className="w-full rounded-lg border py-2 px-3"
            >
              <option value="">Select Database</option>
              {connections.map((c) => (
                <option key={c.id} value={c.status}>
                  {c.status}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Object</label>
            <select
              value={newConfig.objectname}
              onChange={(e) => {
                setNewConfig({ ...newConfig, objectname: e.target.value });
                onTableSelect?.(e.target.value);
              }}
              className="w-full rounded-lg border py-2 px-3"
            >
              <option value="">Select Object</option>
              {allTables.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-3">Attribute</label>
            <select
              value={newConfig.attribute}
              onChange={(e) => handleAttributeSelection(e.target.value)}
              className="w-full rounded-lg border py-2 px-3"
            >
              <option value="">Select Attribute</option>
              {allTableColumns.map((col) => (
                <option key={col.name} value={col.name}>
                  {col.name}
                </option>
              ))}
            </select>
          </div>
          <div>
  <label className="block text-sm font-medium mb-2">Severity</label>
  <select
    value={severity}
    onChange={(e) => setSeverity(e.target.value)}
    className="w-full rounded-lg border py-3 px-5"
  >
    <option value="">Select Severity</option>
    <option value="High">High</option>
    <option value="Low">Low</option>
    <option value="Medium">Medium</option>
  </select>
</div>



          {modalType === 'Validity' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Rule Name
                </label>
                <input
                  type="text"
                  value={ruleName}
                  onChange={(e) => setRuleName(e.target.value)}
                  className="w-full rounded-lg border py-2 px-3"
                  placeholder="Enter rule name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Validation Type
                </label>
                <select
                  value={selectedValidationTypeId ?? ''}
                  onChange={(e) => handleValidationTypeChange(e.target.value)}
                  className="w-full rounded-lg border py-2 px-3"
                >
                  <option value="">Select Validation Type</option>
                  {validationTypes.map((vt) => (
                    <option key={vt.id} value={vt.id}>
                      {vt.type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                {jsonError && <p className="text-red-500">{jsonError}</p>}
                {validationError && (
                  <p className="text-red-500">{validationError}</p>
                )}
                {renderDynamicFields()}
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end p-3 border-t space-x-2">
          <button onClick={resetForm} className="px-3 py-2 border rounded">
            Reset
          </button>
          <button
            onClick={handleNewConfigSubmit}
            disabled={isLoading || !!validationError || !severity}
            className="px-3 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
          >
            {isLoading ? 'Adding...' : 'Add Configuration'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddConfigModal;
