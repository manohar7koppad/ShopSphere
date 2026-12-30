import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL
});

export const authApi = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL
});

export default api;