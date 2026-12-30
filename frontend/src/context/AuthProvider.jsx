import {useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import api, { authApi } from "../api/axios";

function AuthProvider({ children }) {
    const [session, setSession] = useState(null);

    useEffect(() => {
    const interceptor = authApi.interceptors.response.use(
        response => response,

        error => {
            const sentToken = error.config?.headers?.Authorization;
            const activeToken = authApi.defaults.headers.common.Authorization;

            if (
                error.response?.status === 401 &&
                sentToken &&
                sentToken === activeToken
            ) {
                delete authApi.defaults.headers.common.Authorization;
                setSession(null);
            }

            return Promise.reject(error);
        }
    );

    return () => {
        authApi.interceptors.response.eject(interceptor);
    };
}, []);

    async function login(email, password) {
        const response = await api.post("/auth/login", {
            email,
            password
        });

        authApi.defaults.headers.common.Authorization = `Bearer ${response.data.token}`;

        setSession(response.data);

        return response.data.user;
    }

    function logout() {
        delete authApi.defaults.headers.common.Authorization;
        setSession(null);
    }

    return (
        <AuthContext.Provider value={{
            user: session?.user ?? null,
            token: session?.token ?? null,
            isAuthenticated: Boolean(session),
            login,
            logout
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;