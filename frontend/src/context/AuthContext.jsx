import { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import axiosInstance, { setAccessToken } from '../api/axiosInstance';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [accessToken, setAccessTokenState] = useState(null);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true); // true while checking session on load

    const login = (token, userData) => {
        setAccessTokenState(token);
        setUser(userData);
        setAccessToken(token);
    };

    const logout = async () => {
        try {
            await axiosInstance.post('/auth/logout');
        } catch (err) {
            // even if the backend call fails (e.g. network issue),
            // we still clear local state below so the UI doesn't get stuck
        } finally {
            setAccessTokenState(null);
            setUser(null);
            setAccessToken(null);
        }
    };
    
    const updateUser = (updates) => {
        setUser((prev) => ({ ...prev, ...updates }));
    };

    // On app load, silently try to refresh — if the user has a valid
    // refresh token cookie, this logs them back in without showing the modal.
    useEffect(() => {
        const tryRefresh = async () => {
            try {
                const res = await axios.post(
                    'http://localhost:5000/api/auth/refresh',
                    {},
                    { withCredentials: true }
                );
                login(res.data.accessToken, res.data.user);
            } catch (err) {
                // no valid session — that's fine, just stay logged out
            } finally {
                setIsLoading(false);
            }
        };

        tryRefresh();
    }, []);

    return (
        <AuthContext.Provider value={{ accessToken, user, login, logout, isLoading, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}