import { request } from './client';

export function register(email, password) {
    return request('/auth/register', {
        method: 'POST',
        body: { email, password },
    });
}

export function login(email, password) {
    return request('/auth/login', {
        method: 'POST',
        body: { email, password },
    });
}

export function logout() {
    return request('/auth/logout', {
        method: 'POST',
    });
}

export function getMe(signal) {
    return request('/auth/me', { signal });
}