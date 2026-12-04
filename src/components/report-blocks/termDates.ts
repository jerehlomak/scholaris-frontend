/**
 * Term-end and next-term-begins for a report card.
 * Term end comes from the term's end date; next term begins is a per-student
 * override (comments.nextTermBegins, free text) else the next term's start date.
 * Returns null when unknown so blocks hide the field instead of inventing a date.
 */
function fmt(value: unknown): string | null {
    if (!value) return null;
    const d = new Date(value as string);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function resolveTermDates(data: any): { termEnd: string | null; nextTermBegins: string | null } {
    const override = typeof data?.comments?.nextTermBegins === 'string' ? data.comments.nextTermBegins.trim() : '';
    return {
        termEnd: fmt(data?.student?.termEndDate),
        nextTermBegins: override || fmt(data?.student?.nextTermStartDate),
    };
}
