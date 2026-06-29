import React, { useState, useEffect, useMemo } from 'react';
import UniquenessCard from '../../UniquenessCardStats';

interface UniquenessTableProps {
  uniquenessData: any[];
  uniquenessResults?: any[];
  highlightAttribute?: string | null;
}

const UniquenessTable: React.FC<UniquenessTableProps> = ({
  uniquenessData = [],
  uniquenessResults = [],
  highlightAttribute,
}) => {
  const grouped = (uniquenessData || []).reduce(
    (acc, item) => {
      const attr = item.Attribute;
      if (!acc[attr]) {
        acc[attr] = {
          uniquecountSet: new Set(),
          valueDistributionList: [],
        };
      }
      if (!acc[attr].uniquecountSet.has(item.value)) {
        acc[attr].uniquecountSet.add(item.value);
        acc[attr].valueDistributionList.push(
          `${item.value}:${item.Percentage}%`,
        );
      }
      return acc;
    },
    {} as Record<
      string,
      { uniquecountSet: Set<string>; valueDistributionList: string[] }
    >,
  );

  // Track active tab
  const [activeTab, setActiveTab] = useState(0);
  const [hasAutoSelected, setHasAutoSelected] = useState(false);

  const entriesList = useMemo(() => {
    return Object.entries(grouped) as [
      string,
      { uniquecountSet: Set<string>; valueDistributionList: string[] },
    ][];
  }, [grouped]);

  useEffect(() => {
    if (hasAutoSelected) return;
    if (!highlightAttribute || entriesList.length === 0) return;

    const index = entriesList.findIndex(
      ([attr]) =>
        attr.replace(/_/g, ' ').toLowerCase() ===
        highlightAttribute.replace(/_/g, ' ').toLowerCase(),
    );

    if (index !== -1) {
      setActiveTab(index);
      setHasAutoSelected(true); // 🔑 VERY IMPORTANT
    }
  }, [highlightAttribute, entriesList, hasAutoSelected]);

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-center">
        <div className="inline-flex bg-gray-50 dark:bg-gray-800 rounded-full p-1.5 shadow-inner border border-gray-200 dark:border-gray-700">
          {entriesList.map(([attribute], index) => {
            const displayAttr = attribute
              .replace(/_/g, ' ')
              .replace(/\b\w/g, (c: string) => c.toUpperCase());

            const isActive = activeTab === index;

            const matched = uniquenessResults?.find(
              (r) =>
                r.Attribute?.toLowerCase() === attribute.toLowerCase() ||
                r.attribute?.toLowerCase() === attribute.toLowerCase(),
            );

            const validPercentage =
              matched?.valid_percentage || matched?.validPercentage;

            return (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium rounded-full transition-all duration-200 max-w-[155px] truncate
    ${
      isActive
        ? 'bg-blue-600 text-white shadow-sm'
        : 'text-gray-700 dark:text-gray-300 hover:text-blue-600'
    }
    ${
      highlightAttribute?.toLowerCase() === attribute.toLowerCase()
        ? 'ring-2 ring-grey-500 ring-offset-2 blink-3-times'
        : ''
    }
  `}
              >
                <span>{displayAttr}</span>
                {validPercentage && (
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-white text-blue-600'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {validPercentage}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 shadow-sm">
        {entriesList.map(([attribute, data], index) => {
          if (index !== activeTab) return null;
          const displayAttr = attribute
            .replace(/_/g, ' ')
            .replace(/\b\w/g, (c: string) => c.toUpperCase());
          const matched = uniquenessResults?.find(
            (r) =>
              r.Attribute?.toLowerCase() === attribute.toLowerCase() ||
              r.attribute?.toLowerCase() === attribute.toLowerCase(),
          );

          return (
            <div key={index} className="p-4">
              <UniquenessCard
                attribute={displayAttr}
                valueDistribution={data.valueDistributionList.join(', ')}
                totalValues={matched?.total_count}
                uniqueCounts={matched?.valid}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default UniquenessTable;
