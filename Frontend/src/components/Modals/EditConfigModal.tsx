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

interface ValidationType {
  id: number;
  type: string;
  pattern: string;
}

interface Config {
  id?: number;
  configId?: number;
  connectionId: string;
  database: string;
  objectname: string;
  attribute: string;
  severity?: string; 
   
  ruleName?: string;
  validationTypeId?: number;
  validationParams?: any;
  validationId?: number;
}

interface EditValidityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (config: any) => void;
  configToEdit: Config | null;
  validationTypes: ValidationType[];
  ruleName: string;
  setRuleName: (v: string) => void;
  selectedConnection: number | null;
  setSelectedConnection: (v: number | null) => void;
  selectedDatabase: string;
  setSelectedDatabase: (v: string) => void;
  selectedObject: string;
  setSelectedObject: (v: string) => void;
  selectedAttribute: string;
  setSelectedAttribute: (v: string) => void;
  selectedValidationTypeId: number | null;
  setSelectedValidationTypeId: (v: number | null) => void;
  patternInput: Record<string, any>;
  setPatternInput: (v: Record<string, any>) => void;
  rawPatternText: string;
  setRawPatternText: (v: string) => void;
  connections: Connection[];
  allTableFields: string[];

  allTableColumns:
    | {
        name: string;
        type: string;
      }[]
    | undefined;
}

const capitalizeLabel = (label: string) =>
  label.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

const EditValidityModal: React.FC<EditValidityModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  configToEdit,
  validationTypes,
  ruleName,
  setRuleName,
  selectedConnection,
  setSelectedConnection,
  selectedDatabase,
  setSelectedDatabase,
  selectedObject,
  setSelectedObject,
  selectedAttribute,
  setSelectedAttribute,
  selectedValidationTypeId,
  setSelectedValidationTypeId,
  patternInput,
  setPatternInput,
  rawPatternText,
  setRawPatternText,
  connections,
  allTableFields,
  allTableColumns,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [severity, setSeverity] = useState<string>('');

  const SEVERITY_OPTIONS = [
  { label: 'High', value: 'High' },
  { label: 'Low', value: 'Low' },
  { label: 'Medium', value: 'Medium' },
];


  const selectedValidationType = useMemo(
    () => validationTypes.find((v) => v.id === selectedValidationTypeId),
    [validationTypes, selectedValidationTypeId],
  );

  const isComputational = selectedValidationType?.type === 'Computational';

  const buildExpressionString = (lhs: string, target?: string) => {
    const lhsTrimmed = lhs?.trim() ?? '';
    if (target && lhsTrimmed) {
      return `${lhsTrimmed} = ${target}`;
    }
    return lhsTrimmed;
  };

  const deriveLhsExpression = (input: Record<string, any>) => {
    if (!input) return '';
    if (typeof input.lhs_expression === 'string') return input.lhs_expression;
    if (typeof input.expression === 'string') {
      return input.expression.split('=')[0]?.trim() ?? '';
    }
    if (Array.isArray(input.operands) && input.operands.length) {
      return input.operands
        .map((op: any, idx: number) => {
          const attr = op.attribute || '??';
          if (idx === 0) return attr;
          return `${op.operator || '+'} ${attr}`;
        })
        .join(' ')
        .trim();
    }
    return '';
  };

