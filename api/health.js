// GET /api/health -> is the API up, and can it reach the database?
const { json, sb } = require('./_lib');

module.exports = async (_req, res) => {
  try {
    const { ok } = await sb('bookings?select=id&limit=1');
    return json(res, 200, { ok: true, database: ok, time: new Date().toISOString() });
  } catch (error) {
    return json(res, 500, { ok: false, database: false, error: String(error.message || error) });
  }
};
