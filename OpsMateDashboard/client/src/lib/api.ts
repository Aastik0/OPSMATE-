import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any auth headers here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Handle unauthorized
      console.error('Unauthorized request');
    } else if (error.response?.status >= 500) {
      // Handle server errors
      console.error('Server error:', error.response.data);
    }
    
    return Promise.reject(error);
  }
);

export default api;

// Helper functions for common operations
export const uploadFile = async (endpoint: string, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return api.post(endpoint, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};

export const generateEmail = async (prompt: string) => {
  return api.post('/generate-email', { prompt });
};

export const processMeeting = async (file: File) => {
  return uploadFile('/process-meeting', file);
};

export const visualizeData = async (file: File) => {
  return uploadFile('/visualize-data', file);
};

export const sendVoiceMessage = async (message: string) => {
  return api.post('/voice-chat', { message, isVoiceQuery: true });
};
