// Scripted execution of the manual test cases in docs/testing/test-cases.md against the DEV database.
// It records the real HTTP status codes and page text each case saw, one transcript per case in docs/evidence/.
// A human tester still adds the screenshot (and runs the keyboard / phone cases).
//   mysql -u <user> -p <db> < db/schema.sql && mysql -u <user> -p <db> < db/seed.sql && node scripts/manual-run.js
const fs = require('fs');
const path = require('path');
const request = require('supertest');
require('dotenv').config();
const app = require('../app');
const pool = require('../config/database');

const OUT = path.join(__dirname, '../docs/evidence');
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const csrf = async (a, p) => (await a.get(p)).text.match(/name="_csrf" value="([^"]+)"/)[1];
const login = async (email, password = 'password123') => {
    const a = request.agent(app); const _csrf = await csrf(a, '/login');
    const r = await a.post('/login').type('form').send({ _csrf, email, password });
    return { a, r };
};
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (n) => { const d = new Date(); d.setUTCDate(d.getUTCDate() + n); return d; };
const dayName = (d) => ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][d.getUTCDay()];

async function tc(id, title, fn) {
    const log = [];
    const L = (...x) => log.push(x.join(' '));
    let verdict = 'Fail';
    try { verdict = (await fn(L)) ? 'Pass' : 'Fail'; } catch (e) { L('ERROR', e.message); }
    fs.writeFileSync(path.join(OUT, `${id}.txt`), `${id} — ${title}\nRun: ${new Date().toISOString()}\n\n${log.join('\n')}\n\nRESULT: ${verdict}\n`);
    results.push({ id, title, verdict, actual: log.filter(l => l.startsWith('=>')).map(l => l.slice(3)).join(' ') });
    console.log(verdict.padEnd(5), id, title);
}

