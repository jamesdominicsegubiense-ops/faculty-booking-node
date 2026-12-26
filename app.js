require('dotenv').config();
require('express-async-errors'); // a rejected promise in a route reaches the error handler instead of crashing the process
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');

const pool = require('./config/database');
const { injectLocals } = require('./middleware/auth');
const { csrfToken, verifyCsrf } = require('./middleware/csrf');

const isProd = process.env.NODE_ENV === 'production';
const isTest = process.env.NODE_ENV === 'test';

if (isProd && !process.env.SESSION_SECRET) {
    throw new Error('SESSION_SECRET must be set in production.');
}

const app = express();
if (isProd) app.set('trust proxy', 1); // host terminates HTTPS; needed for secure cookies

/* ---------- Views ---------- */
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

/* ---------- Body parsing + static ---------- */
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

/* ---------- Health check (no session, no database) ---------- */
app.get('/health', (req, res) => res.json({ status: 'ok' }));

/* ---------- Session (MySQL store outside tests, so restarts keep users logged in) ---------- */
const MySQLStore = require('express-mysql-session')(session);
const sessionStore = isTest ? undefined : new MySQLStore({ createDatabaseTable: false }, pool);

app.use(session({
    store: sessionStore,
    name: 'sid',
    secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',
        secure: isProd,
        maxAge: 1000 * 60 * 60 * 24,
    },
}));

app.use(flash());
app.use(injectLocals);
app.use(csrfToken);
app.use(verifyCsrf); // every POST in the whole app, including login and register

/* ---------- Routes ---------- */
app.use('/', require('./routes/auth'));
app.use('/', require('./routes/index'));
app.use('/', require('./routes/student'));
app.use('/faculty', require('./routes/faculty'));
app.use('/admin', require('./routes/admin'));

/* ---------- 404 / 500 ---------- */
app.use((req, res) => res.status(404).render('404', { title: 'Not Found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) return next(err);
    const wantsJson = req.path === '/book-action' || req.is('json') || (req.headers.accept || '').includes('application/json');
    if (wantsJson) return res.status(500).json({ ok: false, message: 'Something went wrong. Please try again.' });
    res.status(500).render('500', { title: 'Server Error' });
});

module.exports = app;
