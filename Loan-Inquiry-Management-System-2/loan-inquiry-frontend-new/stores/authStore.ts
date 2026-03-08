/**
 * AUTH STORE (Zustand)
 * --------------------
 * Global state management for user authentication.
 *
 * CDD Note: State management is NOT a component, it's a shared service.
 * It lives in /stores/ and any component can use it via the hook.
 *
 * Zustand was chosen over Redux because:
 *  - Simpler API (less boilerplate)
 *  - Beginner-friendly
 *  - No wrapping Provider needed
 *
 * Usage in any component:
 *   const { user, login, logout } = useAuthStore()
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import apiClient from '@/lib/api'

// TypeScript interface for the logged-in user
interface User {
    userId: number
    fullName: string
    username: string
    email: string
    roles: string[]  // e.g. ["ROLE_CUSTOMER"] or ["ROLE_ADMIN"]
}

// Shape of the auth store
interface AuthState {
    user: User | null
    token: string | null
    isLoading: boolean
    error: string | null

    // Actions
    login: (usernameOrEmail: string, password: string) => Promise<void>
    register: (data: RegisterData) => Promise<string>
    logout: () => void
    clearError: () => void
    isAdmin: () => boolean
    isAuthenticated: () => boolean
}

interface RegisterData {
    fullName: string
    username: string
    email: string
    phone: string
    password: string
}

/**
 * useAuthStore()
 * The main auth hook used throughout the application.
 * 'persist' middleware saves auth state to localStorage automatically.
 */
export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            token: null,
            isLoading: false,
            error: null,

            /**
             * Logs in the user, stores the JWT token, and updates state.
             */
            login: async (usernameOrEmail, password) => {
                set({ isLoading: true, error: null })
                try {
                    const response = await apiClient.post('/api/auth/login', {
                        usernameOrEmail,
                        password,
                    })

                    const { accessToken, ...userData } = response.data

                    // Save token to localStorage for the Axios interceptor to use
                    localStorage.setItem('navkar_token', accessToken)

                    set({
                        token: accessToken,
                        user: userData,
                        isLoading: false,
                    })
                } catch (error: any) {
                    const message = error.response?.data?.message || 'Login failed. Please check your credentials.'
                    set({ error: message, isLoading: false })
                    throw new Error(message)
                }
            },

            /**
             * Registers a new customer account.
             */
            register: async (data) => {
                set({ isLoading: true, error: null })
                try {
                    const response = await apiClient.post('/api/auth/register', data)
                    set({ isLoading: false })
                    return response.data  // Returns success message string
                } catch (error: any) {
                    const message = error.response?.data?.message || 'Registration failed. Please try again.'
                    set({ error: message, isLoading: false })
                    throw new Error(message)
                }
            },

            /**
             * Clears all auth state and redirects to login.
             */
            logout: () => {
                localStorage.removeItem('navkar_token')
                set({ user: null, token: null })
                window.location.href = '/login'
            },

            clearError: () => set({ error: null }),

            /** Returns true if the user has the ROLE_ADMIN role */
            isAdmin: () => {
                const user = get().user
                return user?.roles?.includes('ROLE_ADMIN') ?? false
            },

            /** Returns true if the user is logged in */
            isAuthenticated: () => {
                return get().user !== null && get().token !== null
            },
        }),
        {
            // Store key in localStorage
            name: 'navkar_auth',
            // Only persist user and token (not loading/error state)
            partialize: (state) => ({ user: state.user, token: state.token }),
        }
    )
)
