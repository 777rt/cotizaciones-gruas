export function isValidRut(rut: string): boolean {
    if (!rut) return false;

    // Limpiar formato
    const clean = rut.replace(/\./g, '').replace(/-/g, '').toLowerCase();

    // Validar formato regex
    if (!/^[0-9]+[0-9kK]{1}$/.test(clean)) return false;

    const body = clean.slice(0, -1);
    const dv = clean.slice(-1);

    let sum = 0;
    let multiplier = 2;

    for (let i = body.length - 1; i >= 0; i--) {
        sum += parseInt(body[i]) * multiplier;
        multiplier = multiplier === 7 ? 2 : multiplier + 1;
    }

    const expected = 11 - (sum % 11);
    const dvExpected = expected === 11 ? '0' : expected === 10 ? 'k' : expected.toString();

    return dv === dvExpected;
}

export function formatRut(rut: string): string {
    if (!rut) return '';
    const clean = rut.replace(/\./g, '').replace(/-/g, '');
    const body = clean.slice(0, -1);
    const dv = clean.slice(-1);
    return `${body}-${dv}`; // Guardamos sin puntos, solo guion para consistencia o como prefiera el usuario.
    // El usuario pidió "validación estricta", pero guardaremos limpio para facilitar búsquedas.
}
