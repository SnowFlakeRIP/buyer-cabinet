const APP_BASE = import.meta.env.BASE_URL.replace(/\/$/, '');

function apiUrl(path) {
    return `${ APP_BASE }${ path }`;
}

async function parseResponse(response) {
    const data = await response.json();

    if (!response.ok || data.statusCode !== 200) {
        const message = typeof data.message === 'string'
                        ? data.message
                        : 'Не удалось выполнить запрос';
        throw new Error(message);
    }

    return data.message;
}

export async function fetchDemoOrders() {
    const response = await fetch(apiUrl('/api/demo/orders'));
    return parseResponse(response);
}

export async function fetchOrder(number) {
    const response = await fetch(apiUrl(`/api/orders/${ number }`));
    return parseResponse(response);
}

export function invoiceUrl(number) {
    return apiUrl(`/api/orders/${ number }/invoice`);
}

export async function sendFeedback(number, payload) {
    const response = await fetch(apiUrl(`/api/orders/${ number }/feedback`), {
        method:  'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body:    JSON.stringify(payload),
    });

    return parseResponse(response);
}
