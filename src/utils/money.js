export function formatMoney(kopecks) {
    if (kopecks === null || kopecks === undefined) {
        return '—';
    }

    return `${ (Number(kopecks) / 100).toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }) } ₽`;
}

export function formatQty(quantity, unit) {
    return `${ Number(quantity).toLocaleString('ru-RU') } ${ unit }`;
}
