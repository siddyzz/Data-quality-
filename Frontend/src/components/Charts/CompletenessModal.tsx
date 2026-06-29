import React, { useRef } from "react";

interface CompletenessModalProps {
  isOpen: boolean;
  onClose: () => void;
  clickedAttribute: string;
  clickedMonth: string;
  missingDates: string[];
  missingCount: number;
}

const CompletenessModal: React.FC<CompletenessModalProps> = ({
  isOpen,
  onClose,
  clickedMonth,
  missingDates,
  missingCount,
}) => {
  const modalRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Close modal if user clicks outside the modal content
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
      onClick={handleOverlayClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-lg p-6 shadow-xl w-full max-w-lg max-h-[80vh] overflow-y-auto relative"
      >
        {/* Header with close (×) icon */}
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-lg font-semibold">
            Missing Days Summary - ({clickedMonth})
          </h3>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-red-600 text-2xl font-bold leading-none"
          >
            &times;
          </button>
        </div>

        <p className="text-sm text-gray-600 mb-2">
          Total Missing Days:{" "}
          <span className="font-semibold">{missingCount}</span>
        </p>
        {missingDates.length === 0 ? (
          <p className="text-gray-600">
            No missing days recorded for this selection.
          </p>
        ) : (
          <table className="w-full border mt-2 text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="text-left px-4 py-2">Days</th>
                <th className="text-left px-4 py-2">Missing Date</th>
              </tr>
            </thead>
            <tbody>
              {missingDates.map((date, idx) => (
                <tr key={idx} className="border-t">
                  <td className="px-4 py-2">{idx + 1}</td>
                  <td className="px-4 py-2">{date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default CompletenessModal;
