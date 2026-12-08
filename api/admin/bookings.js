// Clinic dashboard API. Every call must carry the admin password in x-admin-key.
// GET   /api/admin/bookings?date=YYYY-MM-DD|all&status=all|confirmed|done|cancelled
// PATCH /api/admin/bookings { code, status }

const { json, body, sb, isAdmin, toBooking } = require('../_lib');

const STATUSES = ['confirmed', 'done', 'cancelled'];

module.exports = async (req, res) => {
  try {
    if (!isAdmin(req)) return json(res, 401, { error: 'unauthorized' });

    if (req.method === 'GET') {
      const url = new URL(req.url, 'http://local');
      const date = (url.searchParams.get('date') || 'all').slice(0, 10);
      const status = url.searchParams.get('status') || 'all';
      const filters = [];
      if (/^\d{4}-\d{2}-\d{2}$/.test(date)) filters.push(`date=eq.${date}`);
      if (STATUSES.includes(status)) filters.push(`status=eq.${status}`);
      const query = ['select=*', ...filters, 'order=date.asc,slot.asc'].join('&');
      const { ok, status: code, data } = await sb(`bookings?${query}`);
      if (!ok) return json(res, 502, { error: 'database_error', status: code });
      return json(res, 200, { bookings: (data || []).map(toBooking) });
    }

    if (req.method === 'PATCH') {
      const payload = body(req);
      const bookingCode = String(payload.code || '').trim().toUpperCase();
      const next = String(payload.status || '');
      if (!/^NR-\d{4}$/.test(bookingCode)) return json(res, 400, { error: 'invalid_code' });
      if (!STATUSES.includes(next)) return json(res, 400, { error: 'invalid_status' });
      const { ok, status, data } = await sb(`bookings?code=eq.${bookingCode}`, {
        method: 'PATCH',
        headers: { prefer: 'return=representation' },
        body: JSON.stringify({ status: next, updated_at: new Date().toISOString() })
      });
      if (!ok) return json(res, 502, { error: 'database_error', status });
      if (!data || !data.length) return json(res, 404, { error: 'not_found' });
      return json(res, 200, { booking: toBooking(data[0]) });
    }

    return json(res, 405, { error: 'method_not_allowed' });
  } catch (error) {
    console.error('admin bookings failed', error);
    return json(res, 500, { error: 'server_error' });
  }
};
