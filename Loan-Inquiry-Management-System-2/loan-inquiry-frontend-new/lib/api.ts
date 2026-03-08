/**
 * API CONFIGURATION (Axios)
 * --------------------------
 * This file creates and configures the Axios HTTP client
 * that all API calls in the app use.
 *
 * CDD Note: This is a shared infrastructure piece (not a component).
 * It lives in /lib/ so any component can import it.
 *
 * Key features:
 *  1. Base URL: points all calls to our Spring Boot backend
 *  2. Auth Interceptor: automatically adds JWT token to every request
 *  3. Response Interceptor: handles 401 (expired token) globally
 */

import axios from 'axios'

// All API calls will use this as the root URL
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

const apiClient = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000, // 10 second timeout
})

/**
 * REQUEST INTERCEPTOR
 * -------------------
 * Runs before every request leaves the browser.
 * Reads the JWT token from localStorage and adds it to the Authorization header.
 *
 * Without this, we'd have to manually add "Authorization: Bearer ..." to every call.
 */
apiClient.interceptors.request.use(
    (config) => {
        // Read the JWT token from storage
        const token = typeof window !== 'undefined'
            ? localStorage.getItem('navkar_token') : null

        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => Promise.reject(error)
)

/**
 * RESPONSE INTERCEPTOR
 * --------------------
 * Runs after every response comes back.
 * If the server returns 401 (Unauthorized), the token has expired.
 * We clear the stored user data and redirect to login.
 */
apiClient.interceptors.response.use(
    (response) => response, // pass through successful responses
    (error) => {
        if (error.response?.status === 401) {
            // Token is invalid or expired - clear auth state
            if (typeof window !== 'undefined') {
                localStorage.removeItem('navkar_token')
                localStorage.removeItem('navkar_user')
                window.location.href = '/login'  // Redirect to login page
            }
        }
        return Promise.reject(error)
    }
)

export default apiClient
