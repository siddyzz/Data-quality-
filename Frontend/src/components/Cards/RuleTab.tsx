import React from 'react';
import { ValidationRule } from './ValidityCard';

interface RuleTabsProps {
  validations: ValidationRule[];
  activeRule: ValidationRule | null;
  onSelect: (rule: ValidationRule) => void;
  highlightAttribute?: string | null;
}

const RuleTabs: React.FC<RuleTabsProps> = ({
  validations,
  activeRule,
  onSelect,
  highlightAttribute
}) => (
  <div className="flex space-x-2 border-b mb-2">
    {validations.map((rule, idx) => {
      const isActive = activeRule?.rule_name === rule.rule_name;
      return (
        <button
  className={`
    px-3 py-1 rounded-full text-sm font-medium transition
    ${isActive ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-800"}
    ${
      highlightAttribute &&
      rule.attribute?.toLowerCase() === highlightAttribute.toLowerCase()
        ? "ring-2 ring-grey-500 ring-offset-2 blink-3-times"
        : ""
    }
  `}
  onClick={() => onSelect(rule)}
>
  {rule.rule_name}
</button>

        );
    })}
  </div>
);

export default RuleTabs;
