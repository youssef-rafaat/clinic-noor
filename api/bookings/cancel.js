// POST /api/bookings/cancel { code } -> the patient cancels their own booking.
// The booking code is the only thing needed, and a cancelled slot frees up again.

const { json, body, sb, toBooking } = require('../_lib');

module.exports = async (req, res) => {
  try {
    if (req.method !== 'POST') return json(res, 405, { error: 'method_not_allowed' });
    const code = String(body(req).code || '').trim().toUpperCase();
    if (!/^NR-\d{4}$/.test(code)) return json(res, 400, { error: 'invalid_code' });

    const { ok, status, data } = await sb(`bookings?code=eq.${code}`, {
      method: 'PATCH',
      headers: { prefer: 'return=representation' },
      body: JSON.stringify({ status: 'cancelled', updated_at: new Date().toISOString() })
    });
    if (!ok) return json(res, 502, { error: 'database_error', status });
    if (!data || !data.length) return json(res, 404, { error: 'not_found' });
    return json(res, 200, { booking: toBooking(data[0]) });
  } catch (error) {
    console.error('cancel failed', error);
    return json(res, 500, { error: 'server_error' });
  }
};
