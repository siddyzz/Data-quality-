import React from 'react';
import { Search, Download } from 'lucide-react';
import { ValidationRule } from './ValidityCard';

interface RuleHeaderProps {
  rule: ValidationRule;
  filter: string;
  onFilterChange: (val: string) => void;
}

const RuleHeader: React.FC<RuleHeaderProps> = ({
  rule,
  filter,
  onFilterChange,
}) => (
  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-6 border-b pb-3 mb-6">
    <div className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold text-gray-900">{rule.attribute}</h2>
      {rule.rule_pattern && (
        <p className="text-sm font-mono bg-gray-100 px-2 py-1 rounded text-gray-800">
          {rule.rule_pattern}
        </p>
      )}
      <span className="inline-flex items-center px-3 py-1 text-xs font-semibold text-white bg-orange-500 rounded-full w-fit">
        {rule.count_of_invalid_values} Rule Violations
      </span>
    </div>

    <div className="flex flex-col sm:flex-row gap-2 items-center">
      <div className="relative w-64">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          type="text"
          placeholder="Filter values..."
          value={filter}
          onChange={(e) => onFilterChange(e.target.value)}
          className="w-full bg-white border border-gray-300 text-gray-900 placeholder-gray-400 pl-9 pr-3 py-2 rounded-full text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
        />
      </div>
    </div>

    {rule.validation_params && (
      <div className="bg-gray-50 border rounded-lg px-4 py-3 text-sm text-gray-700 min-w-[220px]">
        <p className="font-medium mb-1">Validation Params</p>
        <ul className="space-y-1">
          {Object.entries(rule.validation_params).map(([key, value]) => {
            let displayValue = '';
            if (Array.isArray(value)) displayValue = value.join(', ');
            else if (typeof value === 'object' && value !== null)
              displayValue = Object.values(value).join(', ');
            else displayValue = String(value);

            return (
              <li key={key}>
                <span className="font-bold text-gray-700">
                  {key.replace(/_/g, ' ')}:
                </span>{' '}
                <span className="font-semibold text-gray-900">
                  {displayValue}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    )}
  </div>
);

export default RuleHeader;
