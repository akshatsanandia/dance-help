/** Today's date on the user's own phone, as YYYY-MM-DD. */
export function localISODate(d = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Mon", "Tue"... for the user's own today. Matches the batch day names. */
export function todayShort(d = new Date()): string {
  return SHORT_DAYS[d.getDay()];
}
