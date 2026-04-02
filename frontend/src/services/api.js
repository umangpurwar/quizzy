import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let navigateFn;

export const setNavigate = (navigate) => {
  navigateFn = navigate;
};

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');

    if (token && token !== 'null' && token !== 'undefined') {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      console.warn('[api] 401 detected, preserving token until explicit logout');
      // Do not aggressively delete token. Let auth flow decide on refresh/logout.
      if (navigateFn) {
        navigateFn('/login', { replace: true });
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const registerUser = (data) => api.post('/auth/register', data);
export const loginUser = (data) => api.post('/auth/login', data);

// Quizzes
export const getQuizzes = () => api.get('/quizzes');
export const getQuizById = (id) => api.get(`/quizzes/${id}`);
export const createQuiz = (data) => api.post('/quizzes', data);

// Attempts
export const submitAttempt = (data) => api.post('/attempts', data);

// Leaderboard
export const getLeaderboard = () => api.get('/leaderboard');

export default api;
