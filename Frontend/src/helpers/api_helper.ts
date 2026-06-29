// import axios from 'axios';

// const API_BASE_URL =
//   process.env.REACT_APP_AUTH_BASE_URL || 'http://localhost:3000/api';

// // Create Axios instance
// const axiosInstance = axios.create({
//   baseURL: API_BASE_URL,
//   timeout: 10000,
//   withCredentials: true,
//   headers: {
//     Accept: 'application/json',
//   },
// });

// // Optional: Add token from localStorage if present
// axiosInstance.interceptors.request.use(
//   (config) => {
//     const user = JSON.parse(localStorage.getItem('authUser') || '{}');
//     if (user?.token) {
//       config.headers.Authorization = `Bearer ${user.token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error),
// );

// // Helper functions for API calls
// const APIClient = {
//   getConnection: () =>
//     axiosInstance.get(
//       process.env.REACT_APP_CONNECTION_URL ||
//         'http://localhost:3000/api/connection',
//     ),
//   getTables: () =>
//     axiosInstance.get(
//       process.env.REACT_APP_TABLE_DATA_URL || 'http://localhost:3000/api/table',
//     ),
//   getTableDetails: () =>
//     axiosInstance.get(
//       process.env.REACT_APP_TABLE_URL || 'http://localhost:3000/api/table',
//     ),
//   getTableColumns: (tableName: string) =>
//     axiosInstance.get(
//       `${
//         process.env.REACT_APP_TABLE_NAME_URL ||
//         'http://localhost:3000/api/columns'
//       }?tableName=${tableName}`,
//     ),
//   getUniquenessData: (connectionId: string, tableName: string) =>
//     axiosInstance.get(
//       `${
//         process.env.REACT_APP_UNIQUENESS_URL ||
//         'http://localhost:3000/api/uniqueness'
//       }?connectionId=${connectionId}&objectname=${tableName}`,
//     ),
//   getCompletenessChart: (payload: any) =>
//     axiosInstance.post(
//       process.env.REACT_APP_COMPLETENESS_URL ||
//         'http://localhost:3000/api/completenessChart',
//       payload,
//     ),
// };

// export default APIClient;
