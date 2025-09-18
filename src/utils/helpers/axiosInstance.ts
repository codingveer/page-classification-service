import axios from 'axios';

const axiosInstance = axios.create({
    timeout: 5000, // 5 second timeout for all requests
    headers: {
        common: {
            'Content-Type': 'application/json'
        }
    }
});

axiosInstance.interceptors.request.use(config => {
    const apiKeyParam = `key=${process.env.CONSTRUCTOR_API_KEY}`;
    config.baseURL = process.env.CONSTRUCTOR_BASE_URL;
    config.url += config?.url?.includes('?') ? `&${apiKeyParam}` : `?${apiKeyParam}`;
    return config;
}, error => {
    return Promise.reject(error);
});

export default axiosInstance;