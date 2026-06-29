import React from 'react';
import ValidityCard from '../Cards/ValidityCard';

interface ValidityTableProps {
  validityData: {
    rule_name: string;
    rule_pattern?: string;
    count_of_invalid_values: number;
    invalid_values?: string[];
    attribute?: string;
  }[];

  highlightAttribute?: string | null;
}

const ValidityTable: React.FC<ValidityTableProps> = ({
  validityData,
  highlightAttribute
}) => {

  // Group unique rules
  const rulesMap = new Map();
  validityData.forEach((r) => {
    if (r.count_of_invalid_values > 0) {
      if (!rulesMap.has(r.rule_name)) {
        rulesMap.set(r.rule_name, r);
      }
    }
  });

  const rules = Array.from(rulesMap.values());

  return <>{rules.length > 0 && <ValidityCard validations={rules} highlightAttribute={highlightAttribute} />}</>;
};

export default ValidityTable;


