const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function parseIsoDate(iso) {
  if (typeof iso !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function toIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatIsoDate(iso) {
  const parsed = parseIsoDate(iso);
  if (!parsed) return "Date TBA";
  return `${SHORT_MONTHS[parsed.month - 1]} ${parsed.day}, ${parsed.year}`;
}

export function formatDateRange(startIso, endIso = startIso) {
  const start = parseIsoDate(startIso);
  if (!start) return "Date TBA";
  const end = parseIsoDate(endIso) || start;
  const startMon = SHORT_MONTHS[start.month - 1];
  const endMon = SHORT_MONTHS[end.month - 1];

  if (
    start.year === end.year &&
    start.month === end.month &&
    start.day === end.day
  ) {
    return `${startMon} ${start.day}, ${start.year}`;
  }
  if (start.year === end.year && start.month === end.month) {
    return `${startMon} ${start.day}–${end.day}, ${start.year}`;
  }
  if (start.year === end.year) {
    return `${startMon} ${start.day} – ${endMon} ${end.day}, ${start.year}`;
  }
  return `${startMon} ${start.day}, ${start.year} – ${endMon} ${end.day}, ${end.year}`;
}

export function getEventStatus(
  startIso,
  endIso = startIso,
  todayIso = toIsoDate(),
) {
  if (!parseIsoDate(startIso)) return "upcoming";
  const effectiveEnd = parseIsoDate(endIso) ? endIso : startIso;
  if (todayIso < startIso) return "upcoming";
  if (todayIso > effectiveEnd) return "completed";
  return "ongoing";
}

export function getMonthMeta(year, monthIndex) {
  const days = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const offset = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
  return {
    year,
    monthIndex,
    label: `${FULL_MONTHS[monthIndex]} ${year}`,
    short: SHORT_MONTHS[monthIndex].toUpperCase(),
    days,
    offset,
  };
}

export function eventMatchesMonth(ev, year, monthIndex) {
  const start = parseIsoDate(ev?.startDate);
  if (!start) return false;
  const end = parseIsoDate(ev?.endDate) || start;
  const monthStart = `${year}-${String(monthIndex + 1).padStart(2, "0")}-01`;
  const monthEnd = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(
    new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate(),
  ).padStart(2, "0")}`;
  const evStart = ev.startDate;
  const evEnd = ev.endDate || ev.startDate;
  return Boolean(start && end && !(evEnd < monthStart || evStart > monthEnd));
}
