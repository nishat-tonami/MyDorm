import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';
import axiosInstance, {
    refreshSession,
    setAccessToken,
    setSessionExpiredHandler,
} from '../api/axiosInstance';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [accessToken, setAccessTokenState] = useState(null);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const clearLocalSession = useCallback(() => {
        setAccessTokenState(null);
        setUser(null);
        setAccessToken(null);
    }, []);

    const login = useCallback((token, userData) => {
        setAccessTokenState(token);
        setUser(userData);
        setAccessToken(token);
    }, []);

    const logout = useCallback(async () => {
        try {
            await axiosInstance.post('/auth/logout');
        } catch {
   
        } finally {
            clearLocalSession();
        }
    }, [clearLocalSession]);

    const updateUser = useCallback((updates) => {
        setUser((previousUser) => ({
            ...previousUser,
            ...updates,
        }));
    }, []);

    useEffect(() => {
        setSessionExpiredHandler(clearLocalSession);

        return () => {
            setSessionExpiredHandler(null);
        };
    }, [clearLocalSession]);

 
    useEffect(() => {
        let cancelled = false;

        const restoreSession = async () => {
            try {
                const session = await refreshSession();

                if (!cancelled) {
                    login(session.accessToken, session.user);
                }
            } catch {
                // No valid refresh-token cookie means the user stays logged out.
            } finally {
                if (!cancelled) {
                    setIsLoading(false);
                }
            }
        };

        restoreSession();

        return () => {
            cancelled = true;
        };
    }, [login]);

    return (
        <AuthContext.Provider
            value={{
                accessToken,
                user,
                login,
                logout,
                isLoading,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// AuthProvider and its hook intentionally share this module.
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}
