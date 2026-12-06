import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL;

let accessToken = null;
let authFailureHandler = () => {};
let refreshPromise = null;

export const setAccessToken = (token) => {
  accessToken = token;
};

export const setAuthFailureHandler = (fn) => {
  authFailureHandler = fn;
};

const api = axios.create({ baseURL, withCredentials: true });

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

export const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${baseURL}/api/auth/refresh`, null, { withCredentials: true })
      .then((res) => {
        setAccessToken(res.data.access_token);
        return res.data.access_token;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
};

const NO_REFRESH = ['/api/auth/login', '/api/auth/register', '/api/auth/refresh', '/api/auth/logout'];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const skip = !original || original._retry || NO_REFRESH.some((p) => original.url?.includes(p));
    if (error.response?.status === 403 && error.response.data?.error === 'Account is not active' && !skip) {
      setAccessToken(null);
      authFailureHandler();
      return Promise.reject(error);
    }
    if (error.response?.status !== 401 || skip) {
      return Promise.reject(error);
    }
    original._retry = true;
    try {
      await refreshAccessToken();
      return api(original);
    } catch {
      setAccessToken(null);
      authFailureHandler();
      return Promise.reject(error);
    }
  }
);

export const getErrorMessage = (err, fallback = 'Something went wrong. Please try again.') => {
  if (!err?.response) return 'Cannot reach the server. Check that the API is running.';
  return err.response.data?.error || fallback;
};

export default api;
