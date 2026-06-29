import React, { useEffect, useRef, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import HeatmapGrid from './HeatmapGrid';

interface ValueEntry {
  label: string;
  value: number;
}

interface UniquenessCardProps {
  attribute: string;
  valueDistribution?: string;
  totalValues?: number;
  uniqueCounts?: number;
}

const UniquenessCard: React.FC<UniquenessCardProps> = ({
  attribute,

  valueDistribution,
  totalValues,
  uniqueCounts,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [minPercent, setMinPercent] = useState<number>(0);
  const [maxPercent, setMaxPercent] = useState<number>(100);
  const filterInputRef = useRef<HTMLInputElement | null>(null);

  if (!valueDistribution) {
    return (
      <div className="p-4 border rounded-lg text-gray-400 text-center">
        No data available for {attribute}
      </div>
    );
  }

  const entries: ValueEntry[] = valueDistribution.split(',').map((pair) => {
    const lastColonIndex = pair.lastIndexOf(':');
    const label = pair.slice(0, lastColonIndex).trim();
    const valStr = pair.slice(lastColonIndex + 1).trim();
    return {
      label,
      value: parseFloat(valStr.replace('%', '')),
    };
  });

  const isPie = entries.length <= 10;
  const dataMin = Math.min(...entries.map((e) => e.value));
  const dataMax = Math.max(...entries.map((e) => e.value));
  const filtered = entries
    .filter((e) => e.value >= minPercent && e.value <= maxPercent)
    .filter((e) =>
      searchQuery
        ? e.label.toLowerCase().includes(searchQuery.toLowerCase())
        : true,
    )
    .sort((a, b) => b.value - a.value);

  useEffect(() => {
    setMinPercent(dataMin);
    setMaxPercent(dataMax);
  }, [valueDistribution]);

  return (
    <div className="w-full space-y-4">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
        <div className="flex items-center gap-2 text-sm">
          <h3 className="text-base font-semibold text-gray-800 dark:text-gray-100">
            {attribute}
          </h3>
          <span className="inline-flex items-center rounded-full bg-gray-200 px-2 py-0.5 text-xs font-medium text-gray-900">
            Unique Count: {uniqueCounts}
          </span>
          <span className="inline-flex items-center rounded-full bg-orange-100 px-2 py-0.5 text-xs font-medium text-gray-900">
            Total Count: {totalValues}
          </span>
        </div>
        <div className="text-xs text-gray-600 dark:text-gray-400">
          <b>Range:</b> {dataMin.toFixed(1)}% – {dataMax.toFixed(1)}%
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)] gap-4 items-start">
        {/* Sidebar Filters */}
        <div className="flex flex-col gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter values..."
            className="w-full border rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
            ref={filterInputRef}
          />

          <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
            <span>Percentage Range</span>
            <span>
              {minPercent.toFixed(1)}% - {maxPercent.toFixed(1)}%
            </span>
          </div>

          <div className="space-y-1 text-xs text-gray-700 dark:text-gray-300">
            <label>Minimum %</label>
            <input
              type="range"
              min={Math.floor(dataMin)}
              max={Math.ceil(dataMax)}
              step={0.1}
              value={minPercent}
              onChange={(e) =>
                setMinPercent(Math.min(Number(e.target.value), maxPercent))
              }
              className="w-full"
            />
            <label>Maximum %</label>
            <input
              type="range"
              min={Math.floor(dataMin)}
              max={Math.ceil(dataMax)}
              step={0.1}
              value={maxPercent}
              onChange={(e) =>
                setMaxPercent(Math.max(Number(e.target.value), minPercent))
              }
              className="w-full"
            />
          </div>
        </div>

        {/* Chart Area */}
        <div className="w-full">
          {filtered.length === 0 ? (
            <div className="text-sm text-gray-500 py-8 text-center">
              No data found
            </div>
          ) : isPie ? (
            <ReactApexChart
              type="pie"
              height={250}
              series={filtered.map((e) => e.value)}
              options={{
                labels: filtered.map((e) => e.label),
                chart: { background: 'transparent', foreColor: '#000' },
                colors: [
                  '#1E90FF',
                  '#2ECC71',
                  '#F4C542',
                  '#E74C3C',
                  '#9B59B6',
                  '#16A085',
                  '#F39C12',
                ],
                dataLabels: {
                  enabled: true,
                  style: {
                    fontSize: '10px',
                    fontWeight: 'bold',
                    colors: ['#111111'],
                  },
                  formatter: (_val: number, opts: any) =>
                    `${filtered[opts.seriesIndex].value.toFixed(1)}%`,
                },
                legend: {
                  show: true,
                  position: 'right',
                  fontSize: '11px',
                  formatter: (seriesName: string, opts: any) => {
                    const val = filtered[opts.seriesIndex].value;
                    return `${seriesName} (${val.toFixed(1)}%)`;
                  },
                },
                tooltip: {
                  y: {
                    formatter: (_val: number, opts: any) =>
                      `${filtered[opts.seriesIndex].value.toFixed(2)}%`,
                  },
                },
              }}
            />
          ) : (
            <HeatmapGrid
              entries={filtered}
              chunkSize={5}
              min={dataMin}
              max={dataMax}
              attributeName={attribute}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default UniquenessCard;
