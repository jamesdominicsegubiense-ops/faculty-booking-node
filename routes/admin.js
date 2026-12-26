const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const pool = require('../config/database');
const { requireRole } = require('../middleware/auth');
const { csvCell, EMAIL_RE, DATE_RE, MODES } = require('../lib/validation');

const DEPARTMENTS = [
    'Computer Science', 'Information Technology', 'Information System',
    'Engineering', 'Business Administration',
];

router.use(requireRole('admin'));

/* ---------- DASHBOARD ---------- */
router.get('/dashboard', async (req, res) => {
    const [roles] = await pool.query("SELECT role, COUNT(*) AS c FROM users GROUP BY role");
    const stats = { students: 0, faculty: 0, admins: 0, bookings: 0 };
    roles.forEach(r => {
        if (r.role === 'student') stats.students = r.c;
        if (r.role === 'faculty') stats.faculty = r.c;
        if (r.role === 'admin') stats.admins = r.c;
    });
    const [[{ c: totalBookings }]] = await pool.query('SELECT COUNT(*) AS c FROM bookings');
    stats.bookings = totalBookings;

    const filter = ['All', 'student', 'faculty', 'admin'].includes(req.query.role)
        ? req.query.role : 'All';

    // THE FIX IS HERE: IF(u.role = 'faculty', p.department, NULL)
    let sql = "SELECT u.id, u.full_name, u.email, u.role, u.is_active, IF(u.role = 'faculty', p.department, NULL) AS department FROM users u LEFT JOIN faculty_profiles p ON p.user_id = u.id";
    
    const params = [];
    if (filter !== 'All') { sql += ' WHERE u.role = ?'; params.push(filter); }
    sql += " ORDER BY FIELD(u.role, 'admin', 'faculty', 'student'), u.full_name";

    const [users] = await pool.query(sql, params);

    // Fetch booking statuses for the Chart.js graph
    const [chartData] = await pool.query("SELECT status, COUNT(*) AS count FROM bookings GROUP BY status");

    // Fetch recent activity logs
    const [logs] = await pool.query("SELECT a.action, a.created_at, u.full_name FROM activity_logs a JOIN users u ON u.id = a.user_id ORDER BY a.created_at DESC LIMIT 5");

    res.render('admin-dashboard', {
        title: 'Admin Dashboard',
        stats, users, filter, departments: DEPARTMENTS,
        chartData: chartData,
        logs: logs
    });
});

/* ---------- CREATE FACULTY ---------- */
router.post('/create-faculty', async (req, res) => {
    const me = req.session.user;
    const { full_name, password, department, office_location, consultation_mode } = req.body;
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    if (!full_name || full_name.length > 100 || !EMAIL_RE.test(email) || email.length > 150
        || !password || password.length < 8 || password.length > 72
        || !DEPARTMENTS.includes(department) || !MODES.includes(consultation_mode)
        || (office_location || '').length > 100) {
        req.flash('error', 'Please fill all required fields correctly.');
        return res.redirect(303, '/admin/dashboard');
    }

    const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) {
        req.flash('error', 'That email is already registered.');
        return res.redirect(303, '/admin/dashboard');
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();
        const hash = await bcrypt.hash(password, 10);
        const [r] = await conn.query(
            "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'faculty')",
            [full_name, email, hash]
        );
        await conn.query(
            'INSERT INTO faculty_profiles (user_id, department, office_location, bio, consultation_mode) VALUES (?, ?, ?, ?, ?)',
            [r.insertId, department, office_location || null, 'New faculty member.', consultation_mode]
        );
        
        await conn.query(
            "INSERT INTO activity_logs (user_id, action) VALUES (?, ?)", 
            [me.id, "Created faculty account: " + full_name]
        );

        await conn.commit();
        conn.release();
        req.flash('success', 'Faculty account for ' + full_name + ' created.');
    } catch (err) {
        await conn.rollback(); 
        conn.release();
        console.error(err);
        req.flash('error', 'Could not create faculty account.');
    }
    res.redirect(303, '/admin/dashboard');
});

