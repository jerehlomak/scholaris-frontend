/**
 * Class.nextTermFee is a free-text field (admins type "150,000", "₦150000",
 * "N150,000 per term"...). Number("150,000") is NaN, so format defensively:
 * pure numbers become "₦150,000"; anything else is shown as typed.
 * Returns null when there is no fee to show.
 */
export function formatNextTermFee(raw: unknown): string | null {
    if (raw === null || raw === undefined) return null;
    const text = String(raw).trim();
    if (!text) return null;
    const digits = text.replace(/[₦,\s]/g, '').replace(/^N(?=\d)/i, '');
    if (/^\d+(\.\d+)?$/.test(digits)) {
        const n = Number(digits);
        if (n <= 0) return null;
        return `₦${n.toLocaleString('en-US')}`;
    }
    return text;
}
