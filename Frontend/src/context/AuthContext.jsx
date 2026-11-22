import { createContext, useContext, useEffect, useState } from 'react';
import * as authApi from '../api/authApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const controller = new AbortController();

        async function loadUser() {
            try {
                const data = await authApi.getMe(controller.signal);
                setUser(data);
            } catch (err) {
                if (err.name !== 'AbortError') {
                    setUser(null);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadUser();
        return () => controller.abort();
    }, []);

    async function login(email, password) {
        await authApi.login(email, password);
        const me = await authApi.getMe();
        setUser(me);
        return me;
    }

    async function register(email, password) {
        return authApi.register(email, password);
    }

    async function logout() {
        await authApi.logout();
        setUser(null);
    }

    const canEdit = Boolean(
        user?.roles?.includes('Editor') || user?.roles?.includes('Admin')
    );

    return (
        <AuthContext.Provider value={{ user, loading, canEdit, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth moet binnen een AuthProvider gebruikt worden.');
    }
    return context;
}