const request = require('supertest');
const app = require('../app');
const pool = require('../config/database');
const { csrfFrom, loginAs } = require('./helpers/session');

afterAll(async () => { await pool.end(); }); // close the pool or the run hangs

const book = (agent, _csrf, over = {}) =>
    agent.post('/book-action').type('form').send({
        _csrf, faculty_id: 3, schedule_id: 2, booking_date: '2099-12-02', purpose: 'thesis advising', ...over,
    });

describe('public routes', () => {
    it('GET /health reports ok', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
    });

    it('GET / lists faculty for an anonymous visitor', async () => {
        const res = await request(app).get('/');
        expect(res.status).toBe(200);
        expect(res.text).toContain('Liza Bautista');
    });

    it('unknown URL returns the 404 page', async () => {
        const res = await request(app).get('/no-such-page');
        expect(res.status).toBe(404);
    });
});

describe('anonymous access', () => {
    it.each(['/my-bookings', '/faculty/dashboard', '/admin/dashboard'])('redirects an anonymous user away from %s', async (url) => {
        const res = await request(app).get(url);
        expect([302, 303]).toContain(res.status);
        expect(res.headers.location).toBe('/login');
    });

    it('refuses a booking when not logged in (401)', async () => {
        const agent = request.agent(app);
        const _csrf = await csrfFrom(agent, '/login');
        const res = await book(agent, _csrf);
        expect(res.status).toBe(401);
    });
});

describe('authentication', () => {
    it('logs in a student and lands on the home page', async () => {
        const agent = request.agent(app);
        const _csrf = await csrfFrom(agent, '/login');
        const res = await agent.post('/login').type('form').send({ _csrf, email: 's1@my.cspc.edu.ph', password: 'test-password' });
        expect([302, 303]).toContain(res.status);
        expect(res.headers.location).toBe('/');
    });

    it('sends faculty to their dashboard and admin to the admin dashboard', async () => {
        for (const [email, dest] of [['faculty1@cspc.edu.ph', '/faculty/dashboard'], ['admin1@cspc.edu.ph', '/admin/dashboard']]) {
            const agent = request.agent(app);
            const _csrf = await csrfFrom(agent, '/login');
            const res = await agent.post('/login').type('form').send({ _csrf, email, password: 'test-password' });
            expect(res.headers.location).toBe(dest);
        }
    });

    it('rejects a wrong password with 401 and a generic message', async () => {
        const agent = request.agent(app);
        const _csrf = await csrfFrom(agent, '/login');
        const res = await agent.post('/login').type('form').send({ _csrf, email: 's1@my.cspc.edu.ph', password: 'wrong-password' });
        expect(res.status).toBe(401);
        expect(res.text).toContain('Invalid email or password.');
    });

    it("treats ' OR 1=1 -- as an ordinary (wrong) e-mail, not as SQL", async () => {
        const agent = request.agent(app);
        const _csrf = await csrfFrom(agent, '/login');
        const res = await agent.post('/login').type('form').send({ _csrf, email: "' OR 1=1 --", password: 'x' });
        expect(res.status).toBe(401);
    });

    it('refuses a login POST without a CSRF token (403)', async () => {
        const res = await request(app).post('/login').type('form').send({ email: 's1@my.cspc.edu.ph', password: 'test-password' });
        expect(res.status).toBe(403);
    });

    it('registers a new student, always with role student, even if role=admin is posted', async () => {
        const agent = request.agent(app);
        const _csrf = await csrfFrom(agent, '/register');
        const res = await agent.post('/register').type('form').send({
            _csrf, full_name: "Jose O'Brien", email: 'new.student@my.cspc.edu.ph',
            password: 'test-password', password_confirm: 'test-password', role: 'admin',
        });
        expect([302, 303]).toContain(res.status);
        const [rows] = await pool.query('SELECT role FROM users WHERE email = ?', ['new.student@my.cspc.edu.ph']);
        expect(rows[0].role).toBe('student');
    });

    it('rejects a duplicate e-mail with 422 and keeps what was typed', async () => {
        const agent = request.agent(app);
        const _csrf = await csrfFrom(agent, '/register');
        const res = await agent.post('/register').type('form').send({
            _csrf, full_name: 'Copy Cat', email: 's1@my.cspc.edu.ph', password: 'test-password', password_confirm: 'test-password',
        });
        expect(res.status).toBe(422);
        expect(res.text).toContain('That email address is already registered.');
        expect(res.text).toContain('value="Copy Cat"');
    });

    it('logout is POST-only and ends the session', async () => {
        const s = await loginAs('s3@my.cspc.edu.ph');
        expect((await s.get('/logout')).status).toBe(404);
        const _csrf = await csrfFrom(s, '/my-bookings');
        const out = await s.post('/logout').type('form').send({ _csrf });
        expect([302, 303]).toContain(out.status);
        const after = await s.get('/my-bookings');
        expect(after.headers.location).toBe('/login');
    });
});

