// UTC keeps date-only values from shifting a day in other time zones.
const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
});

export function formatDate(date: string | Date): string {
    return formatter.format(new Date(date));
}
