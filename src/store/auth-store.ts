import { create } from 'zustand';

interface User {
    id: number;
    email: string;
    full_name: string;
    role: string;
    role_id: number;
    is_verified?: boolean;
    permissions?: string[];
}

interface AuthState {
    user: User | null;
    token: string | null;
    isSmtpActive: boolean;
    setAuth: (user: User, token: string) => void;
    logout: () => void;
    initialize: () => void;
    checkSmtpStatus: () => Promise<void>;
    syncUser: () => Promise<void>;
    hasPermission: (code: string) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: null,
    isSmtpActive: true, // Default to true until checked
    setAuth: (user, token) => {
        localStorage.setItem('auth_token', token);
        localStorage.setItem('auth_user', JSON.stringify(user));
        set({ user, token });
    },
    logout: () => {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        set({ user: null, token: null });
    },
    initialize: () => {
        try {
            if (typeof window !== 'undefined') {
                const token = localStorage.getItem('auth_token');
                const userStr = localStorage.getItem('auth_user');
                if (token && userStr) {
                    const parsedUser = JSON.parse(userStr);
                    const current = get();
                    if (!current.token || current.token !== token) {
                        set({ user: parsedUser, token });
                    }
                }
            }
        } catch (e) { /* ignore */ }
    },
    checkSmtpStatus: async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/smtp-status`);
            if (res.ok) {
                const data = await res.json();
                set({ isSmtpActive: data.smtp_active });
            }
        } catch (e) {
            console.error("Error checking SMTP status", e);
            set({ isSmtpActive: false });
        }
    },
    syncUser: async () => {
        const { token } = get();
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/me`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const refreshedUser = await res.json();
                localStorage.setItem('auth_user', JSON.stringify(refreshedUser));
                set({ user: refreshedUser });
            } else if (res.status === 401) {
                // Token inválido o caducado -> Limpiar y forzar logout
                get().logout();
            }
        } catch (error) {
            console.error("Sync error:", error);
        }
    },
    hasPermission: (code: string) => {
        const { user } = get();
        if (!user) return false;
        // El webmaster siempre tiene todos los permisos por si acaso falla el sync, 
        // pero preferimos checar el array.
        if (user.role === 'webmaster') return true; 
        return user.permissions?.includes(code) || false;
    }
}));
