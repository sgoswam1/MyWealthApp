const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_MAP = {
  jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
  jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
  january: 0, february: 1, march: 2, april: 3, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
};

/**
 * Parses labels like "Jul-26", "Sep-25 (Open)", "Jul 2026", or "2026-07" into a Date.
 * Returns null if unparseable.
 */
export function parseMonthLabel(label) {
  if (!label) return null;
  const raw = String(label).trim();
  const clean = raw.replace(/\s*\(.*\)\s*$/, "").trim();

  // "MMM-YY" or "MMM-YYYY" or "MMM YY" or "Month YYYY"
  const m1 = clean.match(/^([A-Za-z]+)[-\s/]+(\d{2,4})$/);
  if (m1) {
    const month = MONTH_MAP[m1[1].toLowerCase()];
    if (month !== undefined) {
      let year = parseInt(m1[2], 10);
      if (year < 100) year += 2000;
      return new Date(year, month, 1);
    }
  }

  // "YYYY-MM"
  const m2 = clean.match(/^(\d{4})-(\d{1,2})$/);
  if (m2) {
    const year = parseInt(m2[1], 10);
    const month = parseInt(m2[2], 10) - 1;
    if (month >= 0 && month <= 11) {
      return new Date(year, month, 1);
    }
  }

  return null;
}

/** Formats a Date as "MMM-YY" (e.g. "Aug-26"). */
export function formatMonthLabel(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  const m = MONTH_NAMES[date.getMonth()];
  const y = String(date.getFullYear()).slice(-2);
  return `${m}-${y}`;
}

/** Converts a label like "Aug-26" into "2026-08" for <input type="month">. */
export function labelToMonthInput(label) {
  const d = parseMonthLabel(label);
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

/** Converts "2026-08" from <input type="month"> into "Aug-26". */
export function monthInputToLabel(value) {
  if (!value) return "";
  const d = parseMonthLabel(value);
  return d ? formatMonthLabel(d) : value;
}

function monthSortKey(row) {
  const label = row?.month ?? "";
  const d = parseMonthLabel(label);
  if (!d) return null;
  const isOpen = /\(\s*open/i.test(String(label));
  // Opening balance sits just before the regular entry for the same calendar month
  return d.getTime() + (isOpen ? -1 : 0);
}

/** Sorts rows chronologically ascending (oldest -> newest). Used for charts, XIRR, and comparisons. */
export function sortMonthsAsc(rows) {
  if (!Array.isArray(rows)) return [];
  return [...rows].sort((a, b) => {
    const ka = monthSortKey(a);
    const kb = monthSortKey(b);
    if (ka === null && kb === null) return (a?.id ?? 0) - (b?.id ?? 0);
    if (ka === null) return 1;
    if (kb === null) return -1;
    if (ka !== kb) return ka - kb;
    return (a?.id ?? 0) - (b?.id ?? 0);
  });
}

/** Sorts rows chronologically descending (newest -> oldest). Unparseable drafts float to the top. */
export function sortMonthsDesc(rows) {
  if (!Array.isArray(rows)) return [];
  return [...rows].sort((a, b) => {
    const ka = monthSortKey(a);
    const kb = monthSortKey(b);
    if (ka === null && kb === null) return (b?.id ?? 0) - (a?.id ?? 0);
    if (ka === null) return -1;
    if (kb === null) return 1;
    if (ka !== kb) return kb - ka;
    return (b?.id ?? 0) - (a?.id ?? 0);
  });
}

/** Returns the chronologically latest row from a list, regardless of storage order. */
export function getLatestMonth(rows) {
  const asc = sortMonthsAsc(rows).filter((r) => monthSortKey(r) !== null);
  if (asc.length > 0) return asc[asc.length - 1];
  return rows && rows.length > 0 ? rows[rows.length - 1] : null;
}

/** Suggests the next chronological "MMM-YY" label after the latest tracked month. */
export function suggestNextMonth(rows) {
  const parsedDates = (rows || [])
    .map((r) => parseMonthLabel(r.month))
    .filter(Boolean)
    .sort((a, b) => b.getTime() - a.getTime());

  if (parsedDates.length === 0) {
    return formatMonthLabel(new Date());
  }

  const latest = parsedDates[0];
  const next = new Date(latest.getFullYear(), latest.getMonth() + 1, 1);
  return formatMonthLabel(next);
}

/** Checks if a month label already exists in rows (case-insensitive, trimmed). */
export function hasMonthLabel(rows, label, excludeId = null) {
  const target = String(label || "").trim().toLowerCase();
  if (!target) return false;
  return (rows || []).some(
    (r) => r.id !== excludeId && String(r.month || "").trim().toLowerCase() === target
  );
}