describe('POST /book-action as student s1', () => {
    let s1, token;
    beforeAll(async () => {
        s1 = await loginAs('s1@my.cspc.edu.ph');
        token = await csrfFrom(s1, '/');
    });

    it('rejects a too-short purpose with 422 and the exact message', async () => {
        const res = await book(s1, token, { purpose: 'abc' });
        expect(res.status).toBe(422);
        expect(res.body.message).toBe('Purpose must be 5–150 characters.');
    });

    it('refuses a POST without a CSRF token (403)', async () => {
        const res = await s1.post('/book-action').type('form').send({ faculty_id: 3, schedule_id: 2, booking_date: '2099-12-02', purpose: 'thesis advising' });
        expect(res.status).toBe(403);
    });

    it('rejects a date that does not match the slot (422)', async () => {
        const res = await book(s1, token, { booking_date: '2099-12-09' });
        expect(res.status).toBe(422);
    });

    it('creates a Pending booking for a valid request', async () => {
        const res = await book(s1, token);
        expect(res.status).toBe(200);
        expect(res.body.ok).toBe(true);
        const [rows] = await pool.query('SELECT student_id, status FROM bookings WHERE id = ?', [res.body.booking_id]);
        expect(rows[0]).toMatchObject({ student_id: 1, status: 'Pending' });
    });

    it('blocks a double booking of the same slot (409)', async () => {
        const s2 = await loginAs('s2@my.cspc.edu.ph');
        const t2 = await csrfFrom(s2, '/');
        const res = await book(s2, t2); // slot 2 was taken by s1 in the previous test
        expect(res.status).toBe(409);
    });

    it('does not echo database error text to the user', async () => {
        const res = await book(s1, token, { schedule_id: 99999 });
        expect(res.status).toBe(404);
        expect(res.body.message).not.toMatch(/sql|ER_|Database Error/i);
    });
});

describe('ownership and roles', () => {
    it("student s2 cannot cancel s1's booking 7, and it still exists", async () => {
        const s2 = await loginAs('s2@my.cspc.edu.ph');
        const _csrf = await csrfFrom(s2, '/my-bookings');
        const res = await s2.post('/my-bookings/cancel').type('form').send({ _csrf, booking_id: 7 });
        expect([302, 303]).toContain(res.status);
        const [rows] = await pool.query('SELECT id FROM bookings WHERE id = 7');
        expect(rows).toHaveLength(1);
    });

    it("student s2's My Bookings never shows s1's booking", async () => {
        const s2 = await loginAs('s2@my.cspc.edu.ph');
        const res = await s2.get('/my-bookings');
        expect(res.status).toBe(200);
        expect(res.text).not.toContain('thesis advising');
        expect(res.text).toContain('network project help');
    });

    it("faculty2 cannot approve faculty1's booking 7", async () => {
        const f2 = await loginAs('faculty2@cspc.edu.ph');
        const _csrf = await csrfFrom(f2, '/faculty/dashboard');
        await f2.post('/faculty/update-status').type('form').send({ _csrf, booking_id: 7, status: 'Approved' });
        const [rows] = await pool.query('SELECT status FROM bookings WHERE id = 7');
        expect(rows[0].status).toBe('Pending');
    });

    it('faculty1 can approve their own booking 7, and only Pending -> Approved', async () => {
        const f1 = await loginAs('faculty1@cspc.edu.ph');
        const _csrf = await csrfFrom(f1, '/faculty/dashboard');
        await f1.post('/faculty/update-status').type('form').send({ _csrf, booking_id: 7, status: 'Completed' });
        expect((await pool.query('SELECT status FROM bookings WHERE id = 7'))[0][0].status).toBe('Pending');
        await f1.post('/faculty/update-status').type('form').send({ _csrf, booking_id: 7, status: 'Approved' });
        expect((await pool.query('SELECT status FROM bookings WHERE id = 7'))[0][0].status).toBe('Approved');
    });

    it('a student is refused the admin dashboard with 403', async () => {
        const s1 = await loginAs('s1@my.cspc.edu.ph');
        expect((await s1.get('/admin/dashboard')).status).toBe(403);
        expect((await s1.get('/admin/faculty-report/export')).status).toBe(403);
    });

    it('a student is refused the faculty dashboard with 403', async () => {
        const s1 = await loginAs('s1@my.cspc.edu.ph');
        expect((await s1.get('/faculty/dashboard')).status).toBe(403);
    });

    it('a faculty member is refused the admin dashboard with 403', async () => {
        const f1 = await loginAs('faculty1@cspc.edu.ph');
        expect((await f1.get('/admin/dashboard')).status).toBe(403);
    });

    it('admin can open the dashboard (activity log table exists) and the report', async () => {
        const admin = await loginAs('admin1@cspc.edu.ph');
        expect((await admin.get('/admin/dashboard')).status).toBe(200);
        expect((await admin.get('/admin/faculty-report')).status).toBe(200);
    });

    it('admin CSV export starts with a UTF-8 BOM and contains faculty names', async () => {
        const admin = await loginAs('admin1@cspc.edu.ph');
        const res = await admin.get('/admin/faculty-report/export');
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toContain('text/csv');
        expect(res.text.charCodeAt(0)).toBe(0xFEFF);
        expect(res.text).toContain('Liza Bautista');
    });

    it('a new student sees the empty state, not a blank table', async () => {
        const s3 = await loginAs('s3@my.cspc.edu.ph');
        const res = await s3.get('/my-bookings');
        expect(res.status).toBe(200);
        expect(res.text).toContain("You haven't booked any consultations yet");
    });
});
