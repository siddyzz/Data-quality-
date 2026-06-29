import { useState } from 'react';
import AddConfigModal from '../../components/Modals/AddConfigModal';

const AddConfigPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(true);

  const handleModalClose = () => {
    setIsModalOpen(false);
    // You can add navigation logic here, e.g., navigate back to previous page
    // window.history.back();
  };

  const handleConfigSuccess = (config: any) => {
    console.log('Configuration added successfully:', config);
    // You can add success handling logic here
    // e.g., show toast notification, refresh data, navigate to another page
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-boxdark p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-boxdark rounded-lg shadow-lg p-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">
              Configuration Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
              Manage your data quality configurations
            </p>
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              Add New Configuration
            </button>
          </div>
        </div>
      </div>

      <AddConfigModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSuccess={handleConfigSuccess}
        title="Add New Completeness Config"
        dataQualityId={1}
      />
    </div>
  );
};

export default AddConfigPage;
