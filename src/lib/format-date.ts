const formatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatPostDate(iso: string): string {
  return formatter.format(new Date(iso));
}
