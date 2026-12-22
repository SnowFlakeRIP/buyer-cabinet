function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function formatMoneyFromKopecks(kopecks) {
    if (kopecks === null || kopecks === undefined) {
        return null;
    }

    return (Number(kopecks) / 100).toLocaleString('ru-RU', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });
}

module.exports = {
    isObject,
    formatMoneyFromKopecks,
};
