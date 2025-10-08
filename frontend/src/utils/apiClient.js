import axios from 'axios';

const apiClient = axios.create({ baseURL: 'http://localhost:5000' });

apiClient.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  console.log('Token for request:', token);
  if (token) {
     config.headers.Authorization =  `Bearer ${localStorage.getItem('token')}`;
  }
  return config;
});
export default apiClient;
