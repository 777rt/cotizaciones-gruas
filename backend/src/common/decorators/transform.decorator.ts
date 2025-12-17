import { Transform } from 'class-transformer';

/**
 * Decorator to transform empty strings and null values to undefined
 * This is useful for optional numeric fields that come from forms
 */
export function TransformEmptyToUndefined() {
    return Transform(({ value }) => {
        if (value === '' || value === null || value === 'null') {
            return undefined;
        }
        return value;
    });
}

/**
 * Decorator to transform and validate optional numbers
 * Handles empty strings, null, and converts valid strings to numbers
 */
export function OptionalNumber() {
    return Transform(({ value }) => {
        if (value === '' || value === null || value === 'null' || value === undefined) {
            return undefined;
        }
        const num = Number(value);
        return isNaN(num) ? value : num;
    });
}