useEffect(() => {
  if (isOpen && configToEdit) {
    setSeverity(configToEdit.severity ?? "");
  }
}, [isOpen, configToEdit]);




  useEffect(() => {
    if (isOpen && configToEdit) {
      const vt = configToEdit.validationTypeId
        ? validationTypes.find((v) => v.id === configToEdit.validationTypeId)
        : undefined;

      let defaultPattern: Record<string, any> = {};
      try {
        defaultPattern = vt?.pattern ? JSON.parse(vt.pattern) : {};
      } catch {
        defaultPattern = {};
      }
      if (!rawPatternText || rawPatternText === '{}') {
        let existing: any = configToEdit.validationParams;
        try {
          if (typeof existing === 'string') existing = JSON.parse(existing);
        } catch {}
        const rawText =
          typeof existing === 'object' && existing !== null
            ? JSON.stringify(existing, null, 2)
            : typeof configToEdit.validationParams === 'string'
            ? configToEdit.validationParams
            : JSON.stringify(defaultPattern, null, 2);
        setRawPatternText(rawText);
        try {
          const obj =
            typeof existing === 'object' && existing !== null
              ? existing
              : JSON.parse(rawText || '{}');
          setPatternInput(obj);
        } catch {
          setPatternInput({});
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, configToEdit]);

  useEffect(() => {
    if (!isComputational) return;
    setPatternInput((prev: Record<string, any>) => {
      const lhs = deriveLhsExpression(prev || {});
      const target = selectedAttribute || prev?.target_attribute || '';
      const nextExpression = buildExpressionString(lhs, target);

      if (
        lhs === prev?.lhs_expression &&
        target === prev?.target_attribute &&
        prev?.expression === nextExpression
      ) {
        return prev;
      }

      return {
        ...prev,
        lhs_expression: lhs,
        target_attribute: target,
        expression: nextExpression,
      };
    });
  }, [isComputational, selectedAttribute]);

  const handleValidationTypeChange = (id: string) => {
    const validationTypeId = Number(id);
    setSelectedValidationTypeId(validationTypeId);

    const foundType = validationTypes.find((v) => v.id === validationTypeId);
    if (foundType) {
      try {
        const parsed = JSON.parse(foundType.pattern || '{}');
        setPatternInput(parsed);
        setRawPatternText(JSON.stringify(parsed, null, 2));
      } catch {
        setPatternInput({});
        setRawPatternText('{}');
      }
    } else {
      setPatternInput({});
      setRawPatternText('{}');
    }
  };

  const handleUpdate = async () => {
    if (!configToEdit) return;
    try {
      setIsLoading(true);
      const configPayload = {
        connectionId: selectedConnection,
        database: selectedDatabase,
        objectname: selectedObject,
        attribute: selectedAttribute,
        severity,
      };

      const response = await axios.put(
        ENDPOINTS.dataConfig(configToEdit.configId || configToEdit.id),
        configPayload,
      );

      if (selectedValidationTypeId) {
        const validitySubmit = {
          dataqualityconfig_id: configToEdit.configId,
          validation_id: selectedValidationTypeId,
          validation_params: patternInput || {},
          rule_name: ruleName || '',
          
        };

        await axios.put(
          ENDPOINTS.dataValidation(configToEdit.validationId),
          validitySubmit,
        );
      }

      const updatedConfig = {
        ...configToEdit,
        ...response.data,
        id: configToEdit.id || configToEdit.configId,
        connectionId: selectedConnection,
        database: selectedDatabase,
        objectname: selectedObject,
        attribute: selectedAttribute,

        ...(selectedValidationTypeId && {
          type: validationTypes.find((vt) => vt.id === selectedValidationTypeId)
            ?.type,
          validationParams: patternInput,
          rule_name: ruleName,
        }),
      };

      toast.success('Validity Config updated ');
      onSuccess?.(updatedConfig);
      onClose();
    } catch (err) {
      console.error(' Error updating validity config:', err);
      toast.error('Failed to update config');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) onClose();
  };

  const renderDynamicFields = () => {
    if (isComputational) {
      const lhsExpression =
        typeof patternInput.lhs_expression === 'string'
          ? patternInput.lhs_expression
          : deriveLhsExpression(patternInput || {});

      const targetAttribute = selectedAttribute || patternInput.target_attribute || '';
      const expressionPreview = buildExpressionString(lhsExpression, targetAttribute);

      const handleFormulaChange = (value: string) => {
        setPatternInput((prev: any) => {
          const target = selectedAttribute || prev?.target_attribute || '';
          const fullExpression = buildExpressionString(value, target);
          return {
            ...prev,
            lhs_expression: value,
            target_attribute: target,
            expression: fullExpression,
          };
        });
      };

      return (
        <div className="md:col-span-3 space-y-4">
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              Target Attribute (RHS):{' '}
              <span className="font-semibold">
                {selectedAttribute || 'Select an attribute'}
              </span>
            </p>
            <FormulaEditor
              value={lhsExpression}
              onChange={handleFormulaChange}
              attributes={(allTableColumns || []).map((col) => col.name)}
              placeholder={
                selectedAttribute
                  ? 'Type attribute names or pick from suggestions'
                  : 'Select a target attribute to start building a formula'
              }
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
              className="w-full border rounded py-2 px-3 bg-gray-100 font-mono text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Tolerance</label>
            <input
              type="text"
              value={patternInput.tolerance || ''}
              onChange={(e) =>
                setPatternInput((prev: any) => ({
                  ...prev,
                  tolerance: e.target.value,
                }))
              }
              className="w-full border rounded py-2 px-3"
            />
          </div>
        </div>
      );
    }

    // Default rendering for non-computational validations
    const keys = Object.keys(patternInput || {});
    if (keys.length === 0) return null;

    return keys.map((key) => (
      <div key={key} className="md:col-span-3">
        <label className="block text-sm font-medium mb-1">
          {capitalizeLabel(key)}
        </label>
        <input
          type="text"
          value={
            typeof patternInput[key] === 'object'
              ? JSON.stringify(patternInput[key])
              : patternInput[key]
          }
          onChange={(e) =>
            setPatternInput({ ...patternInput, [key]: e.target.value })
          }
          className="w-full rounded-md border py-2 px-4 mb-2"
        />
      </div>
    ));
  };

  if (!isOpen || !configToEdit) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-2 overflow-y-auto"
      onClick={handleOverlayClick}
    >
      <div className="bg-white dark:bg-boxdark rounded-lg shadow-xl max-w-4xl w-full max-h-[100vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold">Edit Validity Config</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-gray-600"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-6 overflow-y-auto flex-1 min-h-0">
          {/* Connection */}
          <div>
            <label className="block text-sm font-medium mb-2">Connection</label>
            <select
              value={selectedConnection ?? ''}
              disabled
              onChange={(e) => {
                const value = e.target.value ? Number(e.target.value) : null;
                setSelectedConnection(value);
              }}
              className="w-full rounded-lg border py-3 px-5"
            >
              {connections.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.filename}
                </option>
              ))}
            </select>
          </div>
          {/* Database */}
          <div>
            <label className="block text-sm font-medium mb-2">Database</label>
            <select
              value={selectedDatabase}
              disabled
              onChange={(e) => setSelectedDatabase(e.target.value)}
              className="w-full rounded-lg border py-3 px-5"
            >
              <option value="">Select Database</option>
              {connections.map((conn) => (
                <option key={conn.id} value={conn.status}>
                  {conn.status}
                </option>
              ))}
            </select>
          </div>
          {/* Object */}
          <div>
            <label className="block text-sm font-medium mb-2">Object</label>
            <select
              value={selectedObject}
              disabled
              onChange={(e) => {
                setSelectedObject(e.target.value);
                setSelectedAttribute('');
              }}
              className="w-full rounded-lg border py-3 px-5"
            >
              {allTableFields.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          {/* Attribute */}
          <div>
            <label className="block text-sm font-medium mb-2">Attribute</label>
            <select
              value={selectedAttribute}
              disabled
              onChange={(e) => setSelectedAttribute(e.target.value)}
              className="w-full rounded-lg border py-3 px-5"
            >
              {(allTableColumns ?? []).map((f) => (
                <option key={f.name} value={f.name}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
          <div>
  <label className="block text-sm font-medium mb-2">
    Severity
  </label>
  <select
    value={severity}
    onChange={(e) => setSeverity(e.target.value)}
    className="w-full rounded-lg border py-3 px-5"
  >
    <option value="">Select Severity</option>
    {SEVERITY_OPTIONS.map((s) => (
      <option key={s.value} value={s.value}>
        {s.label}
      </option>
    ))}
  </select>
</div>

          {/* Rule Name */}
          <div>
            <label className="block text-sm font-medium mb-2">Rule Name</label>
            <input
              type="text"
              value={ruleName}
              onChange={(e) => setRuleName(e.target.value)}
              disabled
              placeholder="Enter rule name"
              className="w-full rounded-lg border py-3 px-5"
            />
          </div>
          {/* Validation Type */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Validation Type
            </label>
            <select
              value={selectedValidationTypeId ?? ''}
              onChange={(e) => handleValidationTypeChange(e.target.value)}
              disabled
              className="w-full rounded-lg border py-3 px-5"
            >
              <option value="">Select Validation Type</option>
              {validationTypes.map((vt) => (
                <option key={vt.id} value={vt.id}>
                  {vt.type}
                </option>
              ))}
            </select>
          </div>

          {renderDynamicFields()}
        </div>

        <div className="flex justify-end space-x-3 p-3 border-t">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-3 py-0 border rounded-md"
          >
            Cancel
          </button>
          <button
            onClick={handleUpdate}
            disabled={
              isLoading ||
              !selectedConnection ||
              !selectedObject ||
              !selectedAttribute ||
              !selectedValidationTypeId ||
              !severity
            }
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 disabled:opacity-50"
          >
            {isLoading ? 'Updating…' : 'Update Config'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditValidityModal;
