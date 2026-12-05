import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8080',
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
    const response = await axios.post('http://localhost:8080/api/auth/refresh', null, {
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