(async () => {
    const day = addDays(7), date = iso(day);
    const stamp = Date.now();
    const s1mail = `tc.student.${stamp}@my.cspc.edu.ph`;

    // faculty publishes a slot used by the booking cases
    const fac = await login('elena.marquez@university.edu');
    const ft = await csrf(fac.a, '/faculty/schedules');
    await fac.a.post('/faculty/schedules/add').type('form').send({ _csrf: ft, slot_date: date, start_time: '09:00', end_time: '10:00' });
    const [[slot]] = await pool.query("SELECT id, faculty_id FROM schedules WHERE slot_date = ? AND start_time = '09:00:00' AND faculty_id = (SELECT id FROM users WHERE email='elena.marquez@university.edu') LIMIT 1", [date]);

    await tc('TC-01', 'Register a new student (valid data)', async (L) => {
        const a = request.agent(app); const _csrf = await csrf(a, '/register');
        const r = await a.post('/register').type('form').send({ _csrf, full_name: "Ana O'Brien Peñafiel", email: s1mail, password: 'test-password', password_confirm: 'test-password' });
        L('POST /register ->', r.status, r.headers.location);
        const [[u]] = await pool.query('SELECT role FROM users WHERE email=?', [s1mail]); L('DB role =', u && u.role);
        L('=> status', r.status, 'redirect', r.headers.location, 'role', u && u.role);
        return [302, 303].includes(r.status) && r.headers.location === '/' && u.role === 'student';
    });
    await tc('TC-02', 'Password of 7 characters is refused', async (L) => {
        const a = request.agent(app); const _csrf = await csrf(a, '/register');
        const r = await a.post('/register').type('form').send({ _csrf, full_name: 'Test Seven', email: `seven.${stamp}@my.cspc.edu.ph`, password: 'abcdefg', password_confirm: 'abcdefg' });
        const msg = r.text.includes('Password must be 8–72 characters.'); const kept = r.text.includes('value="Test Seven"');
        L('=> status', r.status, '| message shown:', msg, '| name kept:', kept);
        return r.status === 422 && msg && kept;
    });
    await tc('TC-03', 'Password of exactly 8 characters is accepted', async (L) => {
        const a = request.agent(app); const _csrf = await csrf(a, '/register');
        const r = await a.post('/register').type('form').send({ _csrf, full_name: 'Test Eight', email: `eight.${stamp}@my.cspc.edu.ph`, password: 'abcdefgh', password_confirm: 'abcdefgh' });
        L('=> status', r.status, 'redirect', r.headers.location);
        return [302, 303].includes(r.status);
    });
    await tc('TC-04', 'Register with an e-mail that already exists', async (L) => {
        const a = request.agent(app); const _csrf = await csrf(a, '/register');
        const r = await a.post('/register').type('form').send({ _csrf, full_name: 'Copy Cat', email: 'mark.villanueva@student.edu', password: 'test-password', password_confirm: 'test-password' });
        const msg = r.text.includes('That email address is already registered.');
        L('=> status', r.status, '| message shown:', msg);
        return r.status === 422 && msg;
    });
    await tc('TC-05', 'Student logs in and lands on the home page', async (L) => {
        const { r } = await login('mark.villanueva@student.edu');
        L('=> status', r.status, 'redirect', r.headers.location); return [302, 303].includes(r.status) && r.headers.location === '/';
    });
    await tc('TC-06', 'Wrong password gives a generic error', async (L) => {
        const { r } = await login('mark.villanueva@student.edu', 'wrong-password');
        const msg = r.text.includes('Invalid email or password.'); L('=> status', r.status, '| generic message:', msg); return r.status === 401 && msg;
    });
    await tc('TC-07', "SQL injection string ' OR 1=1 -- in the e-mail field", async (L) => {
        const { r } = await login("' OR 1=1 --", 'x'); L('=> status', r.status, 'no redirect:', !r.headers.location); return r.status === 401 && !r.headers.location;
    });
    await tc('TC-08', 'Registration form cannot choose a role (role=admin posted)', async (L) => {
        const a = request.agent(app); const _csrf = await csrf(a, '/register'); const m = `role.${stamp}@my.cspc.edu.ph`;
        await a.post('/register').type('form').send({ _csrf, full_name: 'Role Tester', email: m, password: 'test-password', password_confirm: 'test-password', role: 'admin' });
        const [[u]] = await pool.query('SELECT role FROM users WHERE email=?', [m]); L('=> stored role =', u.role); return u.role === 'student';
    });
    const stu = await login(s1mail, 'test-password');
    const st = await csrf(stu.a, '/');
    const book = (a, t, over = {}) => a.post('/book-action').type('form').send({ _csrf: t, faculty_id: slot.faculty_id, schedule_id: slot.id, booking_date: date, purpose: 'thesis advising', ...over });
    await tc('TC-09', 'Purpose of 4 characters is refused', async (L) => {
        const r = await book(stu.a, st, { purpose: 'abcd' }); L('=> status', r.status, r.body.message); return r.status === 422 && r.body.message === 'Purpose must be 5–150 characters.';
    });
    await tc('TC-10', 'Purpose of 151 characters is refused', async (L) => {
        const r = await book(stu.a, st, { purpose: 'x'.repeat(151) }); L('=> status', r.status, r.body.message); return r.status === 422;
    });
    await tc('TC-11', 'Valid booking is created as Pending', async (L) => {
        const r = await book(stu.a, st, { purpose: "Peñafiel O'Brien thesis" }); L('=> status', r.status, JSON.stringify(r.body));
        if (r.body.booking_id) { const [[b]] = await pool.query('SELECT status, purpose FROM bookings WHERE id=?', [r.body.booking_id]); L('DB row:', JSON.stringify(b)); global.bk = r.body.booking_id; return r.status === 200 && b.status === 'Pending'; }
        return false;
    });
    await tc('TC-12', 'Second student cannot book the same slot (double booking)', async (L) => {
        const a = request.agent(app); const _csrf = await csrf(a, '/register'); const m = `second.${stamp}@my.cspc.edu.ph`;
        await a.post('/register').type('form').send({ _csrf, full_name: 'Second Student', email: m, password: 'test-password', password_confirm: 'test-password' });
        const r = await book(a, await csrf(a, '/'), { purpose: 'second request' }); L('=> status', r.status, r.body.message); return r.status === 409;
    });
    await tc('TC-13', 'Booking date in the past is refused', async (L) => {
        const r = await book(stu.a, st, { booking_date: '2020-01-06', purpose: 'old date test' }); L('=> status', r.status, r.body.message); return r.status === 422;
    });
    await tc('TC-14', "Student cannot cancel another student's booking", async (L) => {
        const a = request.agent(app); const _csrf = await csrf(a, '/register'); const m = `other.${stamp}@my.cspc.edu.ph`;
        await a.post('/register').type('form').send({ _csrf, full_name: 'Other Student', email: m, password: 'test-password', password_confirm: 'test-password' });
        const t = await csrf(a, '/my-bookings'); await a.post('/my-bookings/cancel').type('form').send({ _csrf: t, booking_id: global.bk });
        const [rows] = await pool.query('SELECT id FROM bookings WHERE id=?', [global.bk]); L('=> booking still exists:', rows.length === 1); return rows.length === 1;
    });
    await tc('TC-15', 'Student is refused the admin dashboard (403)', async (L) => {
        const r = await stu.a.get('/admin/dashboard'); L('=> status', r.status); return r.status === 403;
    });
    await tc('TC-16', 'Anonymous visitor is redirected to /login', async (L) => {
        const r = await request(app).get('/my-bookings'); L('=> status', r.status, 'Location', r.headers.location); return [302, 303].includes(r.status) && r.headers.location === '/login';
    });
    await tc('TC-17', 'POST without a CSRF token is refused (403)', async (L) => {
        const r = await stu.a.post('/my-bookings/cancel').type('form').send({ booking_id: global.bk }); L('=> status', r.status); return r.status === 403;
    });
    await tc('TC-18', 'Faculty approves own pending booking', async (L) => {
        const t = await csrf(fac.a, '/faculty/dashboard'); await fac.a.post('/faculty/update-status').type('form').send({ _csrf: t, booking_id: global.bk, status: 'Approved' });
        const [[b]] = await pool.query('SELECT status FROM bookings WHERE id=?', [global.bk]); L('=> status now', b.status); return b.status === 'Approved';
    });
    await tc('TC-19', "Faculty cannot change another faculty member's booking", async (L) => {
        const f2 = await login('daniel.okafor@university.edu'); const t = await csrf(f2.a, '/faculty/dashboard');
        await f2.a.post('/faculty/update-status').type('form').send({ _csrf: t, booking_id: global.bk, status: 'Completed' });
        const [[b]] = await pool.query('SELECT status FROM bookings WHERE id=?', [global.bk]); L('=> status still', b.status); return b.status === 'Approved';
    });
    await tc('TC-20', 'Faculty cannot add an overlapping slot', async (L) => {
        const t = await csrf(fac.a, '/faculty/schedules'); await fac.a.post('/faculty/schedules/add').type('form').send({ _csrf: t, slot_date: date, start_time: '09:30', end_time: '10:30' });
        const [[{ c }]] = await pool.query("SELECT COUNT(*) c FROM schedules WHERE faculty_id=? AND slot_date=?", [slot.faculty_id, date]); L('=> slots on that date:', c); return c === 1;
    });
    const adm = await login('admin@university.edu');
    await tc('TC-21', 'Admin dashboard opens (activity log present)', async (L) => {
        const r = await adm.a.get('/admin/dashboard'); L('=> status', r.status); return r.status === 200;
    });
    await tc('TC-22', 'Admin creates a faculty account', async (L) => {
        const t = await csrf(adm.a, '/admin/dashboard'); const m = `newfac.${stamp}@university.edu`;
        await adm.a.post('/admin/create-faculty').type('form').send({ _csrf: t, full_name: 'Nueva Peñalosa', email: m, password: 'temp-pass-1', department: 'Computer Science', consultation_mode: 'Hybrid' });
        const [[u]] = await pool.query('SELECT role FROM users WHERE email=?', [m]); L('=> role', u && u.role); return u && u.role === 'faculty';
    });
    await tc('TC-23', 'CSV export keeps ñ readable in Excel (UTF-8 BOM)', async (L) => {
        const r = await adm.a.get('/admin/faculty-report/export'); L('=> status', r.status, '| BOM:', r.text.charCodeAt(0) === 0xFEFF, '| contains Peñalosa:', r.text.includes('Peñalosa'));
        return r.status === 200 && r.text.charCodeAt(0) === 0xFEFF && r.text.includes('Peñalosa');
    });
    await tc('TC-24', 'Admin cannot delete the last remaining admin', async (L) => {
        const [[a]] = await pool.query("SELECT id FROM users WHERE email='admin@university.edu'"); const t = await csrf(adm.a, '/admin/dashboard');
        await adm.a.post('/admin/delete-user').type('form').send({ _csrf: t, user_id: a.id });
        const [rows] = await pool.query('SELECT id FROM users WHERE id=?', [a.id]); L('=> admin still exists:', rows.length === 1); return rows.length === 1;
    });
    await tc('TC-25', 'Booking status is shown as text, not colour alone', async (L) => {
        const r = await stu.a.get('/my-bookings'); const ok = /<span class="status status-\w+">(Pending|Approved|Completed|Declined)<\/span>/.test(r.text); L('=> status text present in HTML:', ok); return ok;
    });
    await tc('TC-26', 'Logout is a POST and ends the session', async (L) => {
        const g = await stu.a.get('/logout'); const t = await csrf(stu.a, '/my-bookings'); const p = await stu.a.post('/logout').type('form').send({ _csrf: t });
        const after = await stu.a.get('/my-bookings'); L('=> GET /logout', g.status, '| POST /logout', p.status, '| then /my-bookings ->', after.status, after.headers.location);
        return g.status === 404 && after.headers.location === '/login';
    });

    fs.writeFileSync(path.join(__dirname, '../docs/testing/manual-run-results.json'), JSON.stringify(results, null, 2));
    console.log(`\n${results.filter(r => r.verdict === 'Pass').length}/${results.length} passed`);
    await pool.end(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
