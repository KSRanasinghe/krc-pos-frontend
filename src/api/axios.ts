import axios from 'axios';

//falls back to the local backend when no env var is set, e.g. running `npm run dev` with no .env.local
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// if 2+ requests fail at the same time, we only want ONE refresh call to actually
// happen - this variable holds that one call so everyone else can just wait on it
// instead of each firing their own (that was causing the random logouts)
let refreshPromise: Promise<string> | null = null;

const refreshAccessToken = async () => {
    const refreshToken = localStorage.getItem('refreshToken');
    const response = await axios.post(`${API_BASE_URL}/api/auth/refresh`, null, {
        params: { refreshToken }
    });

    localStorage.setItem('accessToken', response.data.accessToken);
    localStorage.setItem('refreshToken', response.data.refreshToken);

    return response.data.accessToken;
};

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        const isLoginRequest = originalRequest?.url?.includes('/api/auth/login');

        if ((error.response?.status === 401) && !originalRequest._retry && !isLoginRequest) {
            originalRequest._retry = true;

            try {
                // only start a new refresh if one isn't already running -
                // otherwise just wait for that same one to finish
                if (!refreshPromise) {
                    refreshPromise = refreshAccessToken().finally(() => {
                        refreshPromise = null;
                    });
                }

                const newAccessToken = await refreshPromise;

                originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
                return api(originalRequest);
            } catch (refreshError) {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;