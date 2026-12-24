import axios from 'axios';

export const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:6300',
    // Sends the login cookie.
    withCredentials: true
});

export const LOGIN_PATH = '/admin/login/';

// The session is missing or has ended: go to the login page.
api.interceptors.response.use(undefined, (error) => {
    const isUnauthorized = axios.isAxiosError(error) && error.response?.status === 401;
    if (isUnauthorized && window.location.pathname !== LOGIN_PATH) {
        window.location.replace(LOGIN_PATH);
        // Never settles, so no error message flashes while the page changes.
        return new Promise(() => {});
    }
    return Promise.reject(error);
});

/** The message the API sent back, or what went wrong when it sent none. */
export function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError<{ message?: string | string[] }>(error)) {
        const message = error.response?.data?.message;
        if (message) return Array.isArray(message) ? message.join(', ') : message;
        if (!error.response) return 'Cannot reach the server. Check that the API is running, then reload the page.';
    }

    return 'Something went wrong. Please try again.';
}
