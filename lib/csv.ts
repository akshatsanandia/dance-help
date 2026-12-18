/** Turns rows into CSV text. Cells that start with = + - @ are prefixed so a spreadsheet won't run them as formulas. */
export function toCsv(header: string[], rows: (string | number | null)[][]): string {
  const cell = (v: string | number | null) => {
    let s = v === null ? "" : String(v);
    // A plain phone number such as +919876543210 is safe and must stay as it is.
    const isPhone = /^\+\d+$/.test(s);
    if (typeof v === "string" && !isPhone && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}
