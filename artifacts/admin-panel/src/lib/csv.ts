type CsvCell = string | number | null | undefined;

export function createCsv(headers: readonly string[], rows: readonly (readonly CsvCell[])[]): string {
  const escape = (value: CsvCell): string => {
    let text = String(value ?? "");
    // Quoting alone does not prevent spreadsheet formula execution.
    if (/^[\s\u0000-\u001f]*[=+\-@]/u.test(text) || /^[\t\r\n]/u.test(text)) text = `'${text}`;
    return `"${text.replace(/"/g, '""')}"`;
  };
  return "\uFEFF" + [headers, ...rows].map(row => row.map(escape).join(",")).join("\r\n") + "\r\n";
}

export function downloadCsv(filename: string, headers: readonly string[], rows: readonly (readonly CsvCell[])[]): void {
  const url = URL.createObjectURL(new Blob([createCsv(headers, rows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    // Allow the browser to begin the download before releasing the URL.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
