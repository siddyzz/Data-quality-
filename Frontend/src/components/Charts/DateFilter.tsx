import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Filter, X } from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import ENDPOINTS from '../../helpers/endpoints';

interface DateFilterProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
  onClear: () => void;
  disabled?: boolean;
}

const DateFilter: React.FC<DateFilterProps> = ({
  selectedDate,
  onDateChange,
  onClear,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [allowedDates, setAllowedDates] = useState<Date[]>([]);
  const [loading, setLoading] = useState(false);

  // Normalize date by zeroing time parts for consistent comparison
  const normalizeDate = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());

  // Fetch allowed dates from backend API on mount
  useEffect(() => {
    const fetchAllowedDates = async () => {
      try {
        setLoading(true);

        const res = await axios.get(ENDPOINTS.dateFilter);
        const dateArray = res.data?.data || res.data || [];
        const formattedDates = dateArray.map((d: string) =>
          normalizeDate(new Date(d)),
        );
        setAllowedDates(formattedDates);
      } catch (err) {
        console.error(' Failed to fetch allowed dates:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllowedDates();
  }, []);

  const selected = selectedDate ? new Date(selectedDate) : null;

  // Check if a date is in allowedDates by comparing time values
  const isAllowedDate = (date: Date) =>
    allowedDates.some((d) => d.getTime() === normalizeDate(date).getTime());

  // Change handler only accepts allowed dates
  const handleDateChange = (date: Date | null) => {
    if (date && isAllowedDate(date)) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      onDateChange(`${y}-${m}-${day}`);

    }
    setIsOpen(false);
  };

  const handleClear = () => {
    onClear();
    setIsOpen(false);
  };

  return (
    <div className="relative flex items-center gap-3">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled || loading}
        className="w-10 h-10 flex items-center justify-center rounded-full border
                   border-gray-300 bg-white hover:bg-blue-50 hover:border-blue-400 transition"
      >
        <Filter className="w-5 h-5 text-blue-600" />
      </button>

      {selectedDate && (
        <div className="flex items-center gap-2 px-2 py-1 bg-white rounded-lg border border-gray-300">
          <span className="text-sm font-medium text-gray-700">
            {new Date(selectedDate).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>

          <button
            onClick={handleClear}
            className="text-gray-500 hover:text-red-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {isOpen && !disabled && !loading && (
        <div
          className="absolute top-12 left-0 mt-2 p-4 bg-white border
                      border-gray-200 rounded-xl shadow-lg z-50 w-[280px]"
        >
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" /> Select Date
            </h3>
            <button onClick={() => setIsOpen(false)}>
              <X className="w-4 h-4 text-gray-500 hover:text-gray-700" />
            </button>
          </div>

          <DatePicker
            selected={selected}
            onChange={handleDateChange}
            inline
            filterDate={isAllowedDate}
            dayClassName={(date) =>
              isAllowedDate(date)
                ? 'text-blue-700 font-semibold hover:bg-blue-100'
                : 'text-gray-400 line-through cursor-not-allowed'
            }
          />
        </div>
      )}
    </div>
  );
};

export default DateFilter;
