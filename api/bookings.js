// GET  /api/bookings            -> availability: slots already taken (public)
//      /api/bookings?codes=...  -> the bookings behind a list of booking codes
// POST /api/bookings            -> create a booking (server-side code + past-slot check)

const { SLOTS, DOCTORS, json, body, sb, slotMinutes, cairoNow, toBooking } = require('./_lib');

const CODE_RE = /^NR-\d{4}$/;

async function availability(req, res) {
  const url = new URL(req.url, 'http://local');
  const codes = url.searchParams.get('codes');

  if (codes) {
    const list = codes.split(',').map((c) => c.trim().toUpperCase()).filter((c) => CODE_RE.test(c)).slice(0, 20);
    if (!list.length) return json(res, 200, { bookings: [] });
    const { ok, status, data } = await sb(`bookings?code=in.(${list.join(',')})&select=*&order=date.asc`);
    if (!ok) return json(res, 502, { error: 'database_error', status });
    return json(res, 200, { bookings: (data || []).map(toBooking) });
  }

  const today = cairoNow().date;
  const from = (url.searchParams.get('from') || today).slice(0, 10);
  const to = (url.searchParams.get('to') || today).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    return json(res, 400, { error: 'invalid_range' });
  }
  const { ok, status, data } = await sb(
    `bookings?select=doctor_id,date,slot&status=neq.cancelled&date=gte.${from}&date=lte.${to}`
  );
  if (!ok) return json(res, 502, { error: 'database_error', status });
  return json(res, 200, {
    taken: (data || []).map((row) => ({ doctorId: Number(row.doctor_id), date: row.date, time: row.slot }))
  });
}

async function create(req, res) {
  const payload = body(req);
  const name = String(payload.name || '').trim();
  const phone = String(payload.phone || '').replace(/[\s-]/g, '');
  const doctorId = Number(payload.doctorId);
  const date = String(payload.date || '').slice(0, 10);
  const slot = String(payload.slot || '').trim();
  const notes = String(payload.notes || '').trim().slice(0, 300);

  if (name.length < 3 || name.length > 60) return json(res, 400, { error: 'invalid_name' });
  if (!/^01\d{9}$/.test(phone)) return json(res, 400, { error: 'invalid_phone' });
  if (!DOCTORS[doctorId]) return json(res, 400, { error: 'invalid_doctor' });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json(res, 400, { error: 'invalid_date' });
  if (!SLOTS.includes(slot)) return json(res, 400, { error: 'invalid_slot' });

  // The clinic's clock, not the visitor's: a slot that already passed is refused.
  const now = cairoNow();
  if (date < now.date) return json(res, 400, { error: 'past_slot' });
  if (date === now.date && slotMinutes(slot) <= now.minutes) return json(res, 400, { error: 'past_slot' });

  const doctor = DOCTORS[doctorId];
  for (let attempt = 0; attempt < 12; attempt++) {
    const code = `NR-${Math.floor(1000 + Math.random() * 9000)}`;
    const { ok, status, data } = await sb('bookings', {
      method: 'POST',
      headers: { prefer: 'return=representation' },
      body: JSON.stringify({
        code,
        name,
        phone,
        doctor_id: doctorId,
        doctor_name: doctor.name,
        specialty: doctor.specialty,
        date,
        slot,
        notes,
        fee: doctor.fee,
        status: 'confirmed'
      })
    });

    if (ok) return json(res, 201, { booking: toBooking(Array.isArray(data) ? data[0] : data) });

    const details = JSON.stringify(data || {});
    if (status === 409 && details.includes('(code)')) continue; // rare code collision: new code
    if (status === 409) return json(res, 409, { error: 'slot_taken' });
    return json(res, 502, { error: 'database_error', status });
  }
  return json(res, 500, { error: 'code_generation_failed' });
}

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') return await availability(req, res);
    if (req.method === 'POST') return await create(req, res);
    return json(res, 405, { error: 'method_not_allowed' });
  } catch (error) {
    console.error('bookings failed', error);
    return json(res, 500, { error: 'server_error' });
  }
};
