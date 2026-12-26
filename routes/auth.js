const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();
const pool = require('../config/database');
const { validateRegistration } = require('../lib/validation');

/* ---------- REGISTER ---------- */
router.get('/register', (req, res) => {
    if (req.session.user) return res.redirect(303, '/');
    res.render('register', {
        title: 'Create Account',
        old: {},
        errors: [],
        isAuthPage: true,
    });
});

router.post('/register', async (req, res) => {
    const { valid, errors, value } = validateRegistration(req.body);

    if (valid) {
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [value.email]);
        if (existing.length) errors.push('That email address is already registered.');
    }

    if (errors.length) {
        return res.status(422).render('register', {
            title: 'Create Account',
            old: { full_name: value.full_name, email: value.email },
            errors,
            isAuthPage: true,
        });
    }

    const hash = await bcrypt.hash(value.password, 10);
    const [result] = await pool.query(
        "INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, 'student')",
        [value.full_name, value.email, hash]
    );

    req.session.regenerate(err => {
        if (err) throw err;
        req.session.user = { id: result.insertId, full_name: value.full_name, email: value.email, role: 'student' };
        req.flash('success', 'Welcome! Your account was created.');
        res.redirect(303, '/');
    });
});

/* ---------- LOGIN ---------- */
router.get('/login', (req, res) => {
    if (req.session.user) return res.redirect(303, '/');
    res.render('login', {
        title: 'Log In',
        email: '',
        isAuthPage: true,
    });
});

router.post('/login', async (req, res) => {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body.password === 'string' ? req.body.password : '';

    const renderError = (msg) => res.status(401).render('login', {
        title: 'Log In',
        email,
        loginError: msg,
        isAuthPage: true,
    });

    if (!email || !password) return res.status(422).render('login', {
        title: 'Log In', email, loginError: 'Please enter both your email and password.', isAuthPage: true,
    });

    const [rows] = await pool.query(
        'SELECT id, full_name, email, password_hash, role, is_active FROM users WHERE email = ? LIMIT 1',
        [email]
    );
    const user = rows[0];

    const valid = user && user.is_active === 1 && await bcrypt.compare(password, user.password_hash);
    if (!valid) return renderError('Invalid email or password.');

    req.session.regenerate(err => {
        if (err) throw err;
        req.session.user = {
            id: user.id,
            full_name: user.full_name,
            email: user.email,
            role: user.role,
        };
        const dest = user.role === 'admin' ? '/admin/dashboard'
                   : user.role === 'faculty' ? '/faculty/dashboard'
                   : '/';
        res.redirect(303, dest);
    });
});

/* ---------- LOGOUT ---------- */
router.post('/logout', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('sid');
        res.redirect(303, '/login');
    });
});

module.exports = router;