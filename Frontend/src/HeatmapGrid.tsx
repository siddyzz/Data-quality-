import React, { useState, useMemo } from 'react';
import HeatMap from 'react-heatmap-grid';

function chunkArray<T>(arr: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size),
  );
}

function getHeatmapColor(value: number, min: number, max: number): string {
  const ratio = Math.min(Math.max((value - min) / (max - min), 0), 1);
  if (min === max) return '#edaa9eff';
  const colors = [
    '#FFF9F7',
    '#FFF5F3',
    '#FFF0EC',
    '#FFEAE5',
    '#FFE4DD',
    '#FFDED4',
    '#FFD6C2',
    '#FFCFB5',
    '#FFC8A8',
    '#FFC2A3',
    '#FFBB99',
    '#FFB38E',
    '#FFAD85',
    '#FFA77A',
    '#FFA070',
    '#FF9866',
    '#FF905A',
    '#FF884F',
    '#FF8347',
    '#FF7D3D',
    '#FF7633',
    '#FF6F29',
    '#FF6B2A',
    '#FA611D',
    '#F75A1A',
    '#F05011',
    '#E64A0E',
    '#D8430B',
    '#C63C08',
    '#B13605',
    '#992E00',
  ];
  const index = Math.floor(ratio * (colors.length - 1));
  return colors[index];
}

type HeatmapEntry = {
  value: number;
  label: string;
};

interface HeatmapGridProps {
  entries: HeatmapEntry[];
  chunkSize?: number;
  min: number;
  max: number;
  attributeName?: string;
}

const HeatmapGrid: React.FC<HeatmapGridProps> = ({
  entries,
  chunkSize = 5,
  min,
  max,
  attributeName,
}) => {
  const [showAll, setShowAll] = useState(false);
  const [search, setSearch] = useState('');

  // Filter entries inside popup by label
  const filteredEntries = useMemo(() => {
    if (!search.trim()) return entries;
    return entries.filter((e) =>
      e.label.toLowerCase().includes(search.toLowerCase()),
    );
  }, [entries, search]);

  const limitedEntries = showAll ? filteredEntries : entries.slice(0, 30);
  const chunked = chunkArray(limitedEntries, chunkSize);
  const xLabels = Array(chunkSize).fill('');
  const yLabels = Array(chunked.length).fill('');

  return (
    <div className="w-full flex flex-col justify-center items-center space-y-4">
      <div className="inline-block">
        <HeatMap
          xLabels={xLabels}
          yLabels={yLabels}
          data={chunked}
          square={false}
          cellStyle={(_: unknown, cell: unknown) => {
            const entry = cell as HeatmapEntry;
            if (
              !entry ||
              typeof entry !== 'object' ||
              entry.value === undefined
            )
              return {};
            return {
              background: getHeatmapColor(entry.value, min, max),
              color: '#000',
              fontSize: '15px',
              fontWeight: 'bold',
              textAlign: 'center',
              borderRadius: 4,
              width: '100%',
              minWidth: 80,
              maxWidth: 120,
              height: 'auto',
              minHeight: 50,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 0,
              flexDirection: 'column',
              overflow: 'hidden',
            };
          }}
          cellRender={(cell: unknown) => {
            const entry = cell as HeatmapEntry;
            if (
              !entry ||
              typeof entry !== 'object' ||
              entry.value === undefined
            )
              return null;
            return (
              <div
                title={`${entry.label} - ${entry.value}%`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  height: '100%',
                  textAlign: 'center',
                  padding: '0 4px',
                  wordWrap: 'break-word',
                }}
              >
                <span style={{ fontSize: '11px', lineHeight: '1.2' }}>
                  {entry.label}
                </span>
                <strong style={{ fontSize: '12px' }}>{entry.value}%</strong>
              </div>
            );
          }}
        />
      </div>

      {/* View More button */}
      {!showAll && entries.length > 30 && (
        <button
          onClick={() => setShowAll(true)}
          className="px-4 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-full shadow hover:bg-blue-700 transition-all"
        >
          View More
        </button>
      )}

      {/* Modal Popup for full heatmap */}
      {showAll && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-[55vw] max-w-6xl h-[70vh] overflow-hidden flex flex-col relative">
            {/* Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                  {attributeName ? `${attributeName} ` : 'Full Heatmap View'}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Unique Count: {filteredEntries.length}
                </p>
              </div>
              <button
                onClick={() => {
                  setSearch('');
                  setShowAll(false);
                }}
                className="text-gray-500 hover:text-gray-800 dark:hover:text-white text-xl"
              >
                ✕
              </button>
            </div>

            {/* Search input */}
            <div className="p-3 flex justify-center">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by label..."
                className="w-full max-w-sm bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-auto p-4">
              <div className="flex justify-center">
                <HeatMap
                  xLabels={Array(chunkSize).fill('')}
                  yLabels={Array(
                    chunkArray(filteredEntries, chunkSize).length,
                  ).fill('')}
                  data={chunkArray(filteredEntries, chunkSize)}
                  square={false}
                  cellStyle={(_: unknown, cell: unknown) => {
                    const entry = cell as HeatmapEntry;
                    if (
                      !entry ||
                      typeof entry !== 'object' ||
                      entry.value === undefined
                    )
                      return {};
                    return {
                      background: getHeatmapColor(entry.value, min, max),
                      color: '#000',
                      fontSize: '13px',
                      fontWeight: 'bold',
                      textAlign: 'center',
                      borderRadius: 4,
                      width: '100%',
                      minWidth: 70,
                      maxWidth: 100,
                      height: 'auto',
                      minHeight: 44,
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      padding: 0,
                      flexDirection: 'column',
                      overflow: 'hidden',
                    };
                  }}
                  cellRender={(cell: unknown) => {
                    const entry = cell as HeatmapEntry;
                    if (
                      !entry ||
                      typeof entry !== 'object' ||
                      entry.value === undefined
                    )
                      return null;
                    return (
                      <div
                        title={`${entry.label} - ${entry.value}%`}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '100%',
                          height: '100%',
                          textAlign: 'center',
                          padding: '0 4px',
                        }}
                      >
                        <span style={{ fontSize: '10px', lineHeight: '1.2' }}>
                          {entry.label}
                        </span>
                        <strong style={{ fontSize: '11px' }}>
                          {entry.value}%
                        </strong>
                      </div>
                    );
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HeatmapGrid;
