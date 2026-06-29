import React, { useState } from 'react';
import { Calendar, X } from 'lucide-react';

interface DateRangeFilterProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (date: string) => void;
  onEndDateChange: (date: string) => void;
  onClear: () => void;
  disabled?: boolean;
}

const DateRangeFilter: React.FC<DateRangeFilterProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  onClear,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleClear = () => {
    onClear();
    setIsOpen(false);
  };

  const hasDateRange = startDate && endDate;

  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">
        Date Range:
      </label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          disabled={disabled}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl border-2 transition-all duration-300 ${
            hasDateRange
              ? 'border-blue-500 bg-blue-50 text-blue-700'
              : 'border-gray-200 bg-gradient-to-br from-gray-50 to-white text-gray-500'
          } ${
            disabled
              ? 'opacity-50 cursor-not-allowed'
              : 'hover:border-blue-400 hover:shadow-md cursor-pointer'
          } focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
        >
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-medium">
            {hasDateRange
              ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
              : 'Select date range'}
          </span>
          {hasDateRange && (
            <X
              className="w-4 h-4 hover:text-red-500"
              onClick={(e) => {
                e.stopPropagation();
                handleClear();
              }}
            />
          )}
        </button>

        {isOpen && !disabled && (
          <div className="absolute top-full left-0 mt-2 p-2 bg-white border-2 border-gray-200 rounded-xl shadow-lg z-50 min-w-[280px]">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">
                  Select Date Range
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => onStartDateChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    max={endDate || undefined}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => onEndDateChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min={startDate || undefined}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                <button
                  onClick={handleClear}
                  className="px-3 py-1 text-sm text-gray-600 hover:text-red-600 transition-colors"
                >
                  Clear
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                >
                  Apply
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DateRangeFilter;