/* ---------- TOGGLE ACTIVE ---------- */
router.post('/toggle-active', async (req, res) => {
    const me = req.session.user;
    const id = parseInt(req.body.user_id, 10);
    
    if (!id || id === me.id) {
        req.flash('error', 'You cannot deactivate your own account.');
        return res.redirect(303, '/admin/dashboard');
    }

    const [target] = await pool.query('SELECT full_name, is_active FROM users WHERE id = ? LIMIT 1', [id]);
    
    await pool.query('UPDATE users SET is_active = NOT is_active WHERE id = ?', [id]);
    
    if (target.length > 0) {
        const action = target[0].is_active === 1 ? 'Deactivated' : 'Activated';
        await pool.query(
            "INSERT INTO activity_logs (user_id, action) VALUES (?, ?)", 
            [me.id, action + " user: " + target[0].full_name]
        );
    }

    req.flash('success', 'User status updated.');
    res.redirect(303, '/admin/dashboard');
});

/* ---------- DELETE USER ---------- */
router.post('/delete-user', async (req, res) => {
    const me = req.session.user;
    const id = parseInt(req.body.user_id, 10);

    if (!id || id === me.id) {
        req.flash('error', 'You cannot delete your own account.');
        return res.redirect(303, '/admin/dashboard');
    }

    const [target] = await pool.query('SELECT role, full_name FROM users WHERE id = ? LIMIT 1', [id]);
    if (!target.length) {
        req.flash('error', 'User not found.');
        return res.redirect(303, '/admin/dashboard');
    }

    if (target[0].role === 'admin') {
        const [[{ c }]] = await pool.query("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'");
        if (c <= 1) {
            req.flash('error', 'Cannot delete the last remaining admin.');
            return res.redirect(303, '/admin/dashboard');
        }
    }

    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    
    await pool.query(
        "INSERT INTO activity_logs (user_id, action) VALUES (?, ?)", 
        [me.id, "Deleted user: " + target[0].full_name]
    );

    req.flash('success', 'User deleted.');
    res.redirect(303, '/admin/dashboard');
});

/* ---------- EDIT USER ---------- */
router.post('/edit-user', async (req, res) => {
    const me = req.session.user;
    const { user_id, full_name, role, new_password, department } = req.body;
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';

    const id = parseInt(user_id, 10);
    if (!id) {
        req.flash('error', 'Invalid user ID.');
        return res.redirect(303, '/admin/dashboard');
    }

    const errors = [];
    if (!full_name || full_name.length > 100) errors.push('Full name is required (max 100).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Valid email is required.');
    if (!['student', 'faculty', 'admin'].includes(role)) errors.push('Invalid role.');
    if (new_password && new_password.length < 8) errors.push('New password must be at least 8 characters.');

    if (errors.length === 0) {
        const [dup] = await pool.query('SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1', [email, id]);
        if (dup.length) errors.push('That email is already used by another user.');
    }

    if (id === me.id && role !== 'admin') {
        errors.push('You cannot change your own role away from admin.');
    }

    if (role !== 'admin') {
        const [target] = await pool.query('SELECT role FROM users WHERE id = ? LIMIT 1', [id]);
        if (target.length && target[0].role === 'admin') {
            const [[{ c }]] = await pool.query("SELECT COUNT(*) AS c FROM users WHERE role = 'admin'");
            if (c <= 1) errors.push('Cannot demote the last admin.');
        }
    }

    if (errors.length > 0) {
        req.flash('error', errors.join(' '));
        return res.redirect(303, '/admin/dashboard');
    }

    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const params = [full_name, email, role];
        let sql = 'UPDATE users SET full_name = ?, email = ?, role = ?';

        if (new_password && new_password.length >= 8) {
            const hash = await bcrypt.hash(new_password, 10);
            sql += ', password_hash = ?';
            params.push(hash);
        }

        sql += ' WHERE id = ?';
        params.push(id);

        await conn.query(sql, params);

        if (role === 'faculty' && department) {
            const [profile] = await conn.query('SELECT id FROM faculty_profiles WHERE user_id = ? LIMIT 1', [id]);
            if (profile.length) {
                await conn.query('UPDATE faculty_profiles SET department = ? WHERE user_id = ?', [department, id]);
            } else {
                await conn.query(
                    'INSERT INTO faculty_profiles (user_id, department, bio, consultation_mode) VALUES (?, ?, ?, ?)',
                    [id, department, 'New faculty member.', 'In-Person']
                );
            }
        }

        await conn.query(
            "INSERT INTO activity_logs (user_id, action) VALUES (?, ?)", 
            [me.id, "Updated user: " + full_name]
        );

        await conn.commit();
        conn.release();
        req.flash('success', 'User updated successfully.');
    } catch (err) {
        await conn.rollback();
        conn.release();
        console.error(err);
        req.flash('error', 'Could not update user.');
    }

    res.redirect(303, '/admin/dashboard');
});

