// Shared helpers for the clinic-noor API (Vercel serverless functions).
// Talks to Supabase over its REST (PostgREST) endpoint with the service key,
// which stays on the server: the browser never sees it.

const SUPABASE_URL = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

const SLOTS = [
  '10:00 ص', '10:30 ص', '11:00 ص', '11:30 ص', '12:00 م', '12:30 م', '1:00 م', '2:00 م',
  '2:30 م', '3:00 م', '4:00 م', '4:30 م', '5:00 م', '5:30 م', '6:00 م', '6:30 م', '7:00 م'
];

const DOCTORS = {
  1: { name: 'د. سارة عبد الرحمن', specialty: 'أسنان', fee: 350 },
  2: { name: 'د. كريم الشاذلي', specialty: 'جلدية', fee: 300 },
  3: { name: 'د. منى فتحي', specialty: 'أطفال', fee: 250 },
  4: { name: 'د. أحمد سليم', specialty: 'باطنة', fee: 280 },
  5: { name: 'د. هبة منصور', specialty: 'عيون', fee: 320 },
  6: { name: 'د. ياسمين حاتم', specialty: 'نساء وتوليد', fee: 400 },
  7: { name: 'د. طارق عبده', specialty: 'عظام', fee: 350 },
  8: { name: 'د. ندى فؤاد', specialty: 'أسنان', fee: 250 }
};

function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
}

function body(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body;
}

async function sb(path, options = {}) {
  if (!SUPABASE_URL || !SERVICE_KEY) {
    throw new Error('supabase_not_configured');
  }
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SERVICE_KEY,
      authorization: `Bearer ${SERVICE_KEY}`,
      'content-type': 'application/json',
      ...(options.headers || {})
    }
  });
  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  return { ok: response.ok, status: response.status, data };
}

function slotMinutes(label) {
  const match = /^(\d{1,2}):(\d{2})\s*([صم])$/.exec(String(label).trim());
  if (!match) return NaN;
  let hours = Number(match[1]) % 12;
  if (match[3] === 'م') hours += 12;
  return hours * 60 + Number(match[2]);
}

/** Current wall-clock date and minute-of-day in the clinic's timezone (Africa/Cairo). */
function cairoNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hour12: false
    }).formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  const hour = Number(parts.hour) % 24;
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: hour * 60 + Number(parts.minute)
  };
}

function isAdmin(req) {
  const key = req.headers['x-admin-key'];
  if (!ADMIN_PASSWORD || typeof key !== 'string' || !key) return false;
  if (key.length !== ADMIN_PASSWORD.length) return false;
  let diff = 0;
  for (let i = 0; i < key.length; i++) diff |= key.charCodeAt(i) ^ ADMIN_PASSWORD.charCodeAt(i);
  return diff === 0;
}

function toBooking(row) {
  return {
    id: String(row.id),
    code: row.code,
    doctorId: Number(row.doctor_id),
    doctorName: row.doctor_name,
    specialty: row.specialty,
    date: row.date,
    time: row.slot,
    name: row.name,
    phone: row.phone,
    notes: row.notes || '',
    fee: Number(row.fee || 0),
    status: row.status,
    createdAt: row.created_at
  };
}

module.exports = {
  SUPABASE_URL, SERVICE_KEY, ADMIN_PASSWORD,
  SLOTS, DOCTORS,
  json, body, sb, slotMinutes, cairoNow, isAdmin, toBooking
};
