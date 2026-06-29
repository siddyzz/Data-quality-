const API_BASE_URL = import.meta.env.VITE_BASE_URL;

const ENDPOINTS = {
  dateFilter : `${API_BASE_URL}/filteredDateColumns`,
   qualitySummary: `${API_BASE_URL}/qualitySummary`,
  connection: `${API_BASE_URL}/connection`,
  tableData: `${API_BASE_URL}/table`,
  tableDetails: (filename: string) =>
    `${API_BASE_URL}/getTables?filename=${filename}`,
  tableColumns: (tableName: string) =>
    `${API_BASE_URL}/columns?tableName=${tableName}`,
  sourceTables: `${API_BASE_URL}/sourceTables`,
  sourceColumns: (tableName: string) =>
    `${API_BASE_URL}/sourceColumns?tableName=${tableName}`,

  // Now only accepts one date param: selectedDate
  uniquenessData: (
    connectionId: string,
    tableName: string,
    selectedDate?: string,
  ) => {
    let url = `${API_BASE_URL}/uniquenessCounts?connectionId=${connectionId}&objectname=${tableName}`;
    if (selectedDate) {
      url += `&selectedDate=${selectedDate}`;
    }
    return url;
  },

   

  completenessChart: (selectedDate?: string) => {
    let url = `${API_BASE_URL}/completenessChart`;
    if (selectedDate) {
      url += `?selectedDate=${selectedDate}`;
    }
    return url;
  },

  completenessChartFilter: (attribute: string, selectedDate?: string) => {
    let url = `${API_BASE_URL}/completenessChartFilter?attribute=${attribute}`;
    if (selectedDate) {
      url += `&selectedDate=${selectedDate}`;
    }
    return url;
  },

  completenessDateColumns: `${API_BASE_URL}/completenessDateColumns`,
  dataQualityId: `${API_BASE_URL}/dataqualityid`,
  dataQuality: (id: string) => `${API_BASE_URL}/dataquality?id=${id}`,
  dataConfig: (id?: any) =>
    id ? `${API_BASE_URL}/dataconfig/${id}` : `${API_BASE_URL}/dataconfig`,

  dataValidation: (id?: any) =>
    id
      ? `${API_BASE_URL}/datavalidation/${id}`
      : `${API_BASE_URL}/dataValidationConfig`,

  datavalidationbyid: (
    connectionId: string,
    tableName: string,
    selectedDate?: string,
  ) => {
    let url = `${API_BASE_URL}/validations?connectionId=${connectionId}&objectname=${tableName}`;
    if (selectedDate) {
      url += `&selectedDate=${selectedDate}`;
    }
    return url;
  },

  datavalidationtypes: `${API_BASE_URL}/getValidationTypes`,
  overallPercentage: (tableName: string) =>
    `${API_BASE_URL}/overallpercentage?tableName=${tableName}`,
  summaryPercentage: (
    connectionId: string | number,
    objectName: string,
    selectedDate?: string,
  ) => {
    const encodedName = objectName.replace(/_/g, '%5F');
    let url = `${API_BASE_URL}/summaryPercentage?connectionId=${connectionId}&objectname=${encodedName}`;
    if (selectedDate) {
      url += `&selectedDate=${selectedDate}`;
    }
    return url;
  },
  uniquenessResults: (tableName: string, selectedDate?: string) => {
    let url = `${API_BASE_URL}/uniquenessResults?tableName=${tableName}`;
    if (selectedDate) {
      url += `&selectedDate=${selectedDate}`;
    }
    return url;
  },
};

export default ENDPOINTS;
