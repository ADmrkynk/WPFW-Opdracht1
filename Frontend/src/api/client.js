export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

async function getCsrfToken(signal) {
    const response = await fetch('/api/security/csrf', {
        credentials: 'include',
        signal,
    });

    if (!response.ok) {
        throw new ApiError(response.status, 'Kon geen CSRF-token ophalen.');
    }

    const data = await response.json();
    return data.token;
}

export async function request(url, options = {}) {
    const { body, signal, headers = {}, ...rest } = options;
    const method = (rest.method ?? 'GET').toUpperCase();
    const needsCsrf = !['GET', 'HEAD', 'OPTIONS'].includes(method);
    const csrfHeaders = needsCsrf
        ? { 'X-CSRF-TOKEN': await getCsrfToken(signal) }
        : {};

    const response = await fetch(url, {
        credentials: 'include',
        signal,
        headers: {
            ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...csrfHeaders,
            ...headers,
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
        ...rest,
    });

    if (response.status === 204) {
        return null;
    }

    const contentType = response.headers.get('content-type') ?? '';
    const data = contentType.includes('application/json')
        ? await response.json()
        : null;

    if (!response.ok) {
        let message = `Er ging iets mis (HTTP ${response.status}).`;

        if (response.status === 401) {
            message = 'Je bent niet ingelogd (401). Log eerst in om deze actie uit te voeren.';
        } else if (response.status === 403) {
            message = 'Geen toegang (403). Alleen een Editor of Admin mag dit doen.';
        } else if (response.status === 404) {
            message = 'Het gevraagde item is niet gevonden (404).';
        } else if (Array.isArray(data) && data.length > 0) {
            message = data.map((err) => err.description ?? err.message).join(' ');
        } else if (data?.message) {
            message = data.message;
        }

        throw new ApiError(response.status, message);
    }

    return data;
}