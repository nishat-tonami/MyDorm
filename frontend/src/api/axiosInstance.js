import axios from 'axios';

const API_BASE_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});

// Keep refresh calls separate from axiosInstance so a failed refresh request
// is never intercepted and retried by the same response interceptor.
const refreshClient = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
});

// Plain in-memory access token. It is intentionally not stored in localStorage.
let accessToken = null;

// Every request that fails at the same time must wait for the same refresh.
// This prevents refresh-token rotation from being triggered multiple times.
let refreshPromise = null;

// AuthContext registers this callback so interceptor-level refresh failures can
// clear React's user state as well as the in-memory access token.
let sessionExpiredHandler = null;

export function setAccessToken(token) {
    accessToken = token;
}

export function getAccessToken() {
    return accessToken;
}

export function setSessionExpiredHandler(handler) {
    sessionExpiredHandler =
        typeof handler === 'function' ? handler : null;
}

const clearClientSession = () => {
    setAccessToken(null);
    sessionExpiredHandler?.();
};

export function refreshSession() {
    if (!refreshPromise) {
        refreshPromise = refreshClient
            .post('/auth/refresh')
            .then((response) => {
                const { accessToken: newAccessToken } = response.data;

                if (!newAccessToken) {
                    throw new Error(
                        'Refresh response did not include an access token.'
                    );
                }

                setAccessToken(newAccessToken);
                return response.data;
            })
            .catch((error) => {
                clearClientSession();
                throw error;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
}

// Attach the current access token to protected API calls.
axiosInstance.interceptors.request.use((config) => {
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }

    return config;
});

// Refresh once when an access token expires. Concurrent 401 responses all wait
// for refreshSession(), which returns the same in-flight promise.
axiosInstance.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (!originalRequest) {
            return Promise.reject(error);
        }

        const requestUrl = String(originalRequest.url || '');
        const isAuthEndpoint =
            requestUrl.includes('/auth/login') ||
            requestUrl.includes('/auth/refresh');

        if (
            error.response?.status === 401 &&
            !originalRequest._retry &&
            !isAuthEndpoint
        ) {
            originalRequest._retry = true;

            try {
                const session = await refreshSession();

                originalRequest.headers = originalRequest.headers || {};
                originalRequest.headers.Authorization =
                    `Bearer ${session.accessToken}`;

                return axiosInstance(originalRequest);
            } catch (refreshError) {
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