/* ---------- FACULTY REPORT ---------- */
router.get('/faculty-report', async (req, res) => {
    const from = req.query.from || '';
    const to = req.query.to || '';

    let dateWhere = '';
    const params = [];
    if (/^\d{4}-\d{2}-\d{2}$/.test(from)) { dateWhere += ' AND b.booking_date >= ?'; params.push(from); }
    if (/^\d{4}-\d{2}-\d{2}$/.test(to))   { dateWhere += ' AND b.booking_date <= ?'; params.push(to); }

    const [rows] = await pool.query(`
        SELECT u.id, u.full_name, u.email, p.department, p.consultation_mode,
               COUNT(b.id) AS total_requests,
               SUM(CASE WHEN b.status='Pending'   THEN 1 ELSE 0 END) AS pending_count,
               SUM(CASE WHEN b.status='Approved'  THEN 1 ELSE 0 END) AS approved_count,
               SUM(CASE WHEN b.status='Completed' THEN 1 ELSE 0 END) AS completed_count,
               SUM(CASE WHEN b.status='Declined'  THEN 1 ELSE 0 END) AS declined_count,
               SUM(CASE WHEN b.status='Approved' AND b.booking_date >= CURDATE() THEN 1 ELSE 0 END) AS upcoming_count,
               MAX(CASE WHEN b.status='Completed' THEN b.booking_date END) AS last_consultation
        FROM users u
        INNER JOIN faculty_profiles p ON p.user_id = u.id
        LEFT JOIN bookings b ON b.faculty_id = u.id ${dateWhere}
        WHERE u.role = 'faculty'
        GROUP BY u.id, u.full_name, u.email, p.department, p.consultation_mode
        ORDER BY completed_count DESC, total_requests DESC, u.full_name
    `, params);

    const totals = { faculty: rows.length, total: 0, pending: 0, approved: 0, completed: 0, declined: 0, upcoming: 0, no_activity: 0 };
    rows.forEach(r => {
        totals.total     += Number(r.total_requests);
        totals.pending   += Number(r.pending_count);
        totals.approved  += Number(r.approved_count);
        totals.completed += Number(r.completed_count);
        totals.declined  += Number(r.declined_count);
        totals.upcoming  += Number(r.upcoming_count);
        if (Number(r.total_requests) === 0) totals.no_activity++;
    });

    res.render('admin-report', { title: 'Faculty Report', rows, totals, from, to });
});

/* ---------- EXPORT FACULTY REPORT AS CSV ---------- */
router.get('/faculty-report/export', async (req, res) => {
    const from = DATE_RE.test(req.query.from || '') ? req.query.from : '';
    const to = DATE_RE.test(req.query.to || '') ? req.query.to : '';

    let dateWhere = '';
    const params = [];
    if (from) { dateWhere += ' AND b.booking_date >= ?'; params.push(from); }
    if (to)   { dateWhere += ' AND b.booking_date <= ?'; params.push(to); }

    const [rows] = await pool.query(`
        SELECT u.full_name, u.email, p.department, p.consultation_mode,
               COUNT(b.id) AS total_requests,
               SUM(CASE WHEN b.status='Pending' THEN 1 ELSE 0 END) AS pending_count,
               SUM(CASE WHEN b.status='Approved' THEN 1 ELSE 0 END) AS approved_count,
               SUM(CASE WHEN b.status='Completed' THEN 1 ELSE 0 END) AS completed_count,
               SUM(CASE WHEN b.status='Declined' THEN 1 ELSE 0 END) AS declined_count,
               MAX(CASE WHEN b.status='Completed' THEN b.booking_date END) AS last_consultation
        FROM users u
        INNER JOIN faculty_profiles p ON p.user_id = u.id
        LEFT JOIN bookings b ON b.faculty_id = u.id ${dateWhere}
        WHERE u.role = 'faculty'
        GROUP BY u.id, u.full_name, u.email, p.department, p.consultation_mode
        ORDER BY completed_count DESC, total_requests DESC, u.full_name
    `, params);

    const lines = ['Faculty Name,Email,Department,Consultation Mode,Total Requests,Pending,Approved,Completed,Declined,Last Consultation'];
    for (const r of rows) {
        lines.push([
            r.full_name, r.email, r.department, r.consultation_mode,
            r.total_requests, r.pending_count, r.approved_count, r.completed_count, r.declined_count,
            r.last_consultation || '',
        ].map(csvCell).join(','));
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="faculty-report.csv"');
    res.send('\uFEFF' + lines.join('\n')); // BOM so Excel reads ñ correctly
});

module.exports = router;