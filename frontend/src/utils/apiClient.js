import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:5000", // backend base URL
});

// Attach JWT automatically if it exists
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default apiClient;
