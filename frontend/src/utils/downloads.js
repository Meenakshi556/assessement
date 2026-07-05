const escapeCsv = (value) => {
  if (value === null || value === undefined) return '';
  const text = String(value).replace(/"/g, '""');
  return /[",\n]/.test(text) ? `"${text}"` : text;
};

const downloadBlob = (content, filename, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

export const downloadRows = (rows, filename, format) => {
  const safeRows = rows.length ? rows : [{}];
  const headers = Object.keys(safeRows[0]);
  const csv = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) => headers.map((header) => escapeCsv(row[header])).join(','))
  ].join('\n');

  if (format === 'pdf') {
    const html = `<html><body><pre>${csv.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]))}</pre></body></html>`;
    downloadBlob(html, `${filename}.pdf`, 'application/pdf');
    return;
  }

  if (format === 'xlsx') {
    downloadBlob(csv, `${filename}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    return;
  }

  downloadBlob(csv, `${filename}.csv`, 'text/csv;charset=utf-8;');
};
