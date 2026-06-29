import React, { useState, useEffect } from 'react';

type ValidationType = {
  id: number;
  type: string;
  pattern: string;
};

interface ValidationTypeSelectorProps {
  validationTypes: ValidationType[];
  onChange: (data: {
    validationTypeId: number | null;
    pattern: Record<string, any>;
    isValid: boolean;
    ruleName: string;
  }) => void;
}

const ValidationTypeSelector: React.FC<ValidationTypeSelectorProps> = ({
  validationTypes,
  onChange,
}) => {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [patternInput, setPatternInput] = useState<Record<string, any>>({});
  const [rawPatternText, setRawPatternText] = useState<string>('{}');
  const [expectedKeys, setExpectedKeys] = useState<string[]>([]);
  const [missingKeys, setMissingKeys] = useState<string[]>([]);
  const [extraKeys, setExtraKeys] = useState<string[]>([]);
  const [isValid, setIsValid] = useState<boolean>(true);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [ruleName, setRuleName] = useState<string>('');

  useEffect(() => {
    const result = validateKeys();
    onChange({
      validationTypeId: selectedId,
      pattern: patternInput,
      isValid: result,
      ruleName,
    });
  }, [selectedId, patternInput, ruleName, jsonError, rawPatternText]);

  const handleTypeChange = (id: string) => {
    const validationTypeId = Number(id);
    setSelectedId(validationTypeId);

    const foundType = validationTypes.find((v) => v.id === validationTypeId);
    if (foundType) {
      try {
        const parsedPattern = JSON.parse(foundType.pattern || '{}');
        setPatternInput(parsedPattern);
        setExpectedKeys(Object.keys(parsedPattern));
        setRawPatternText(JSON.stringify(parsedPattern, null, 2));
        setJsonError(null);
      } catch {
        setPatternInput({});
        setExpectedKeys([]);
        setRawPatternText('{}');
        setJsonError(null);
      }
    } else {
      setPatternInput({});
      setExpectedKeys([]);
      setRawPatternText('{}');
      setJsonError(null);
    }
  };

  const validateKeys = () => {
    const inputKeys = Object.keys(patternInput || {});
    const missing = expectedKeys.filter((key) => !inputKeys.includes(key));
    const extras = inputKeys.filter((key) => !expectedKeys.includes(key));
    const hasExpectedKeys = expectedKeys.length > 0;
    const valid = jsonError
      ? false
      : hasExpectedKeys
      ? missing.length === 0 && extras.length === 0
      : true; // when no expected keys, any object (including empty) is valid

    setMissingKeys(missing);
    setExtraKeys(extras);
    setIsValid(valid);
    return valid;
  };

  return (
    <div className="space-y-6">
      {/* Rule Name + Validation Type side by side (responsive) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            Rule Name
          </label>
          <input
            type="text"
            value={ruleName}
            onChange={(e) => setRuleName(e.target.value)}
            placeholder="Enter rule name"
            className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent py-3 px-5 
                   font-medium outline-none transition focus:border-primary active:border-primary 
                   dark:border-form-strokedark dark:bg-form-input"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Validation Type
          </label>
          <select
            value={selectedId ?? ''}
            onChange={(e) => handleTypeChange(e.target.value)}
            className="w-full rounded-lg border-[1.5px] border-stroke bg-transparent py-3 px-5"
          >
            <option value="">Select Validation Type</option>
            {validationTypes.map((vt) => (
              <option key={vt.id} value={vt.id}>
                {vt.type}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Pattern stays below */}
      <div>
        <label className="block text-sm font-medium mb-1"> Pattern </label>
        <textarea
          className={`w-full h-52 rounded-lg border-[1.5px] py-3 px-4 font-mono text-lg text-yellow-500 bg-black ${
            isValid ? 'border-stroke' : 'border-red-500'
          } dark:border-form-strokedark dark:bg-form-input`}
          value={rawPatternText}
          onChange={(e) => {
            const text = e.target.value;
            setRawPatternText(text);
            try {
              const parsed = JSON.parse(text || '{}');
              setPatternInput(parsed);
              setJsonError(null);
            } catch (err: any) {
              setJsonError('Invalid JSON');
              setPatternInput({});
            }
          }}
          spellCheck={false}
        />
        {jsonError && <p className="text-red-500 text-sm mt-1">{jsonError}</p>}
        {expectedKeys.length > 0 && (
          <p className="text-xs text-gray-500 mt-1">
            Expected keys: {expectedKeys.join(', ')}
          </p>
        )}
        {!isValid && (
          <div className="text-red-500 text-sm mt-1 space-y-1">
            <p>JSON must contain exactly the expected keys shown above.</p>
            {missingKeys.length > 0 && <p>Missing: {missingKeys.join(', ')}</p>}
            {extraKeys.length > 0 && <p>Extra: {extraKeys.join(', ')}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ValidationTypeSelector;
