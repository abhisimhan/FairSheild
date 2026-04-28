import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/_/backend' : 'http://localhost:8000'),
});

export const uploadDataset = (formData) => api.post('/upload', formData);
export const getDatasets = () => api.get('/datasets');
export const getDatasetColumns = (datasetId) => api.get(`/dataset/${datasetId}/columns`);
export const trainModel = (datasetId) => api.post(`/train?dataset_id=${datasetId}`);
export const getModels = () => api.get('/models');
export const analyzeBias = (datasetId, modelId, sensitiveColumn) => 
  api.post(`/bias?dataset_id=${datasetId}&model_id=${modelId}&sensitive_column=${sensitiveColumn}`);
export const mitigateBias = (datasetId, modelId, sensitiveColumn) => 
  api.post(`/mitigate?dataset_id=${datasetId}&model_id=${modelId}&sensitive_column=${sensitiveColumn}`);
export const predictFraud = (modelId, data) => api.post(`/predict?model_id=${modelId}`, data);

export default api;
