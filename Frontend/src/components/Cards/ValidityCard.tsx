import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { Download } from 'lucide-react';
import RuleTabs from './RuleTab';
import RuleHeader from './RuleHeader';

export interface ValidationRule {
  rule_name: string;
  rule_pattern?: string;
  count_of_invalid_values: number;
  invalid_values?: any;
  validation_params?: Record<string, any>;
  attribute?: string;
  validation_type?: string;
}

interface ValidityCardProps {
  validations: ValidationRule[];
   highlightAttribute?: string | null;  
}

const ITEMS_PER_PAGE = 40;

const ValidityCard: React.FC<ValidityCardProps> = ({ validations,highlightAttribute  }) => {
  console.log('validations', validations);
  const [activeRule, setActiveRule] = useState<ValidationRule | null>(null);
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [modalData, setModalData] = useState<{ value: string; keys: string }>({
    value: '',
    keys: '',
  });
  const [modalSearch, setModalSearch] = useState('');

 useEffect(() => {
  if (!validations.length) return;

  // If coming from dashboard with highlighted attribute
  if (highlightAttribute) {
    const matchedRule = validations.find(
      (r) =>
        r.attribute?.toLowerCase() === highlightAttribute.toLowerCase()
    );

    if (matchedRule) {
      setActiveRule(matchedRule);
      return;
    }
  }

  // fallback → first rule
  setActiveRule(validations[0]);
}, [validations, highlightAttribute]);


  const extractLoosePairs = (
    text: string,
  ): { key?: string; value: string }[] => {
    const regex = /"([^"]+)"\s*:\s*("([^"]*)"|[+-]?\d+(?:\.\d+)?)/g;
    const results: { key?: string; value: string }[] = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      const [, key, rawValue, quotedValue] = match;
      const cleaned =
        quotedValue !== undefined
          ? quotedValue
          : rawValue !== undefined
          ? rawValue
          : '';
      results.push({ key, value: cleaned });
    }
    return results;
  };
  const normalizeComputationalValues = (invalidValuesString: string) => {
    if (!invalidValuesString) return [];

    let parsed;
    try {
      parsed = JSON.parse(invalidValuesString);
    } catch {
      return [];
    }

    const rows: {
      id: string;
      computed_left: any;
      computed_right: any;
      difference: any;
      inputs: any;
    }[] = [];

    parsed.forEach((item: any) => {
      const rowId = Object.keys(item)[0];
      const data = item[rowId];

      const {
        computed_left,
        computed_right,
        difference,
        tolerance,
        expression,
        ...inputs
      } = data;

      rows.push({
        id: rowId,
        computed_left,
        computed_right,
        difference,
        inputs, // dynamic key-value pairs
      });
    });

    return rows;
  };

  const normalizeValues = (values: any): { key?: string; value: string }[] => {
    if (!values) return [];

    if (typeof values === 'string') {
      try {
        values = JSON.parse(values);
      } catch {
        const loosePairs = extractLoosePairs(values);
        if (loosePairs.length > 0) return loosePairs;
        return [{ value: values }];
      }
    }

    if (!Array.isArray(values)) values = [values];
    const rows: { key?: string; value: string }[] = [];

    values.forEach(
      (
        val: { [s: string]: unknown } | ArrayLike<unknown> | null,
        idx: number,
      ) => {
        if (typeof val === 'string' || typeof val === 'number') {
          rows.push({ key: String(idx + 1), value: String(val) });
        } else if (typeof val === 'object' && val !== null) {
          Object.entries(val).forEach(([k, v]) => {
            let formattedValue;
            if (typeof v === 'object' && v !== null) {
              formattedValue = Object.entries(v)
                .map(([k, subvalue]) => `${k}:${subvalue}`)
                .join('; ');
            } else {
              formattedValue = v !== undefined ? String(v) : '';
            }
            rows.push({ key: k, value: formattedValue });
          });
        } else {
          rows.push({ key: String(idx + 1), value: String(val) });
        }
      },
    );

    return rows;
  };

  // Group invalid values
  let invalidValues;

  if (activeRule?.validation_type === 'Computational') {
    invalidValues = normalizeComputationalValues(activeRule.invalid_values);
  } else {
    invalidValues = normalizeValues(activeRule?.invalid_values);
  }

  // Normalize entries to a consistent shape { key?: string; value: string }
  const normalizedEntries: { key?: string; value: string }[] = (
    invalidValues || []
  ).map((item: any) => {
    if (item && typeof item === 'object' && 'id' in item) {
      // computational row -> use id as key and stringify relevant fields as value
      const { id, computed_left, computed_right, difference, inputs } = item;
      const valueStr = JSON.stringify({
        computed_left,
        computed_right,
        difference,
        inputs,
      });
      return { key: String(id), value: valueStr };
    }

    // already in { key?, value } form or primitive -> normalize accordingly
    if (item && typeof item === 'object' && 'value' in item) {
      return { key: item.key, value: String(item.value) };
    }

    // fallback for primitives
    return { value: String(item) };
  });

  const grouped = normalizedEntries.reduce(
    (acc: Record<string, string[]>, { key, value }) => {
      if (!acc[value]) acc[value] = [];
      if (key) acc[value].push(key);
      return acc;
    },
    {},
  );
  const groupedArray = Object.entries(grouped).map(([value, keys]) => ({
    value,
    keys: keys.join(', '),
  }));

  // Filter + Pagination
  const start = (page - 1) * ITEMS_PER_PAGE;

  // For computational rules, filter rows by any value in the row (id, inputs, computed fields)
  const computationalFiltered =
    activeRule?.validation_type === 'Computational'
      ? (invalidValues || []).filter((row: any) => {
          if (!filter) return true;
          const haystack = [
            row.id,
            row.computed_left,
            row.computed_right,
            row.difference,
            ...Object.entries(row.inputs || {}).map(
              ([k, v]) => `${k}:${v ?? ''}`,
            ),
          ]
            .join(' ')
            .toLowerCase();
          return haystack.includes(filter.toLowerCase());
        })
      : [];

  const filtered = groupedArray.filter((item) =>
    item.value.toLowerCase().includes(filter.toLowerCase()),
  );

  const totalPages =
    activeRule?.validation_type === 'Computational'
      ? Math.ceil(computationalFiltered.length / ITEMS_PER_PAGE) || 1
      : Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;

  const currentComputationalItems =
    activeRule?.validation_type === 'Computational'
      ? computationalFiltered.slice(start, start + ITEMS_PER_PAGE)
      : [];

  const currentNonComputationalItems =
    activeRule?.validation_type !== 'Computational'
      ? filtered.slice(start, start + ITEMS_PER_PAGE)
      : [];

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(
      groupedArray.map((g) => ({
        Value: g.value,
        'Count ': g.keys.split(',').length,
        Keys: g.keys,
      })),
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Invalid Values');
    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    saveAs(
      new Blob([buffer], { type: 'application/octet-stream' }),
      'invalid_values.xlsx',
    );
  };
  const getOrderedColumnsFromExpression = (expression: string) => {
    try {
      // Remove spaces
      expression = expression.replace(/\s+/g, '');

      const [lhs, rhs] = expression.split('=');

      // Extract potential column names (alphabetic tokens)
      const lhsTokens = lhs.split(/[^a-zA-Z0-9_]+/).filter(Boolean);
      const rhsTokens = rhs.split(/[^a-zA-Z0-9_]+/).filter(Boolean);

      return [...lhsTokens, ...rhsTokens]; // left side first.then right
    } catch {
      return [];
    }
  };

  let inputColumns: string[] = [];

  if (activeRule?.validation_type === 'Computational') {
    const expr = activeRule.validation_params?.expression || '';
    const ordered = getOrderedColumnsFromExpression(expr);

    const available = Array.from(
      new Set(invalidValues.flatMap((r: any) => Object.keys(r.inputs || {}))),
    );

    // final input order = ordered columns first. then leftover columns
    inputColumns = [
      ...ordered.filter((c) => available.includes(c)),
      ...available.filter((c) => !ordered.includes(c)),
    ];
  }

  return (
    <div className="p-6 border rounded-2xl shadow-sm bg-white">
      {/* Tabs */}
      <RuleTabs
        validations={validations}
        activeRule={activeRule}
        onSelect={(r) => {
          setActiveRule(r);
          setFilter('');
          setPage(1);
        }}
          highlightAttribute={highlightAttribute}   
      />

      {activeRule ? (
        <div>
          <RuleHeader
            rule={activeRule}
            filter={filter}
            onFilterChange={setFilter}
          />

          {/* Table */}
          {/* Table */}
          {(activeRule.validation_type === 'Computational'
            ? currentComputationalItems
            : currentNonComputationalItems
          ).length > 0 ? (
            <div className="overflow-x-auto rounded-lg shadow-sm">
              <div className="flex justify-end mb-1">
                <button
                  type="button"
                  onClick={exportToExcel}
                  title="Export"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium bg-black text-white hover:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-300"
                >
                  <Download size={14} />
                  <span className="hidden sm:inline">Export</span>
                </button>
              </div>

              {/* Render computational table */}
              {activeRule.validation_type === 'Computational' ? (
                <table className="min-w-full text-sm text-left border border-gray-200">
                  <thead className="bg-black text-white font-semibold">
                    <tr>
                      <th className="px-4 py-2 border-b">OrderId</th>

                      {/* Dynamic input columns */}
                      {inputColumns.map((col) => (
                        <th key={col} className="px-4 py-2 border-b capitalize">
                          {col}
                        </th>
                      ))}

                      {/* Fixed computational columns */}
                      <th className="px-4 py-2 border-b text-center">
                        Expected
                      </th>

                      <th className="px-4 py-2 border-b text-center">
                        Difference
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {currentComputationalItems.map((row: any, idx: number) => (
                        <tr
                          key={idx}
                          className={`${
                            idx % 2 === 0 ? 'bg-blue-50' : 'bg-white'
                          } border-b`}
                        >
                          {/* Row number */}
                          <td className="px-4 py-2 font-semibold text-gray-800">
                            {row.id}
                          </td>

                          {/* Dynamic input columns */}
                          {inputColumns.map((col) => (
                            <td
                              key={col}
                              className="px-4 py-2 font-mono text-gray-800"
                            >
                              {row.inputs[col]}
                            </td>
                          ))}

                          {/* Computed fields */}
                          <td className="px-4 py-2 text-center">
                            {row.computed_left}
                          </td>

                          <td
                            className="px-4 py-2 text-center font-bold"
                            style={{
                              color: row.difference !== 0 ? 'red' : 'green',
                            }}
                          >
                            {row.difference}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              ) : (
                /*  Default table for all other validation types */
                <table className="min-w-full text-sm text-left border border-gray-200">
                  <thead className="bg-black text-white font-semibold">
                    <tr>
                      <th className="px-4 py-2 border-b">Value</th>
                      <th className="px-4 py-2 border-b text-center">Count</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentNonComputationalItems.map((item, idx) => (
                      <tr
                        key={idx}
                        onClick={() => {
                          setModalData(item);
                          setShowModal(true);
                          setModalSearch('');
                        }}
                        className={`cursor-pointer ${
                          idx % 2 === 0 ? 'bg-blue-50' : 'bg-white'
                        } hover:bg-blue-100 transition-colors border-b last:border-none`}
                      >
                        <td className="px-4 py-2 font-mono text-gray-800">
                          {item.value}
                        </td>
                        <td className="px-4 py-2 text-gray-800 font-semibold text-center">
                          {item.keys.split(',').length}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <p className="text-gray-500 italic text-center py-4">
              No invalid values found.
            </p>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-4">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-100"
              >
                Prev
              </button>
              <span className="text-sm text-gray-600">
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 text-sm border rounded-lg disabled:opacity-50 hover:bg-gray-100"
              >
                Next
              </button>
            </div>
          )}
        </div>
      ) : (
        <p className="text-gray-500 text-sm italic">
          Select a rule to view details.
        </p>
      )}

      {/* Modal */}
      {showModal && modalData && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-[90%] max-w-lg p-6 relative">
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-3 right-3 text-gray-600 hover:text-black text-lg font-bold"
            >
              ✕
            </button>

            <h3 className="text-lg font-semibold text-gray-800 mb-3">
              Invalid Value Details
            </h3>
            <p className="text-sm text-gray-600 mb-2">
              <span className="font-medium text-gray-800">Value:</span>{' '}
              {modalData.value}
            </p>

            {/* Search + Download inside modal */}
            <div className="flex items-center gap-2 mb-3">
              <input
                type="text"
                placeholder="Search keys..."
                value={modalSearch}
                onChange={(e) => setModalSearch(e.target.value.toLowerCase())}
                className="w-full border border-gray-400 rounded-md px-3 py-1 text-sm"
              />
            </div>

            <div className="bg-gray-50 rounded-lg p-3 max-h-64 overflow-y-auto border">
              <p className="text-sm text-gray-800 font-medium mb-2">
                Keys ({modalData.keys.split(',').length})
              </p>
              <ul className="text-sm text-gray-700 space-y-1">
                {modalData.keys
                  .split(',')
                  .filter((k) => k.toLowerCase().includes(modalSearch))
                  .map((k, i) => (
                    <li
                      key={i}
                      className="border-b border-gray-100 last:border-none pb-1"
                    >
                      {k.trim()}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidityCard;
