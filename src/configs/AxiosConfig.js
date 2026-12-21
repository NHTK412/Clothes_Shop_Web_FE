import axios from "axios";
import Cookies from "js-cookie";

const instance = axios.create({
    baseURL: import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8000/api",
});

const whiteList = ["/auth/login", "/auth/register", "/auth/refresh-token"];

const getStoredToken = () => {
    if (typeof window === "undefined") return null;

    const cookieToken = Cookies.get("access_token") || Cookies.get("token");
    if (cookieToken) return cookieToken;

    return window.localStorage.getItem("access_token") || window.localStorage.getItem("token") || null;
};

instance.interceptors.request.use(
    (config) => {
        if (whiteList.some((url) => config.url?.includes(url))) {
            return config;
        }

        const token = getStoredToken();

        if (token) {
            config.headers = {
                ...(config.headers || {}),
                Authorization: `Bearer ${token}`,
            };
        }

        return config;
    },
    (error) => Promise.reject(error)
);

instance.interceptors.response.use(
    (response) => response.data,
    (error) => Promise.reject(error)
);

export default instance;
