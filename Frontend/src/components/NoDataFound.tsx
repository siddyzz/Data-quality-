import React from 'react';
import { Calendar, AlertCircle } from 'lucide-react';

interface NoDataFoundProps {
  dateRange?: {
    startDate: string;
    endDate: string;
  };
  onClearDateRange?: () => void;
}

const NoDataFound: React.FC<NoDataFoundProps> = ({ 
  dateRange, 
  onClearDateRange 
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
        <AlertCircle className="w-8 h-8 text-gray-400" />
      </div>
      
      <h3 className="text-lg font-semibold text-gray-700 mb-2">
        No Data Found
      </h3>
      
      {dateRange && (
        <div className="text-center mb-4">
          <p className="text-sm text-gray-500 mb-2">
            No data available for the selected date range:
          </p>
          <div className="flex items-center justify-center gap-2 text-sm font-medium text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>
              {formatDate(dateRange.startDate)} - {formatDate(dateRange.endDate)}
            </span>
          </div>
        </div>
      )}
      
      <p className="text-sm text-gray-500 text-center mb-6 max-w-md">
        Try selecting a different date range or clear the date filter to view the latest data.
      </p>
      
      {onClearDateRange && (
        <button
          onClick={onClearDateRange}
          className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
        >
          Clear Date Filter
        </button>
      )}
    </div>
  );
};

export default NoDataFound;
