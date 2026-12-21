/**
 * Converts an array of flat objects into RFC-4180 compliant CSV text.
 */
const toCsv = (rows, columns) => {
  if (!rows || rows.length === 0) {
    return columns.map((c) => `"${c.label}"`).join(',') + '\n';
  }
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const header = columns.map((c) => escapeCell(c.label)).join(',');
  const lines = rows.map((row) =>
    columns.map((c) => escapeCell(row[c.key])).join(',')
  );
  return [header, ...lines].join('\n');
};

module.exports = { toCsv };
