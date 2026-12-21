const test = require('node:test');
const assert = require('node:assert/strict');
const { toCsv } = require('../utils/csvExport');
const { signToken } = require('../utils/token');

test('Unit: toCsv escapes quotes and generates RFC-4180 CSV', () => {
  const rows = [
    { name: 'Verdant "Grid"', visits: 42 },
    { name: 'Kinetix, Labs', visits: 19 },
  ];
  const columns = [
    { key: 'name', label: 'Company' },
    { key: 'visits', label: 'Visits' },
  ];
  const csv = toCsv(rows, columns);
  const lines = csv.split('\n');
  assert.equal(lines[0], '"Company","Visits"');
  assert.equal(lines[1], '"Verdant ""Grid""","42"');
  assert.equal(lines[2], '"Kinetix, Labs","19"');
});

test('Unit: signToken embeds user id and role claims', () => {
  const jwt = require('jsonwebtoken');
  const config = require('../config/env');
  const token = signToken({ _id: '65f000000000000000000001', role: 'admin', email: 'admin@eventsphere.com' });
  const decoded = jwt.verify(token, config.jwtSecret);
  assert.equal(decoded.role, 'admin');
  assert.equal(decoded.email, 'admin@eventsphere.com');
});
