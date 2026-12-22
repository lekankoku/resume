interface MonthRange {
  startMonth: string;
  endMonth: string;
}

export function formatPeriod({ startMonth, endMonth }: MonthRange): string {
  return `${formatMonth(startMonth)} – ${formatMonth(endMonth)}`;
}

export function formatDuration(monthRange: MonthRange): string {
  const monthCount = countMonths(monthRange);
  const years = Math.floor(monthCount / 12);
  const months = monthCount % 12;
  return [
    years > 0 && `${years} ${years === 1 ? 'yr' : 'yrs'}`,
    months > 0 && `${months} ${months === 1 ? 'mo' : 'mos'}`,
  ]
    .filter(Boolean)
    .join(' ');
}

function formatMonth(month: string): string {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function countMonths({ startMonth, endMonth }: MonthRange): number {
  return getMonthIndex(endMonth) - getMonthIndex(startMonth) + 1;
}

function getMonthIndex(month: string): number {
  return getYear(month) * 12 + Number(month.slice(5)) - 1;
}

function getYear(month: string): number {
  return Number(month.slice(0, 4));
}
